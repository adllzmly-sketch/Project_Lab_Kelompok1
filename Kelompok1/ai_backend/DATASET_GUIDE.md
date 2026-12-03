# Paket Dataset dan Baseline Isolation Forest KasOrmawa

## Isi paket

### Data referensi (bukan data training pengeluaran)
- `dataset/iuran_reference_2025_2026.csv`: 147 catatan iuran anggota untuk periode 2025–2026.
- `dataset/iuran_reference_2026_2027.csv`: 147 catatan iuran anggota untuk periode 2026–2027.

Dokumen pertama memiliki nama file yang menyebut 2026–2027, tetapi isi laporannya menyebut 2025–2026. Periode tersebut dikoreksi menjadi 2025–2026 sesuai konfirmasi pengguna. Kedua periode disimpan terpisah.

### Data sintetis untuk eksperimen Isolation Forest
- `dataset/transactions_synthetic_expense_train.csv`: 272 pengeluaran sintetis dengan label normal (data simulasi).
- `dataset/transactions_synthetic_expense_test.csv`: 70 pengeluaran sintetis untuk evaluasi, terdiri dari 55 normal dan 15 anomali yang sengaja dibuat.

Tidak ada baris dataset sintetis yang merupakan transaksi asli HIMAFOR.

### File kode
- `app/detection/features.py`: ekstraksi fitur baseline khusus pengeluaran.
- `app/detection/ml_model.py`: prediksi anomali pengeluaran dan melewati model untuk transaksi pemasukan.
- `training/train_isolation_forest.py`: training Isolation Forest.
- `training/evaluate_isolation_forest.py`: evaluasi pada test set berlabel.

## Cara memasang

Ekstrak isi ZIP ke root `ai_backend` yang sudah ada. Paket ini menyediakan file baru dan tiga file kode yang perlu menggantikan versi baseline sebelumnya:
- `app/detection/features.py`
- `app/detection/ml_model.py`
- `training/train_isolation_forest.py`

Jangan menghapus file parser, matching, analyzer, database, atau file aplikasi lainnya.

Pastikan dependency berikut tersedia di virtual environment proyek:
- pandas
- numpy
- scikit-learn
- joblib

## Training

Jalankan dari root `ai_backend`, dengan `.venv` aktif:

```powershell
python training/train_isolation_forest.py --data dataset/transactions_synthetic_expense_train.csv --contamination 0.05
```

Model disimpan sesuai `MODEL_PATH` di `app/config.py`.

## Evaluasi

```powershell
python training/evaluate_isolation_forest.py --data dataset/transactions_synthetic_expense_test.csv
```

Hasil evaluasi meliputi accuracy, confusion matrix, precision, recall, dan F1-score. Detail prediksi disimpan pada:
`dataset/isolation_forest_evaluation_results.csv`

Setelah mengganti model, restart backend FastAPI agar model yang di-cache dimuat ulang.

## Desain baseline dan keterbatasan

Model ini dilatih khusus untuk transaksi `expense` dan menggunakan satu fitur: `log_amount`. Tujuannya adalah baseline sederhana untuk mendeteksi nominal pengeluaran yang menyimpang secara statistik. Transaksi `income` tidak diprediksi oleh model ini; pemeriksaannya dilakukan oleh aturan dan pencocokan transaksi.

Model ini belum mempertimbangkan kategori, sumber, deskripsi, frekuensi, atau konteks kegiatan sebagai fitur ML. Karena itu, pengeluaran besar untuk pembelian peralatan bisa saja normal secara bisnis, sementara pengeluaran yang tidak wajar pada kategori tertentu belum tentu tertangkap jika nominalnya umum.

Data referensi iuran tidak boleh dimasukkan ke training pengeluaran. Tanggal transaksi individual tidak tersedia dan dibiarkan kosong; tanggal sintetis hanya ada pada data simulasi.

`contamination=0.05` adalah parameter ambang outlier pada algoritma, bukan klaim bahwa 5% transaksi riil bermasalah. Evaluasi pada dataset sintetis tidak boleh dilaporkan sebagai akurasi terhadap transaksi nyata organisasi.
