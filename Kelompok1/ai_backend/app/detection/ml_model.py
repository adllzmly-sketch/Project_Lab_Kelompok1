import joblib
from functools import lru_cache

from app.config import MODEL_PATH
from app.detection.features import build_feature_frame, normalize_transaction_type


@lru_cache(maxsize=1)
def load_model():
    if not MODEL_PATH.exists():
        return None
    return joblib.load(MODEL_PATH)


def predict_anomaly(transaction):
    transaction_type = normalize_transaction_type(
        transaction.get("transaction_type", "expense")
    )

    # Model baseline hanya menilai transaksi pengeluaran.
    if transaction_type != "expense":
        return {
            "available": True,
            "applicable": False,
            "prediction": None,
            "is_anomaly": False,
            "decision_score": None,
            "message": (
                "Isolation Forest baseline hanya diterapkan "
                "pada transaksi pengeluaran."
            )
        }

    model = load_model()

    if model is None:
        return {
            "available": False,
            "applicable": True,
            "prediction": None,
            "is_anomaly": None,
            "decision_score": None,
            "message": (
                "Model belum tersedia. Silakan lakukan training."
            )
        }

    features = build_feature_frame(transaction)

    if features is None:
        return {
            "available": False,
            "applicable": True,
            "prediction": None,
            "is_anomaly": None,
            "decision_score": None,
            "message": "Data pengeluaran tidak valid."
        }

    prediction = int(model.predict(features)[0])
    score = float(model.decision_function(features)[0])

    return {
        "available": True,
        "applicable": True,
        "prediction": prediction,
        "is_anomaly": prediction == -1,
        "decision_score": score,
        "message": (
            "Pengeluaran terindikasi tidak wajar."
            if prediction == -1
            else "Nominal pengeluaran tidak ditandai sebagai outlier."
        )
    }
