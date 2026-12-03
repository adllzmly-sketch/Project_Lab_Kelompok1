import argparse
import sys
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.config import MODEL_PATH
from app.detection.features import build_training_features


def main():
    parser = argparse.ArgumentParser(
        description="Evaluasi Isolation Forest baseline pengeluaran."
    )
    parser.add_argument(
        "--data",
        default="dataset/transactions_synthetic_expense_test.csv"
    )
    args = parser.parse_args()

    data_path = Path(args.data)
    if not data_path.is_absolute():
        data_path = ROOT_DIR / data_path

    if not data_path.exists():
        raise FileNotFoundError(f"Dataset tidak ditemukan: {data_path}")
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model tidak ditemukan: {MODEL_PATH}. Training terlebih dahulu."
        )

    df = pd.read_csv(data_path)
    if "expected_label" not in df.columns:
        raise ValueError("Kolom expected_label tidak ditemukan.")

    features, clean_df = build_training_features(df)
    if "expected_label" not in clean_df.columns:
        raise ValueError("Label evaluasi tidak tersedia setelah preprocessing.")

    y_true = clean_df["expected_label"].astype(str).str.lower().to_numpy()
    if not set(y_true).issubset({"normal", "anomaly"}):
        raise ValueError("Label harus berupa normal atau anomaly.")

    model = joblib.load(MODEL_PATH)
    raw_predictions = model.predict(features)
    y_pred = ["normal" if value == 1 else "anomaly" for value in raw_predictions]

    print("\n========== KASORMAWA ISOLATION FOREST EVALUATION ==========")
    print(f"Model           : {MODEL_PATH}")
    print(f"Dataset         : {data_path}")
    print(f"Jumlah data uji : {len(clean_df)}")
    print(f"Label normal    : {(y_true == 'normal').sum()}")
    print(f"Label anomali   : {(y_true == 'anomaly').sum()}")
    print(f"Akurasi         : {accuracy_score(y_true, y_pred):.4f}")

    print("\nConfusion Matrix (baris aktual, kolom prediksi; normal, anomaly):")
    print(confusion_matrix(
        y_true, y_pred, labels=["normal", "anomaly"]
    ))

    print("\nClassification Report:")
    print(classification_report(
        y_true, y_pred,
        labels=["normal", "anomaly"],
        zero_division=0
    ))

    results = clean_df.copy()
    results["predicted_label"] = y_pred
    results["decision_score"] = model.decision_function(features)

    output_path = ROOT_DIR / "dataset" / "isolation_forest_evaluation_results.csv"
    results.to_csv(output_path, index=False, encoding="utf-8-sig")

    print(f"\nDetail hasil disimpan: {output_path}")
    print(
        "\nPENTING: hasil ini hanya mengukur eksperimen pada data sintetis, "
        "bukan akurasi model untuk transaksi asli HIMAFOR."
    )


if __name__ == "__main__":
    main()
