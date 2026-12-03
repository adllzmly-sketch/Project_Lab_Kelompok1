
from decimal import Decimal, InvalidOperation
import re


def get_value(data, key, default=None):

    if hasattr(data, "model_dump"):
        data = data.model_dump(mode="json")

    return data.get(key, default)


def normalize_amount(value):

    if value is None:
        return None

    try:
        return Decimal(str(value)).quantize(
            Decimal("0.01")
        )

    except (InvalidOperation, ValueError, TypeError):
        return None


def normalize_date(value):

    if value is None:
        return None

    try:
        return str(value)[:10]

    except (ValueError, TypeError):
        return None


def normalize_transaction_type(value):

    aliases = {
        "pemasukan": "income",
        "pengeluaran": "expense",
        "income": "income",
        "expense": "expense"
    }

    return aliases.get(
        str(value or "").lower().strip()
    )


def normalize_transaction_id(value):

    if not value:
        return None

    return re.sub(
        r"[^A-Za-z0-9]",
        "",
        str(value)
    ).upper()


def match_transaction(
    transaction,
    evidence,
    history=None,
    verify_account_direction=False
):

    history = history or []

    flags = []

    transaction_amount = normalize_amount(
        get_value(transaction, "amount")
    )

    evidence_amount = normalize_amount(
        get_value(evidence, "amount")
    )

    transaction_date = normalize_date(
        get_value(transaction, "transaction_date")
    )

    evidence_date = normalize_date(
        get_value(evidence, "transaction_date")
    )

    transaction_type = normalize_transaction_type(
        get_value(transaction, "transaction_type")
    )

    balance_direction = get_value(
        evidence,
        "balance_direction"
    )

    evidence_status = get_value(
        evidence,
        "status",
        "not_shown"
    )

    evidence_id = normalize_transaction_id(
        get_value(evidence, "transaction_id")
    )

    confidence = get_value(
        evidence,
        "ocr_confidence"
    )

    # ===================================
    # 1. PENCocokan nominal
    # ===================================

    if evidence_amount is None:

        amount_status = "not_detected"

        flags.append({
            "code": "AMOUNT_NOT_DETECTED",
            "severity": "warning",
            "message": (
                "Nominal pada bukti tidak berhasil dibaca."
            )
        })

    elif transaction_amount != evidence_amount:

        amount_status = "mismatch"

        difference = abs(
            transaction_amount - evidence_amount
        )

        flags.append({
            "code": "AMOUNT_MISMATCH",
            "severity": "high",
            "message": (
                "Nominal pada bukti berbeda "
                "dengan nominal transaksi."
            ),
            "difference": float(difference)
        })

    else:

        amount_status = "match"

    # ===================================
    # 2. PENCOCOKAN TANGGAL
    # ===================================

    if evidence_date is None:

        date_status = "not_detected"

        flags.append({
            "code": "DATE_NOT_DETECTED",
            "severity": "warning",
            "message": (
                "Tanggal pada bukti tidak berhasil dibaca."
            )
        })

    elif transaction_date != evidence_date:

        date_status = "mismatch"

        flags.append({
            "code": "DATE_MISMATCH",
            "severity": "medium",
            "message": (
                "Tanggal bukti berbeda dengan "
                "tanggal transaksi yang dicatat."
            )
        })

    else:

        date_status = "match"

    # ===================================
    # 3. PENCOCOKAN ARAH TRANSAKSI
    # ===================================

    expected_direction = {
        "income": "incoming",
        "expense": "outgoing"
    }.get(transaction_type)

    if (
        not verify_account_direction
        or not expected_direction
        or balance_direction not in ("incoming", "outgoing")
    ):

        direction_status = "not_verified"

    elif expected_direction == balance_direction:

        direction_status = "match"

    else:

        direction_status = "mismatch"

        flags.append({
            "code": "DIRECTION_MISMATCH",
            "severity": "high",
            "message": (
                "Arah transaksi pada bukti tidak sesuai "
                "dengan jenis transaksi yang dicatat."
            )
        })

    # ===================================
    # 4. PEMERIKSAAN STATUS PEMBAYARAN
    # ===================================

    if evidence_status == "failed":

        flags.append({
            "code": "PAYMENT_FAILED",
            "severity": "high",
            "message": (
                "Bukti menunjukkan transaksi gagal."
            )
        })

    elif evidence_status == "pending":

        flags.append({
            "code": "PAYMENT_PENDING",
            "severity": "medium",
            "message": (
                "Status transaksi masih dalam proses."
            )
        })
    elif evidence_status == "not_shown":

        flags.append({
            "code": "PAYMENT_STATUS_NOT_SHOWN",
            "severity": "warning",
            "message": (
                "Status keberhasilan transaksi tidak terlihat "
                "pada bukti dan perlu diverifikasi secara manual."
            )
        })

    # not_shown tidak otomatis dianggap gagal.
    # Contohnya struk fisik yang tidak memiliki label status.

    # ===================================
    # 5. PEMERIKSAAN ID TRANSAKSI GANDA
    # ===================================

    duplicate_id = False
    matched_history = None

    if evidence_id:

        for item in history:

            existing_id = normalize_transaction_id(
                get_value(item, "evidence_transaction_id")
            )

            if existing_id and evidence_id == existing_id:

                duplicate_id = True
                matched_history = item

                flags.append({
                    "code": "DUPLICATE_EVIDENCE_ID",
                    "severity": "high",
                    "message": (
                        "ID transaksi pada bukti "
                        "pernah digunakan sebelumnya."
                    )
                })

                break

    # ===================================
    # 6. PEMERIKSAAN OCR CONFIDENCE
    # ===================================

    low_confidence = (
        confidence is not None
        and float(confidence) < 60
    )

    if low_confidence:

        flags.append({
            "code": "LOW_OCR_CONFIDENCE",
            "severity": "warning",
            "message": (
                "Hasil pembacaan OCR memiliki confidence rendah."
            )
        })

    # ===================================
    # 7. STATUS AKHIR MATCHING
    # ===================================

    severe_codes = {
        "AMOUNT_MISMATCH",
        "DIRECTION_MISMATCH",
        "PAYMENT_FAILED",
        "DUPLICATE_EVIDENCE_ID"
    }

    has_severe_anomaly = any(
        flag["code"] in severe_codes
        for flag in flags
    )

    has_review_flag = (
    amount_status != "match"
    or date_status != "match"
    or direction_status == "mismatch"
    or evidence_status in ("pending", "not_shown")
    or low_confidence
    )

    if has_severe_anomaly:

        status = "suspected_anomaly"

    elif has_review_flag:

        status = "needs_review"

    else:

        status = "normal"

    return {

        "status": status,

        "checks": {

            "amount": amount_status,

            "date": date_status,

            "direction": direction_status,

            "evidence_status": evidence_status,

            "duplicate_transaction_id": duplicate_id

        },

        "comparison": {

            "input_amount": (
                float(transaction_amount)
                if transaction_amount is not None
                else None
            ),

            "evidence_amount": (
                float(evidence_amount)
                if evidence_amount is not None
                else None
            ),

            "input_date": transaction_date,

            "evidence_date": evidence_date,

            "expected_direction": expected_direction,

            "evidence_direction": balance_direction

        },

        "matched_history": matched_history,

        "flags": flags

    }
