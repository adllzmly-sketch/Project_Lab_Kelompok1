
from app.document_parser.transaction_parser import (
    parse_transaction_text
)

from app.detection.matching import (
    match_transaction
)

from app.detection.rules import (
    check_duplicate
)

from app.detection.ml_model import (
    predict_anomaly
)


def analyze_transaction(
    transaction,
    document_result,
    history
):

    # =====================================
    # 1. Normalisasi data transaksi input
    # =====================================

    tx = transaction.model_dump(
        mode="json"
    )

    # =====================================
    # 2. Transaction Parser
    # =====================================

    evidence = parse_transaction_text(
        text=document_result["text"],
        ocr_confidence=document_result.get(
            "ocr_confidence"
        )
    )

    # =====================================
    # 3. Transaction Matching
    # =====================================

    matching_result = match_transaction(
        transaction=tx,
        evidence=evidence,
        history=history
    )

    # =====================================
    # 4. Deteksi duplikasi transaksi
    # =====================================

    duplicate_result = check_duplicate(
        tx,
        history
    )

    # =====================================
    # 5. Machine Learning
    # =====================================

    ml_result = predict_anomaly(tx)

    # =====================================
    # 6. Menggabungkan seluruh hasil
    # =====================================

    flags = list(
        matching_result["flags"]
    )

    status = matching_result["status"]

    # Kandidat transaksi duplikat
    if duplicate_result["is_duplicate"]:

        flags.append({
            "code": "POSSIBLE_DUPLICATE_TRANSACTION",
            "severity": "medium",
            "message": (
                "Ditemukan transaksi dengan "
                "karakteristik yang sama pada histori."
                " Perlu verifikasi manual."
            )
        })

        if status == "normal":
            status = "needs_review"

    # Hasil OCR yang perlu diperiksa
    if evidence["needs_review"]:

        if status == "normal":
            status = "needs_review"

        for warning in evidence["warnings"]:

            flags.append({
                "code": "DOCUMENT_REVIEW",
                "severity": "warning",
                "message": warning
            })

    # Hasil Machine Learning
    if (
        ml_result["available"]
        and ml_result["is_anomaly"]
    ):

        flags.append({
            "code": "ML_ANOMALY",
            "severity": "medium",
            "message": (
                "Isolation Forest mendeteksi "
                "transaksi yang berbeda dari "
                "pola historis."
            )
        })

        if status == "normal":
            status = "needs_review"

    # =====================================
    # 7. Hasil akhir
    # =====================================

    return {

        "transaction_id": tx["transaction_id"],

        "status": status,

        "transaction": tx,

        "evidence": evidence,

        "matching": matching_result,

        "duplicate_detection": duplicate_result,

        "machine_learning": ml_result,

        "flags": flags

    }
