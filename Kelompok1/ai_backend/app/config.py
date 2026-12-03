import os
from pathlib import Path

from dotenv import load_dotenv


# Root directory ai_backend
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")

# OCR configuration
TESSERACT_CMD = os.getenv(
    "TESSERACT_CMD",
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

OCR_LANG = os.getenv("OCR_LANG", "ind+eng")

# File upload configuration
MAX_UPLOAD_BYTES = int(
    os.getenv("MAX_UPLOAD_BYTES", 15 * 1024 * 1024)
)

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".pdf",
    ".docx",
    ".xlsx",
    ".xlsm"
}

# Machine Learning model
MODEL_PATH = Path(
    os.getenv(
        "MODEL_PATH",
        str(BASE_DIR / "models" / "isolation_forest.joblib")
    )
)