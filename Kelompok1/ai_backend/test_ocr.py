
from pathlib import Path
import sys

from app.ocr.engine import extract_text_from_bytes
from app.detection.rules import extract_fields


def main():

    if len(sys.argv) < 2:
        print("Gunakan: python test_ocr.py <path_file>")
        return

    file_path = Path(sys.argv[1])

    if not file_path.exists():
        print(f"File tidak ditemukan: {file_path}")
        return

    print("Memproses:", file_path.name)

    file_bytes = file_path.read_bytes()

    # Menjalankan OCR
    result = extract_text_from_bytes(file_bytes)

    # Informasi preprocessing
    print("\n========== INFORMASI OCR ==========")
    print("Preprocessing:", result.get("preprocessing"))
    print("PSM:", result.get("psm"))

    # Hasil OCR mentah
    print("\n========== HASIL OCR MENTAH ==========")
    print(result["text"])

    # Ekstraksi nominal dan tanggal
    fields = extract_fields(result["text"])

    print("\n========== HASIL EKSTRAKSI ==========")
    print("Nominal:", fields["amount"])
    print("Tanggal:", fields["date"])

    # Confidence
    print("\n========== OCR CONFIDENCE ==========")
    print(result["confidence"])


if __name__ == "__main__":
    main()
