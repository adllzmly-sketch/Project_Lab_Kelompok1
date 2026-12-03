import argparse
import sys
from pathlib import Path

import pandas as pd
import joblib

from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.config import MODEL_PATH
from app.detection.features import build_training_features


def train_model(dataset_path, contamination=0.05):
    dataset_path = Path(dataset_path)
    if not dataset_path.is_absolute():
        dataset_path = ROOT_DIR / dataset_path

    if not dataset_path.exists():
        raise FileNotFoundError(
            f"Dataset tidak ditemukan: {dataset_path}"
        )

    dataframe = pd.read_csv(dataset_path)
    features, clean_df = build_training_features(dataframe)

    if len(features) < 20:
        raise ValueError(
            "Minimal 20 transaksi pengeluaran valid diperlukan "
            "untuk training teknis."
        )

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", IsolationForest(
            n_estimators=500,
            contamination=contamination,
            random_state=42,
            n_jobs=-1
        ))
    ])

    pipeline.fit(features)

    predictions = pipeline.predict(features)
    normal_count = int((predictions == 1).sum())
    anomaly_count = int((predictions == -1).sum())

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)

    print("========== KASORMAWA ISOLATION FOREST TRAINING ==========")
    print(f"Dataset                  : {dataset_path}")
    print(f"Jumlah data pengeluaran  : {len(clean_df)}")
    print(f"Prediksi normal training : {normal_count}")
    print(f"Prediksi outlier training: {anomaly_count}")
    print(f"Contamination            : {contamination}")
    print(f"Model tersimpan          : {MODEL_PATH}")
    print(
        "\nCatatan: training ini menggunakan data sintetis. "
        "Output bukan bukti performa pada transaksi riil HIMAFOR."
    )

    return pipeline


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--data",
        default="dataset/transactions_synthetic_expense_train.csv"
    )
    parser.add_argument(
        "--contamination",
        type=float,
        default=0.05
    )
    args = parser.parse_args()

    if not 0 < args.contamination <= 0.5:
        raise ValueError("Contamination harus > 0 dan <= 0.5.")

    train_model(args.data, args.contamination)
