import numpy as np
import pandas as pd


def normalize_transaction_type(value):
    value = str(value or "").strip().lower()
    aliases = {
        "pengeluaran": "expense",
        "pemasukan": "income",
    }
    return aliases.get(value, value)


def build_feature_frame(transaction):
    """
    Membentuk fitur untuk satu transaksi.
    Isolation Forest baseline ini khusus nominal transaksi pengeluaran.
    """
    transaction_type = normalize_transaction_type(
        transaction.get("transaction_type", "expense")
    )

    if transaction_type != "expense":
        return None

    try:
        amount = float(transaction["amount"])
    except (KeyError, TypeError, ValueError):
        return None

    if not np.isfinite(amount) or amount <= 0:
        return None

    return pd.DataFrame({
        "log_amount": [float(np.log1p(amount))]
    })


def build_training_features(dataframe):
    """
    Membersihkan dataset dan membuat satu fitur log_amount.
    Pemasukan sengaja dikeluarkan dari model pengeluaran.
    """
    df = dataframe.copy()

    required_columns = [
        "transaction_date",
        "transaction_type",
        "amount",
    ]

    missing = [
        col for col in required_columns
        if col not in df.columns
    ]
    if missing:
        raise ValueError(
            f"Kolom wajib tidak ditemukan: {missing}"
        )

    df["transaction_date"] = pd.to_datetime(
        df["transaction_date"],
        errors="coerce"
    )
    df["transaction_type"] = (
        df["transaction_type"]
        .fillna("")
        .map(normalize_transaction_type)
    )
    df["amount"] = pd.to_numeric(
        df["amount"],
        errors="coerce"
    )

    df = df.dropna(
        subset=["transaction_date", "amount"]
    )
    df = df[
        (df["amount"] > 0)
        & (df["transaction_type"] == "expense")
    ].copy()

    if df.empty:
        raise ValueError(
            "Tidak ada transaksi pengeluaran valid pada dataset."
        )

    features = pd.DataFrame({
        "log_amount": np.log1p(
            df["amount"].astype(float)
        )
    }, index=df.index)

    return features, df
