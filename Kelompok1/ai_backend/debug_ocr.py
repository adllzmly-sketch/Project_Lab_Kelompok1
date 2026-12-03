
import sys
import cv2
from pathlib import Path

from app.ocr.engine import (
    prepare_candidates,
    recognize_candidate
)

from app.config import OCR_LANG


def main():

    if len(sys.argv) < 2:

        print("Gunakan: python debug_ocr.py nama_file.jpg")
        return

    file_path = Path(sys.argv[1])

    if not file_path.exists():

        print("File tidak ditemukan:", file_path)
        return

    image = cv2.imread(str(file_path))

    if image is None:

        print("Gambar gagal dibuka.")
        return

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    # Membuat kandidat preprocessing
    candidates = prepare_candidates(gray)

    # Tambahkan gambar grayscale tanpa koreksi perspektif
    scale = max(1.0, 1400 / gray.shape[1])

    original = cv2.resize(
        gray,
        None,
        fx=scale,
        fy=scale,
        interpolation=cv2.INTER_CUBIC
    )

    candidates["original_gray"] = original

    # Folder hasil debugging
    debug_dir = Path("debug_ocr")

    debug_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    psm_modes = [4, 6, 11, 3]

    reports = []

    print("\n========== DEBUG OCR ==========")

    for name, candidate in candidates.items():

        # Simpan gambar hasil preprocessing
        cv2.imwrite(
            str(debug_dir / f"{name}.png"),
            candidate
        )

        for psm in psm_modes:

            result = recognize_candidate(
                candidate,
                name,
                psm
            )

            text = result["text"]

            report = (
                f"\nVARIASI: {name}\n"
                f"PSM: {psm}\n"
                f"CONFIDENCE: {result['confidence']}\n"
                f"HASIL:\n{text}\n"
            )

            reports.append(report)

            # Tampilkan bagian yang relevan
            relevant_lines = [
                line for line in text.splitlines()
                if any(
                    keyword in line.lower()
                    for keyword in [
                        "total",
                        "harga",
                        "rp",
                        "50",
                        "000"
                    ]
                )
            ]

            print(
                f"\n[{name} | PSM {psm}] "
                f"Confidence: {result['confidence']}"
            )

            print(
                "Baris relevan:",
                relevant_lines if relevant_lines else "Tidak ditemukan"
            )

    # Simpan seluruh hasil OCR
    report_path = debug_dir / "report.txt"

    report_path.write_text(
        "\n".join(reports),
        encoding="utf-8"
    )

    print("\n================================")
    print("Debug selesai.")
    print("Hasil lengkap:", report_path)
    print("Gambar preprocessing:", debug_dir)


if __name__ == "__main__":
    main()
