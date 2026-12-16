# KasOrmawa AI Backend

Backend untuk OCR dan Machine Learning
pada aplikasi KasOrmawa.

## 1. Teknologi

- Python
- FastAPI
- Tesseract OCR
- PyMuPDF
- python-docx
- openpyxl
- Scikit-learn
- Isolation Forest
- Pandas
- NumPy

## 2. Instalasi Tesseract OCR

Tesseract merupakan aplikasi OCR yang harus
diinstal secara terpisah dari Python.

Pada Windows:

1. Instal Tesseract OCR.
2. Pastikan executable tesseract.exe tersedia.
3. Pastikan data bahasa Indonesian tersedia.
4. Periksa bahasa yang terpasang dengan:

   tesseract --list-langs

Bahasa yang diperlukan:

- ind
- eng

## 3. Instalasi Python

Buka terminal pada direktori ai_backend.

Buat virtual environment:

    py -m venv .venv

Aktifkan:

    .venv\Scripts\activate

Instal dependencies:

    pip install -r requirements.txt

## 4. Konfigurasi OCR

PowerShell:

    $env:TESSERACT_CMD="C:\Program Files\Tesseract-OCR\tesseract.exe"

    $env:OCR_LANG="ind+eng"

Pastikan lokasi executable sesuai instalasi
Tesseract pada komputer.

## 5. Menjalankan Backend

Dari direktori ai_backend:

    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

Backend berjalan pada:

    http://127.0.0.1:8000

Dokumentasi API:

    http://127.0.0.1:8000/docs

## 6. Training Machine Learning

Siapkan dataset pada:

    dataset/transactions_template.csv

Kolom wajib:

- transaction_date
- transaction_type
- category
- amount

Contoh:

    2026-11-01,expense,consumption,150000

Minimal 20 transaksi valid diperlukan
untuk training awal.

Jalankan:

    python training/train_isolation_forest.py --data dataset/transactions_template.csv

Model akan disimpan pada:

    models/isolation_forest.joblib

Setelah mengganti model, restart backend
agar model terbaru dimuat.

## 7. API Endpoints

### Health Check

GET /health

### Document Extraction

POST /api/v1/documents/extract

Multipart:

- file

Format:

- JPG
- JPEG
- PNG
- WEBP
- PDF
- DOCX
- XLSX
- XLSM

### Transaction Analysis

POST /api/v1/transactions/analyze

Multipart:

- file
- transaction_json
- history_json

Contoh transaction_json:

{
  "transaction_id": "TRX001",
  "transaction_date": "2026-11-10",
  "transaction_type": "expense",
  "amount": 250000,
  "category": "consumption",
  "source": "Toko A",
  "description": "Konsumsi rapat"
}

history_json berisi array transaksi
sebelumnya untuk pemeriksaan duplikasi.

### Financial Reconciliation

POST /api/v1/reconciliation/check

JSON:

{
  "opening_balance": 500000,
  "total_income": 2000000,
  "total_expense": 1500000,
  "reported_ending_balance": 1000000
}

## 8. Catatan

- Dokumen diproses di memori backend.
- File yang diunggah tidak disimpan secara permanen.
- OCR dapat melakukan kesalahan pembacaan.
- Hasil Isolation Forest bukan probabilitas kecurangan.
- Transaksi yang terindikasi anomali harus
  diverifikasi oleh bendahara.
- Backend ini merupakan tahap awal integrasi
  dengan aplikasi React Native Expo.
- CORS wildcard hanya digunakan untuk
  pengembangan lokal.

## 9. Deploy dengan Docker (Agar Jalan 24/7)

Agar fitur AI tetap berjalan saat laptop dimatikan, deploy direktori `ai_backend/` menggunakan `Dockerfile` ke layanan cloud always-on (Railway, Render, Fly.io, atau VPS):

1. Build dan jalankan image Docker:

    docker build -t kasormawa-ai-backend .
    docker run -p 8000:8000 kasormawa-ai-backend

2. Pastikan endpoint publik mengembalikan `200 OK`:

    GET https://<domain-server-anda>/health

3. Perbarui `EXPO_PUBLIC_AI_API_URL_NATIVE` dan `EXPO_PUBLIC_AI_API_URL_WEB` di `Kelompok1/eas.json` dengan URL HTTPS permanen tersebut sebelum melakukan `eas build`.