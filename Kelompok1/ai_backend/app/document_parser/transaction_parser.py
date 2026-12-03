
import re
import unicodedata

from app.detection.rules import extract_fields


def normalize_text(value):
    """Normalisasi teks untuk pencocokan."""
    value = str(value or "").lower()
    value = unicodedata.normalize("NFKC", value)
    return re.sub(r"\s+", " ", value).strip()


def clean_entity(value):

    value = re.sub(
        r"[^\w\s.&'-]",
        " ",
        value
    )

    value = re.sub(
        r"^\s*\d+\s+",
        "",
        value.strip()
    )

    # Memperbaiki noise OCR sebelum nama perusahaan
    value = re.sub(
        r"^(?:rs|r5)\s+(?=pt\b)",
        "",
        value,
        flags=re.IGNORECASE
    )

    return re.sub(
        r"\s+",
        " ",
        value
    ).strip(" >")

def detect_platform(text):

    lower = normalize_text(text)

    if "seabank" in lower or "sea bank" in lower:
        return "SeaBank"

    if "gopay" in lower or "go pay" in lower:
        return "GoPay"

    if "dana" in lower:
        return "DANA"

    if "pertamina" in lower or "spbu" in lower:
        return "Pertamina"

    return "unknown"


def detect_status(text):

    lower = normalize_text(text)

    if re.search(
        r"transaksi berhasil|\bselesai\b|\bberhasil\b|\bsuccess\b|\bcompleted\b",
        lower
    ):
        return "completed"

    if re.search(r"\bpending\b|\bdiproses\b", lower):
        return "pending"

    if re.search(r"\bgagal\b|\bfailed\b", lower):
        return "failed"

    return "not_shown"


def detect_activity(text):

    lower = normalize_text(text)

    if "top up" in lower or "topup" in lower:
        return "top_up"

    if "kirim uang" in lower:
        return "money_transfer_out"

    if (
        "jumlah transfer" in lower
        and re.search(r"\bdari\b", lower)
        and re.search(r"\bke\b", lower)
    ):
        return "bank_transfer"

    if re.search(r"\b(qris|oris)\b", lower):
        return "qris_payment"

    if (
        "total harga" in lower
        and ("pertamina" in lower or "spbu" in lower)
    ):
        return "purchase"

    return "unknown"


def extract_time(text):

    lines = text.splitlines()

    # Prioritaskan baris yang mengandung waktu transaksi
    preferred = [
        line for line in lines
        if re.search(r"waktu", line, re.IGNORECASE)
    ]

    # Jika tidak ditemukan, cari baris tanggal
    if not preferred:

        preferred = [
            line for line in lines
            if re.search(
                r"\d{1,2}\s+[A-Za-z]{3,}\s+\d{4}",
                line
            )
            or re.search(
                r"\d{1,2}/\d{1,2}/\d{4}",
                line
            )
        ]

    pattern = re.compile(
        r"(?<!\d)([01]?\d|2[0-3])"
        r"\s*:\s*([0-5]\d)"
        r"(?:\s*:\s*([0-5]\d))?(?!\d)"
    )

    for line in preferred:

        match = pattern.search(line)

        if match:

            hour = int(match.group(1))
            minute = int(match.group(2))
            second = match.group(3)

            result = f"{hour:02d}:{minute:02d}"

            if second:
                result += f":{int(second):02d}"

            return result

    return None



def extract_parties(text, activity=None):

    sender = None
    recipient = None

    sender_account = None
    recipient_account = None

    current_party = None

    for line in text.splitlines():

        # Pengirim eksplisit
        match = re.match(
            r"^\s*[\W_]*Dari\b\s*(.*)",
            line,
            re.IGNORECASE
        )

        if match:

            sender = clean_entity(match.group(1))
            current_party = "sender"
            continue

        # Penerima eksplisit
        match = re.match(
            r"^\s*[\W_]*Ke\b\s*(.*)",
            line,
            re.IGNORECASE
        )

        if match:

            recipient = clean_entity(match.group(1))
            current_party = "recipient"
            continue

        # Akun bank
        account_match = re.search(
            r"(?:SeaBank|DANA)\s*:\s*(\d{8,})",
            line,
            re.IGNORECASE
        )

        if account_match:

            account = account_match.group(1)

            if current_party == "sender":
                sender_account = account

            elif current_party == "recipient":
                recipient_account = account

    # Fallback khusus transfer uang keluar DANA
    # Jangan mencari kata "ke" secara bebas di semua transaksi.
    if activity == "money_transfer_out" and recipient is None:

        for line in text.splitlines():

            match = re.search(
                r"\bKirim\s+Uang\b.*?\bke\s+(.+)",
                line,
                re.IGNORECASE
            )

            if match:

                recipient = clean_entity(
                    match.group(1)
                )

                break

    return {
        "sender": sender,
        "recipient": recipient,
        "sender_account": sender_account,
        "recipient_account": recipient_account
    }

def extract_payment_method(text):

    lines = text.splitlines()

    for line in lines:

        match = re.search(
            r"(?i)\bVia\s+(.+)",
            line
        )

        if match:

            return clean_entity(
                match.group(1)
            )

        match = re.search(
            r"(?i)Metode Pembayaran\s+(.+)",
            line
        )

        if match:

            return clean_entity(
                match.group(1)
            )

    return None


def extract_merchant(text):

    for line in text.splitlines():

        match = re.search(
            r"(?i)\bSPBU\s+(.+)",
            line
        )

        if match:

            return "SPBU " + clean_entity(
                match.group(1)
            )

        # Mendeteksi perusahaan setelah label Ke
        match = re.search(
            r"(?i)\bKe\b.*?\b(PT\.?\s*.+)",
            line
        )

        if match:

            return clean_entity(
                match.group(1)
            )

    return None

def extract_transaction_id(text):

    lines = text.splitlines()

    label_pattern = re.compile(
        r"(?i)\b(?:ID\s+Transaksi|"
        r"No\s*[.,:]?\s*Trans(?:aksi)?)\b\s*:?\s*"
    )

    stop_pattern = re.compile(
        r"(?i)\b(?:"
        r"ID\s+Order|"
        r"Order\s+ID|"
        r"No\.?\s*Referensi|"
        r"Waktu|"
        r"Tanggal|"
        r"Jumlah|"
        r"Total|"
        r"Metode|"
        r"Nama\s+Acquirer"
        r")\b"
    )

    for index, line in enumerate(lines):

        match = label_pattern.search(line)

        if not match:
            continue

        collected = [
            line[match.end():]
        ]

        # Mendukung ID yang terpotong ke baris berikutnya
        for next_line in lines[index + 1:index + 4]:

            if stop_pattern.search(next_line):
                break

            collected.append(next_line)

        raw_value = " ".join(collected)

        # Mempertahankan angka dan huruf pada ID
        candidates = re.findall(
            r"[A-Za-z0-9]+",
            raw_value
        )

        candidates = [
            value
            for value in candidates
            if len(value) >= 5
        ]

        if candidates:

            return "".join(candidates)

    return None

def detect_balance_direction(
    activity,
    parties,
    owner_name=None,
    owner_account=None
):

    if activity == "top_up":
        return "incoming"

    if activity == "money_transfer_out":
        return "outgoing"

    if activity in ("qris_payment", "purchase"):
        return "outgoing"

    if activity == "bank_transfer":

        owner_name_normalized = normalize_text(
            owner_name
        )

        owner_account = re.sub(
            r"\D",
            "",
            str(owner_account or "")
        )

        sender_name = normalize_text(
            parties["sender"]
        )

        recipient_name = normalize_text(
            parties["recipient"]
        )

        sender_match = (
            bool(owner_name_normalized)
            and owner_name_normalized == sender_name
        )

        recipient_match = (
            bool(owner_name_normalized)
            and owner_name_normalized == recipient_name
        )

        sender_account_match = (
            bool(owner_account)
            and owner_account == parties["sender_account"]
        )

        recipient_account_match = (
            bool(owner_account)
            and owner_account == parties["recipient_account"]
        )

        sender_match = (
            sender_match or sender_account_match
        )

        recipient_match = (
            recipient_match or recipient_account_match
        )

        if recipient_match and not sender_match:
            return "incoming"

        if sender_match and not recipient_match:
            return "outgoing"

        return "undetermined"

    return "undetermined"


def parse_transaction_text(
    text,
    activity,
    ocr_confidence=None,
    owner_name=None,
    owner_account=None
):

    fields = extract_fields(text)

    platform = detect_platform(text)

    activity = detect_activity(text)

    status = detect_status(text)

    parties = extract_parties(text)

    balance_direction = detect_balance_direction(
        activity,
        parties,
        owner_name,
        owner_account
    )

    confidence = (
        round(ocr_confidence, 2)
        if ocr_confidence is not None
        else None
    )

    warnings = []

    if fields["amount"] is None:
        warnings.append("Nominal tidak berhasil diekstrak.")

    if fields["date"] is None:
        warnings.append("Tanggal tidak berhasil diekstrak.")

    if status == "not_shown":
        warnings.append("Status transaksi tidak terlihat.")

    if balance_direction == "undetermined":
        warnings.append(
            "Arah saldo belum dapat ditentukan secara otomatis."
        )

    if confidence is not None and confidence < 60:
        warnings.append(
            "Confidence OCR rendah. Perlu pemeriksaan manual."
        )

    needs_review = (
        fields["amount"] is None
        or fields["date"] is None
        or balance_direction == "undetermined"
        or (
            confidence is not None
            and confidence < 60
        )
    )

    return {

        "platform": platform,

        "activity": activity,

        "status": status,

        "transaction_date": fields["date"],

        "transaction_time": extract_time(text),

        "amount": fields["amount"],

        "sender": parties["sender"],

        "recipient": parties["recipient"],

        "merchant": extract_merchant(text),

        "payment_method": extract_payment_method(text),

        "transaction_id": extract_transaction_id(text),

        "balance_direction": balance_direction,

        "ocr_confidence": confidence,

        "needs_review": needs_review,

        "warnings": warnings

    }

def parse_transaction_text(
    text,
    ocr_confidence=None,
    owner_name=None,
    owner_account=None
):

    # Ekstraksi nominal dan tanggal
    fields = extract_fields(text)

    # Identifikasi informasi transaksi
    platform = detect_platform(text)

    activity = detect_activity(text)

    status = detect_status(text)

    # Activity diteruskan ke extract_parties,
    # bukan dijadikan parameter wajib parse_transaction_text.
    parties = extract_parties(
        text,
        activity
    )

    balance_direction = detect_balance_direction(
        activity,
        parties,
        owner_name,
        owner_account
    )

    confidence = (
        round(ocr_confidence, 2)
        if ocr_confidence is not None
        else None
    )

    warnings = []

    if fields["amount"] is None:
        warnings.append(
            "Nominal tidak berhasil diekstrak."
        )

    if fields["date"] is None:
        warnings.append(
            "Tanggal tidak berhasil diekstrak."
        )

    if status == "not_shown":
        warnings.append(
            "Status transaksi tidak terlihat."
        )

    if balance_direction == "undetermined":
        warnings.append(
            "Arah saldo belum dapat ditentukan otomatis."
        )

    if confidence is not None and confidence < 60:
        warnings.append(
            "Confidence OCR rendah. Perlu pemeriksaan manual."
        )

    needs_review = (
        fields["amount"] is None
        or fields["date"] is None
        or balance_direction == "undetermined"
        or (
            confidence is not None
            and confidence < 60
        )
    )

    return {

        "platform": platform,

        "activity": activity,

        "status": status,

        "transaction_date": fields["date"],

        "transaction_time": extract_time(text),

        "amount": fields["amount"],

        "sender": parties["sender"],

        "recipient": parties["recipient"],

        "merchant": extract_merchant(text),

        "payment_method": extract_payment_method(text),

        "transaction_id": extract_transaction_id(text),

        "balance_direction": balance_direction,

        "ocr_confidence": confidence,

        "needs_review": needs_review,

        "warnings": warnings

    }
