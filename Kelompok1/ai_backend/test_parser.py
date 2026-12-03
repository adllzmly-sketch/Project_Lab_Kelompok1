
import argparse
import json

from pathlib import Path

from app.ocr.engine import extract_text_from_bytes

from app.document_parser.transaction_parser import (
    parse_transaction_text
)


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "file",
        help="Lokasi gambar bukti transaksi"
    )

    parser.add_argument(
        "--owner-name",
        default=None,
        help="Nama pemilik rekening untuk menentukan arah transfer"
    )

    args = parser.parse_args()

    file_path = Path(args.file)

    if not file_path.exists():
        print("File tidak ditemukan:", file_path)
        return

    # OCR
    ocr_result = extract_text_from_bytes(
        file_path.read_bytes()
    )

    # Transaction Parser
    transaction = parse_transaction_text(
        text=ocr_result["text"],
        ocr_confidence=ocr_result["confidence"],
        owner_name=args.owner_name
    )

    print("\n========== STRUCTURED TRANSACTION ==========")

    print(
        json.dumps(
            transaction,
            indent=4,
            ensure_ascii=False
        )
    )


if __name__ == "__main__":
    main()
