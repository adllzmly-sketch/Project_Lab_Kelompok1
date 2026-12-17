import argparse
import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.ensemble import IsolationForest
from sklearn.ensemble._iforest import _average_path_length
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.detection.features import build_training_features

DEFAULT_JOBLIB_PATH = ROOT_DIR / "models" / "isolation_forest.joblib"


def extract_1d_isolation_forest_leaves(pipeline: Pipeline):
    """
    Mengekstrak parameter StandardScaler dan seluruh interval daun (low, high]
    beserta bobot path-length dari 500 pohon IsolationForest (1 fitur: log_amount).
    """
    scaler: StandardScaler = pipeline.named_steps["scaler"]
    iso: IsolationForest = pipeline.named_steps["model"]

    if len(scaler.mean_) != 1 or len(scaler.scale_) != 1:
        raise ValueError(
            "Konverter ini dirancang untuk baseline 1 fitur (log_amount)."
        )

    n_estimators = len(iso.estimators_)
    c_max = float(_average_path_length([iso._max_samples])[0])
    if c_max <= 0:
        raise ValueError("Nilai c_max Isolation Forest tidak valid.")

    lows = []
    highs = []
    weights = []

    def walk(tree, node: int, depth: int, lo: float, hi: float):
        if tree.children_left[node] == -1:
            c_leaf = float(_average_path_length([tree.n_node_samples[node]])[0])
            lows.append(-1e30 if np.isneginf(lo) else lo)
            highs.append(1e30 if np.isposinf(hi) else hi)
            weights.append((depth + c_leaf) / (n_estimators * c_max))
            return

        thr = float(tree.threshold[node])
        walk(tree, int(tree.children_left[node]), depth + 1, lo, min(hi, thr))
        walk(tree, int(tree.children_right[node]), depth + 1, max(lo, thr), hi)

    for est in iso.estimators_:
        walk(est.tree_, 0, 0, float("-inf"), float("inf"))

    return {
        "mean": float(scaler.mean_[0]),
        "scale": float(scaler.scale_[0]),
        "offset": float(iso.offset_),
        "n_estimators": n_estimators,
        "max_samples": int(iso._max_samples),
        "leaf_count": len(lows),
        "lows": np.array(lows, dtype=np.float32).reshape(1, -1),
        "highs": np.array(highs, dtype=np.float32).reshape(1, -1),
        "weights": np.array(weights, dtype=np.float32).reshape(-1, 1),
    }


class IsolationForestTFLiteModule(tf.Module):
    """
    Representasi TensorFlow ekuivalen untuk Pipeline(StandardScaler + IsolationForest).
    Input: log_amount = log1p(amount), shape [1, 1], dtype float32.
    Output: decision_score, shape [1, 1], dtype float32 (< 0 berarti anomali / prediction = -1).
    """

    def __init__(self, params: dict):
        super().__init__()
        self.mean = tf.constant([[params["mean"]]], dtype=tf.float32)
        self.scale = tf.constant([[params["scale"]]], dtype=tf.float32)
        self.offset = tf.constant([[params["offset"]]], dtype=tf.float32)
        self.lows = tf.constant(params["lows"], dtype=tf.float32)
        self.highs = tf.constant(params["highs"], dtype=tf.float32)
        self.weights = tf.constant(params["weights"], dtype=tf.float32)
        self.ln2 = tf.constant(float(np.log(2.0)), dtype=tf.float32)

    @tf.function(
        input_signature=[
            tf.TensorSpec(shape=[1, 1], dtype=tf.float32, name="log_amount")
        ]
    )
    def __call__(self, log_amount):
        x_scaled = (log_amount - self.mean) / self.scale
        cond_low = tf.greater(x_scaled, self.lows)
        cond_high = tf.less_equal(x_scaled, self.highs)
        active = tf.cast(tf.logical_and(cond_low, cond_high), tf.float32)
        mean_ratio = tf.matmul(active, self.weights)
        score_samples = -tf.exp(-mean_ratio * self.ln2)
        decision_score = score_samples - self.offset
        return tf.identity(decision_score, name="decision_score")


def run_tflite_single(interpreter: tf.lite.Interpreter, log_amount: float) -> float:
    input_details = interpreter.get_input_details()[0]
    output_details = interpreter.get_output_details()[0]
    input_tensor = np.array([[log_amount]], dtype=np.float32)
    interpreter.set_tensor(input_details["index"], input_tensor)
    interpreter.invoke()
    output = interpreter.get_tensor(output_details["index"])
    return float(output[0][0])


def train_and_export(
    train_path: Path,
    test_path: Path,
    output_path: Path,
    meta_output_path: Path,
    contamination: float = 0.05,
    save_joblib: bool = False,
):
    if not train_path.exists():
        raise FileNotFoundError(f"Dataset training tidak ditemukan: {train_path}")
    if not test_path.exists():
        raise FileNotFoundError(f"Dataset testing tidak ditemukan: {test_path}")

    train_df = pd.read_csv(train_path)
    features_train, clean_train_df = build_training_features(train_df)

    pipeline = Pipeline(
        [
            ("scaler", StandardScaler()),
            (
                "model",
                IsolationForest(
                    n_estimators=500,
                    contamination=contamination,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    pipeline.fit(features_train)

    if save_joblib:
        DEFAULT_JOBLIB_PATH.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(pipeline, DEFAULT_JOBLIB_PATH)

    params = extract_1d_isolation_forest_leaves(pipeline)
    tf_module = IsolationForestTFLiteModule(params)
    concrete_fn = tf_module.__call__.get_concrete_function()

    converter = tf.lite.TFLiteConverter.from_concrete_functions(
        [concrete_fn], tf_module
    )
    converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS]
    tflite_model = converter.convert()

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_bytes(tflite_model)

    interpreter = tf.lite.Interpreter(model_path=str(output_path))
    interpreter.allocate_tensors()

    input_details = interpreter.get_input_details()[0]
    output_details = interpreter.get_output_details()[0]

    # Verifikasi pada data training & testing
    test_df = pd.read_csv(test_path)
    features_test, clean_test_df = build_training_features(test_df)

    sk_train_scores = pipeline.decision_function(features_train)
    sk_train_preds = pipeline.predict(features_train)
    tflite_train_scores = np.array(
        [run_tflite_single(interpreter, v) for v in features_train["log_amount"]],
        dtype=np.float64,
    )
    tflite_train_preds = np.where(tflite_train_scores < 0.0, -1, 1)

    sk_test_scores = pipeline.decision_function(features_test)
    sk_test_preds = pipeline.predict(features_test)
    tflite_test_scores = np.array(
        [run_tflite_single(interpreter, v) for v in features_test["log_amount"]],
        dtype=np.float64,
    )
    tflite_test_preds = np.where(tflite_test_scores < 0.0, -1, 1)

    max_diff_train = float(np.max(np.abs(sk_train_scores - tflite_train_scores)))
    max_diff_test = float(np.max(np.abs(sk_test_scores - tflite_test_scores)))
    train_match = bool(np.array_equal(sk_train_preds, tflite_train_preds))
    test_match = bool(np.array_equal(sk_test_preds, tflite_test_preds))

    if not train_match or not test_match:
        raise RuntimeError(
            "Prediksi TFLite tidak cocok 100% dengan Scikit-learn IsolationForest!"
        )

    # Uji kasus dari test_ml_model.py
    probe_amounts = [500, 73500, 300000, 4500000]
    probe_results = []
    for amt in probe_amounts:
        feat = pd.DataFrame({"log_amount": [float(np.log1p(amt))]})
        sk_s = float(pipeline.decision_function(feat)[0])
        sk_p = int(pipeline.predict(feat)[0])
        tf_s = run_tflite_single(interpreter, float(feat["log_amount"].iloc[0]))
        tf_p = -1 if tf_s < 0.0 else 1
        probe_results.append(
            {
                "amount": amt,
                "log_amount": float(feat["log_amount"].iloc[0]),
                "sklearn_score": sk_s,
                "tflite_score": tf_s,
                "abs_diff": abs(sk_s - tf_s),
                "sklearn_pred": sk_p,
                "tflite_pred": tf_p,
            }
        )

    # Evaluasi sintetis berlabel
    y_true = clean_test_df["expected_label"].astype(str).str.lower().to_numpy()
    y_pred = np.where(tflite_test_preds == 1, "normal", "anomaly")
    synthetic_accuracy = float(accuracy_score(y_true, y_pred))
    cm = confusion_matrix(y_true, y_pred, labels=["normal", "anomaly"]).tolist()

    metadata = {
        "model_name": "KasOrmawa Isolation Forest (TFLite Equivalent)",
        "algorithm": "IsolationForest (exact 1D leaf-interval tensor representation) + StandardScaler",
        "applicable_transaction_type": "expense",
        "n_estimators": params["n_estimators"],
        "contamination": contamination,
        "max_samples": params["max_samples"],
        "total_leaves": params["leaf_count"],
        "feature_order": ["log_amount"],
        "preprocessing": {
            "log_transform": "ln(1 + amount) / np.log1p(amount)",
            "scaler_in_tflite": True,
            "scaler_mean": params["mean"],
            "scaler_scale": params["scale"],
        },
        "decision_threshold": 0.0,
        "prediction_rule": "decision_score < 0.0 -> anomaly (-1), else normal (1)",
        "offset": params["offset"],
        "tensors": {
            "input": {
                "name": input_details["name"],
                "shape": [int(x) for x in input_details["shape"]],
                "dtype": str(input_details["dtype"].__name__),
            },
            "output": {
                "name": output_details["name"],
                "shape": [int(x) for x in output_details["shape"]],
                "dtype": str(output_details["dtype"].__name__),
            },
        },
        "verification": {
            "train_rows": int(len(clean_train_df)),
            "test_rows": int(len(clean_test_df)),
            "max_score_diff_train": max_diff_train,
            "max_score_diff_test": max_diff_test,
            "prediction_match_train": train_match,
            "prediction_match_test": test_match,
            "synthetic_test_accuracy": synthetic_accuracy,
            "synthetic_test_confusion_matrix_normal_anomaly": cm,
            "probe_cases": probe_results,
        },
        "limitations": (
            "Model dilatih pada 272 data pengeluaran sintetis dengan 1 fitur (log_amount). "
            "Tidak mewakili transaksi riil organisasi dan tidak mempertimbangkan kategori, "
            "merchant, atau konteks kegiatan."
        ),
    }

    meta_output_path.parent.mkdir(parents=True, exist_ok=True)
    meta_output_path.write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    print("========== TFLITE EXPORT & VERIFICATION ==========")
    print(f"TFLite model saved   : {output_path} ({output_path.stat().st_size} bytes)")
    print(f"Metadata saved       : {meta_output_path}")
    print(f"Input tensor         : shape={metadata['tensors']['input']['shape']} dtype={metadata['tensors']['input']['dtype']}")
    print(f"Output tensor        : shape={metadata['tensors']['output']['shape']} dtype={metadata['tensors']['output']['dtype']}")
    print(f"Max diff (train)     : {max_diff_train:.8e} (pred match: {train_match})")
    print(f"Max diff (test)      : {max_diff_test:.8e} (pred match: {test_match})")
    print(f"Synthetic accuracy   : {synthetic_accuracy:.4f}")
    print("Confusion Matrix (normal, anomaly):", cm)
    print("\nClassification Report (synthetic test set):")
    print(
        classification_report(
            y_true, y_pred, labels=["normal", "anomaly"], zero_division=0
        )
    )
    print("Probe cases:")
    for item in probe_results:
        print(
            f"  amount={item['amount']:>8} | sk={item['sklearn_score']:+.6f} ({item['sklearn_pred']:+d}) "
            f"| tflite={item['tflite_score']:+.6f} ({item['tflite_pred']:+d}) | diff={item['abs_diff']:.2e}"
        )


def main():
    parser = argparse.ArgumentParser(
        description="Train & export Isolation Forest KasOrmawa ke format .tflite"
    )
    parser.add_argument(
        "--data",
        default="dataset/transactions_synthetic_expense_train.csv",
    )
    parser.add_argument(
        "--test-data",
        default="dataset/transactions_synthetic_expense_test.csv",
    )
    parser.add_argument("--contamination", type=float, default=0.05)
    parser.add_argument(
        "--output",
        default="../assets/models/kasormawa_anomaly_model.tflite",
    )
    parser.add_argument(
        "--meta-output",
        default="../assets/models/kasormawa_anomaly_model.meta.json",
    )
    parser.add_argument("--save-joblib", action="store_true")
    args = parser.parse_args()

    def resolve(p: str) -> Path:
        path = Path(p)
        return path if path.is_absolute() else (ROOT_DIR / path).resolve()

    train_and_export(
        train_path=resolve(args.data),
        test_path=resolve(args.test_data),
        output_path=resolve(args.output),
        meta_output_path=resolve(args.meta_output),
        contamination=args.contamination,
        save_joblib=args.save_joblib,
    )


if __name__ == "__main__":
    main()
