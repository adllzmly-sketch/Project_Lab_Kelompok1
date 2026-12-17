import argparse
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.ensemble import IsolationForest
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.detection.features import build_training_features


def infer_tflite(interpreter: tf.lite.Interpreter, log_amount: float) -> float:
    input_details = interpreter.get_input_details()[0]
    output_details = interpreter.get_output_details()[0]
    tensor = np.array([[log_amount]], dtype=np.float32)
    interpreter.set_tensor(input_details["index"], tensor)
    interpreter.invoke()
    return float(interpreter.get_tensor(output_details["index"])[0][0])


def main():
    parser = argparse.ArgumentParser(
        description="Uji inferensi model TFLite KasOrmawa dan bandingkan dengan Scikit-learn."
    )
    parser.add_argument(
        "--model",
        default="../assets/models/kasormawa_anomaly_model.tflite",
    )
    parser.add_argument(
        "--train-data",
        default="dataset/transactions_synthetic_expense_train.csv",
    )
    parser.add_argument(
        "--test-data",
        default="dataset/transactions_synthetic_expense_test.csv",
    )
    args = parser.parse_args()

    def resolve(p: str) -> Path:
        path = Path(p)
        return path if path.is_absolute() else (ROOT_DIR / path).resolve()

    model_path = resolve(args.model)
    train_path = resolve(args.train_data)
    test_path = resolve(args.test_data)

    if not model_path.exists():
        raise FileNotFoundError(f"Model TFLite tidak ditemukan: {model_path}")

    interpreter = tf.lite.Interpreter(model_path=str(model_path))
    interpreter.allocate_tensors()

    input_details = interpreter.get_input_details()[0]
    output_details = interpreter.get_output_details()[0]

    assert list(input_details["shape"]) == [1, 1], f"Shape input salah: {input_details['shape']}"
    assert input_details["dtype"] == np.float32, f"Dtype input salah: {input_details['dtype']}"
    assert list(output_details["shape"]) == [1, 1], f"Shape output salah: {output_details['shape']}"
    assert output_details["dtype"] == np.float32, f"Dtype output salah: {output_details['dtype']}"

    train_df = pd.read_csv(train_path)
    test_df = pd.read_csv(test_path)
    X_train, _ = build_training_features(train_df)
    X_test, _ = build_training_features(test_df)

    pipeline = Pipeline(
        [
            ("scaler", StandardScaler()),
            (
                "model",
                IsolationForest(
                    n_estimators=500,
                    contamination=0.05,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    pipeline.fit(X_train)

    sk_scores = pipeline.decision_function(X_test)
    sk_preds = pipeline.predict(X_test)

    tf_scores = np.array(
        [infer_tflite(interpreter, float(v)) for v in X_test["log_amount"]],
        dtype=np.float64,
    )
    tf_preds = np.where(tf_scores < 0.0, -1, 1)

    max_diff = float(np.max(np.abs(sk_scores - tf_scores)))
    pred_match = bool(np.array_equal(sk_preds, tf_preds))

    print("========== TFLITE STANDALONE INFERENCE TEST ==========")
    print(f"Model         : {model_path} ({model_path.stat().st_size} bytes)")
    print(f"Input Tensor  : shape={list(input_details['shape'])}, dtype={input_details['dtype'].__name__}")
    print(f"Output Tensor : shape={list(output_details['shape'])}, dtype={output_details['dtype'].__name__}")
    print(f"Test Samples  : {len(X_test)}")
    print(f"Max Diff      : {max_diff:.8e}")
    print(f"Pred Match    : {pred_match}")

    assert pred_match, "Prediksi TFLite tidak cocok 100% dengan Scikit-learn!"
    assert max_diff < 1e-5, f"Selisih skor terlalu besar: {max_diff}"

    # Uji tambahan variasi nominal ekstrem
    for amt in [500, 10000, 73500, 300000, 1200000, 4500000, 10000000]:
        feat = pd.DataFrame({"log_amount": [float(np.log1p(amt))]})
        sk_s = float(pipeline.decision_function(feat)[0])
        sk_p = int(pipeline.predict(feat)[0])
        tf_s = infer_tflite(interpreter, float(feat["log_amount"].iloc[0]))
        tf_p = -1 if tf_s < 0.0 else 1
        assert sk_p == tf_p, f"Mismatch pada nominal {amt}: sk={sk_p}, tf={tf_p}"
        print(f"  amount={amt:>9} | sk={sk_s:+.6f} ({sk_p:+d}) | tflite={tf_s:+.6f} ({tf_p:+d})")

    print("SEMUA PENGUJIAN MODEL TFLITE BERHASIL.")


if __name__ == "__main__":
    main()
