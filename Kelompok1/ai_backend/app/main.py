import json

from pathlib import Path

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    HTTPException
)

from fastapi.middleware.cors import CORSMiddleware

from pydantic import ValidationError

from app.config import (
    MAX_UPLOAD_BYTES,
    ALLOWED_EXTENSIONS
)

from app.schemas import (
    TransactionPayload,
    HistoryTransaction,
    ReconciliationPayload
)

from app.document_parser.parser import (
    extract_document
)

from app.services.analyzer import (
    analyze_transaction as run_analysis
)


app = FastAPI(
    title="KasOrmawa AI Backend",
    description=(
        "Backend OCR dan Machine Learning "
        "untuk deteksi anomali transaksi KasOrmawa."
    ),
    version="1.0.0"
)


# =====================================
# CORS
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =====================================
# HEALTH CHECK
# =====================================

@app.get("/health")
def health_check():

    return {
        "status": "running",
        "application": "KasOrmawa AI Backend"
    }


CONTENT_TYPE_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
}


async def read_validated_upload(file: UploadFile):
    raw_name = file.filename or "upload"
    extension = Path(raw_name).suffix.lower()

    if not extension and file.content_type:
        mime_type = file.content_type.split(";")[0].strip().lower()
        extension = CONTENT_TYPE_EXTENSIONS.get(mime_type, "")
        if extension:
            raw_name = f"{Path(raw_name).stem or 'upload'}{extension}"

    print("\n========== TRANSACTION UPLOAD DEBUG ==========")
    print("Filename       :", repr(raw_name))
    print("Content Type   :", repr(file.content_type))
    print("Extension      :", repr(extension))
    print("Allowed        :", ALLOWED_EXTENSIONS)
    print("==============================================\n")

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Format dokumen tidak didukung."
        )

    file_bytes = await file.read(
        MAX_UPLOAD_BYTES + 1
    )

    if len(file_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Ukuran file melebihi batas 15 MB."
        )

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="File kosong."
        )

    return raw_name, file_bytes


# =====================================
# DOCUMENT EXTRACTION
# =====================================

@app.post("/api/v1/documents/extract")
async def document_extraction(
    file: UploadFile = File(...)
):
    filename, file_bytes = await read_validated_upload(file)

    try:

        result = extract_document(
            filename,
            file_bytes
        )

        fields = {}

        from app.detection.rules import extract_fields

        fields = extract_fields(
            result["text"]
        )

        return {
            "success": True,
            "filename": filename,
            "document": result,
            "extracted_fields": fields
        }

    except (ValueError, RuntimeError) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


# =====================================
# TRANSACTION ANALYSIS
# =====================================


@app.post("/api/v1/transactions/analyze")
async def transaction_analysis(
    transaction_json: str = Form(...),
    history_json: str = Form("[]"),
    file: UploadFile = File(...)
):
    filename, file_bytes = await read_validated_upload(file)

    try:
        transaction = (
            TransactionPayload.model_validate_json(
                transaction_json
            )
        )

        history_data = json.loads(
            history_json
        )

        if not isinstance(history_data, list):
            raise ValueError(
                "History harus berupa JSON array."
            )

        history = [
            HistoryTransaction.model_validate(item)
            .model_dump(mode="json")
            for item in history_data
        ]

    except (
        ValidationError,
        ValueError,
        json.JSONDecodeError
    ) as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    try:
        document_result = extract_document(
            filename,
            file_bytes
        )

        result = run_analysis(
            transaction,
            document_result,
            history
        )

        return {
            "success": True,
            "analysis": result
        }

    except (ValueError, RuntimeError) as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )



# =====================================
# FINANCIAL RECONCILIATION
# =====================================

@app.post("/api/v1/reconciliation/check")
def check_reconciliation(
    payload: ReconciliationPayload
):

    expected_balance = (
        payload.opening_balance
        + payload.total_income
        - payload.total_expense
    )

    difference = (
        payload.reported_ending_balance
        - expected_balance
    )

    is_consistent = abs(difference) <= 1

    return {

        "success": True,

        "is_consistent": is_consistent,

        "opening_balance": payload.opening_balance,

        "total_income": payload.total_income,

        "total_expense": payload.total_expense,

        "expected_ending_balance": expected_balance,

        "reported_ending_balance": (
            payload.reported_ending_balance
        ),

        "difference": difference,

        "status": (
            "consistent"
            if is_consistent
            else "inconsistent"
        )

    }