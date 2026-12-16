import os
import shutil
from pathlib import Path

from dotenv import load_dotenv


# Root directory ai_backend
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


def resolve_tesseract_cmd():
    """Mengabaikan path Windows jika dijalankan di Linux/Docker."""
    configured = os.getenv("TESSERACT_CMD", "").strip()
    is_windows_drive_path = len(configured) >= 2 and configured[1] == ":"

    if configured and (os.name == "nt" or not is_windows_drive_path):
        return configured

    detected = shutil.which("tesseract")
    if detected:
        return detected

    if os.name == "nt":
        return r"C:\Program Files\Tesseract-OCR\tesseract.exe"

    return "/usr/bin/tesseract"


# OCR configuration
TESSERACT_CMD = resolve_tesseract_cmd()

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
_raw_model_path = Path(
    os.getenv(
        "MODEL_PATH",
        str(BASE_DIR / "models" / "isolation_forest.joblib")
    )
)
MODEL_PATH = (
    _raw_model_path
    if _raw_model_path.is_absolute()
    else BASE_DIR / _raw_model_path
)