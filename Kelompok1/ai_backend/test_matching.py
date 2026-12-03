
import json

from app.detection.matching import match_transaction


# Simulasi data transaksi yang diinput bendahara
transaction = {

    "transaction_id": "TRX001",

    "transaction_type": "expense",

    "transaction_date": "2026-04-18",

    "amount": 100000

}


# Simulasi data hasil Transaction Parser
evidence = {

    "platform": "SeaBank",

    "activity": "qris_payment",

    "status": "not_shown",

    "transaction_date": "2026-04-18",

    "amount": 73500,

    "balance_direction": "outgoing",

    "transaction_id": "2026041843505378189141369",

    "ocr_confidence": 84.91

}


# Histori bukti transaksi
history = []


result = match_transaction(
    transaction=transaction,
    evidence=evidence,
    history=history
)


print("\n========== TRANSACTION MATCHING ==========")

print(
    json.dumps(
        result,
        indent=4,
        ensure_ascii=False,
        default=str
    )
)
