
import json

from pathlib import Path

from app.schemas import TransactionPayload

from app.document_parser.parser import extract_document

from app.services.analyzer import analyze_transaction


def main():

    # =====================================
    # DATA TRANSAKSI INPUT BENDAHARA
    # =====================================

    transaction = TransactionPayload(

        transaction_id="TRX001",

        transaction_date="2026-04-18",

        transaction_type="expense",

        amount=4500000,

        category="consumption",

        source="Tokopedia",

        description="Pembelian perlengkapan organisasi"

    )

    # =====================================
    # FILE BUKTI TRANSAKSI
    # =====================================

    file_path = Path("Pengeluaran.jpg")

    if not file_path.exists():

        print("File bukti tidak ditemukan.")

        return

    document_result = extract_document(
        file_path.name,
        file_path.read_bytes()
    )

    # =====================================
    # HISTORI TRANSAKSI
    # =====================================

    history = []

    # =====================================
    # MENJALANKAN ANALISIS
    # =====================================

    result = analyze_transaction(
        transaction=transaction,
        document_result=document_result,
        history=history
    )

    print("\n========== KASORMAWA AI ANALYSIS ==========")

    print(
        json.dumps(
            result,
            indent=4,
            ensure_ascii=False,
            default=str
        )
    )


if __name__ == "__main__":
    main()
