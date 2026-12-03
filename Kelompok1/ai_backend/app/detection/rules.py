import re

from datetime import datetime


AMOUNT_PATTERN = re.compile(
    r"(?i)(?<![A-Za-z0-9])(?:rp\.?\s*)?"
    r"(\d{1,3}(?:[.,\s]\d{3})+|\d{4,})"
    r"(?![A-Za-z0-9])"
)


DATE_PATTERN = re.compile(
    r"\b\d{1,4}[./-]\d{1,2}[./-]\d{1,4}\b"
)


TOTAL_KEYWORDS = [
    "total",
    "grand total",
    "total bayar",
    "jumlah bayar",
    "nominal",
    "amount",
    "dibayar",
    "transfer"
]


def normalize_amount(value):

    digits = re.sub(
        r"\D",
        "",
        value
    )

    if not digits:
        return None

    try:
        return int(digits)

    except ValueError:
        return None



def extract_amount(text):

    if not text:
        return None

    # Label nominal dari berbagai platform
    amount_labels = re.compile(
        r"\b("
        r"grand\s*total|"
        r"total\s*bayar|"
        r"total\s*harga|"
        r"jumlah\s*transfer|"
        r"jumlah|"
        r"total|"
        r"nominal\s*transfer|"
        r"nominal"
        r")\b",
        re.IGNORECASE
    )

    # Format nominal dengan mata uang
    currency_pattern = re.compile(
        r"(?i)\b(?:rp|kp)\s*[.:,]?\s*"
        r"([0-9][0-9.,\s]*)"
    )

    # Format angka tanpa simbol mata uang
    number_pattern = re.compile(
        r"(?<!\d)(\d[\d., ]{2,}\d|\d{4,})(?!\d)"
    )

    lines = text.splitlines()

    for index, line in enumerate(lines):

        label_match = amount_labels.search(line)

        if not label_match:
            continue

        # Mengambil teks setelah label nominal
        remaining = line[label_match.end():]

        # Jika nominal terpisah ke baris berikutnya
        if not re.search(r"\d", remaining):

            if index + 1 < len(lines):
                remaining += " " + lines[index + 1]

        # Prioritaskan nominal dengan label Rp
        currency_match = currency_pattern.search(
            remaining
        )

        if currency_match:

            raw_amount = currency_match.group(1)

        else:

            number_match = number_pattern.search(
                remaining
            )

            if not number_match:
                continue

            raw_amount = number_match.group(1)

        amount = normalize_amount(raw_amount)

        if amount is not None and amount >= 1000:

            return amount

    # Tidak menebak nominal dari nomor transaksi,
    # nomor telepon, atau kode voucher.
    return None

def extract_date(text):

    if not text:
        return None

    # Format tanggal numerik
    formats = [
        "%d/%m/%Y",
        "%d-%m-%Y",
        "%d.%m.%Y",
        "%Y-%m-%d",
        "%Y/%m/%d"
    ]

    for match in DATE_PATTERN.finditer(text):

        value = match.group()

        for date_format in formats:

            try:

                parsed = datetime.strptime(
                    value,
                    date_format
                )

                return parsed.date().isoformat()

            except ValueError:
                continue

    # Nama bulan dan singkatan bahasa Indonesia
    month_names = {
        "jan": 1,
        "januari": 1,
        "feb": 2,
        "februari": 2,
        "mar": 3,
        "maret": 3,
        "apr": 4,
        "april": 4,
        "mei": 5,
        "jun": 6,
        "juni": 6,
        "jul": 7,
        "juli": 7,
        "agu": 8,
        "agt": 8,
        "agustus": 8,
        "sep": 9,
        "september": 9,
        "okt": 10,
        "oktober": 10,
        "nov": 11,
        "november": 11,
        "des": 12,
        "desember": 12
    }

    month_pattern = (
        r"(?i)\b(\d{1,2})\s+"
        r"(januari|februari|maret|april|mei|juni|juli|"
        r"agustus|september|oktober|november|desember|"
        r"jan|feb|mar|apr|jun|jul|agu|agt|sep|okt|nov|des)"
        r"\.?\s+(\d{4})\b"
    )

    match = re.search(
        month_pattern,
        text
    )

    if match:

        day = int(match.group(1))

        month = month_names[
            match.group(2).lower()
        ]

        year = int(match.group(3))

        try:

            return datetime(
                year,
                month,
                day
            ).date().isoformat()

        except ValueError:
            return None

    return None

def extract_fields(text):

    return {
        "amount": extract_amount(text),
        "date": extract_date(text)
    }


def normalize_type(value):

    value = str(value).lower().strip()

    aliases = {
        "pengeluaran": "expense",
        "pemasukan": "income"
    }

    return aliases.get(
        value,
        value
    )


def normalize_source(value):

    if not value:
        return ""

    return " ".join(
        str(value).lower().split()
    )


def check_duplicate(transaction, history):

    tx_date = str(
        transaction["transaction_date"]
    )

    tx_type = normalize_type(
        transaction["transaction_type"]
    )

    tx_amount = round(
        float(transaction["amount"]),
        2
    )

    tx_source = normalize_source(
        transaction.get("source")
    )

    for existing in history:

        existing_date = str(
            existing["transaction_date"]
        )

        existing_type = normalize_type(
            existing["transaction_type"]
        )

        existing_amount = round(
            float(existing["amount"]),
            2
        )

        existing_source = normalize_source(
            existing.get("source")
        )

        same_core = (
            tx_date == existing_date
            and tx_type == existing_type
            and tx_amount == existing_amount
        )

        same_source = (
            not tx_source
            or not existing_source
            or tx_source == existing_source
        )

        if same_core and same_source:

            return {
                "is_duplicate": True,
                "matched_transaction": existing,
                "reason": (
                    "Ditemukan transaksi dengan "
                    "tanggal, jenis, dan nominal sama."
                )
            }

    return {
        "is_duplicate": False,
        "matched_transaction": None,
        "reason": None
    }