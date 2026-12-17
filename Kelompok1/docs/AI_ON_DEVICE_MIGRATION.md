# Dokumentasi Migrasi On-Device AI KasOrmawa (.tflite + Google ML Kit)

## 1. Arsitektur Sebelum dan Sesudah Migrasi

### Sebelum Migrasi (Server-Based)
- Baik **Web** maupun **Android** mengirimkan gambar bukti transaksi + JSON transaksi + histori ke backend **FastAPI** melalui URL `EXPO_PUBLIC_AI_API_URL_NATIVE` / `EXPO_PUBLIC_AI_API_URL_WEB` (Cloudflare Tunnel).
- Backend Python menjalankan `Tesseract OCR` -> `transaction_parser.py` -> `matching.py` -> `rules.py` -> `isolation_forest.joblib` (`StandardScaler` + `IsolationForest`).

### Sesudah Migrasi (Hybrid Platform-Split)
- **Android (`src/services/ai-transaction-service.native.ts`) — 100% On-Device / Offline:**
  1. Pencatatan pemasukan/pengeluaran + lampiran bukti foto atau dokumen (`expo-image-picker` / `expo-document-picker`).
  2. **Ekstraksi Dokumen & OCR Lokal (`modules/kasormawa-mlkit-ocr` + `src/services/ai/office-parser.ts`)**:
     - Gambar (`.jpg`, `.jpeg`, `.png`, `.webp`): Modul native Expo Android menggunakan **Google ML Kit Text Recognition terbundel** (`com.google.mlkit:text-recognition:16.0.1`), menyusun ulang baris teks berdasarkan koordinat bounding box, dan menghitung rata-rata *confidence* baris/elemen.
     - PDF (`.pdf`): `android.graphics.pdf.PdfRenderer` merender halaman PDF ke bitmap berlatar putih lalu dibaca secara offline oleh Google ML Kit Text Recognition (maksimal 15 halaman per dokumen).
     - Word & Excel (`.docx`, `.xlsx`, `.xlsm`): Ekstraksi OOXML ZIP secara lokal oleh `office-parser.ts` (`fflate`) tanpa koneksi internet.
  3. **Ekstraksi Informasi (`src/services/ai/parser.ts`)**: Mengekstrak nominal, tanggal, waktu, platform, aktivitas, status pembayaran, pihak pengirim/penerima, merchant, metode pembayaran, ID transaksi bukti, arah saldo, serta indikator `needs_review` & `warnings`.
  4. **Rule-Based Matching (`src/services/ai/matching.ts`)**: Membandingkan nominal, tanggal, arah, status bukti, duplikasi ID transaksi bukti terhadap histori SQLite, dan confidence OCR.
  5. **Duplicate Detection (`src/services/ai/duplicate.ts`)**: Memeriksa duplikasi histori berdasarkan `transaction_date`, `transaction_type`, `amount`, dan `source`.
  6. **Prediksi Anomali TFLite (`src/services/ai/tflite-model.native.ts`)**: Memuat `assets/models/kasormawa_anomaly_model.tflite` melalui `expo-asset` dan menjalankannya secara lokal menggunakan `react-native-fast-tflite` (LiteRT) + `react-native-nitro-modules`.
  7. **Penggabungan & Persistensi**: `src/services/ai/analyzer.ts` menggabungkan hasil ke format kompatibel `transaction_id`, `status`, `evidence`, `matching`, `duplicate_detection`, `machine_learning`, dan `flags`, lalu `src/context/finance-context.tsx` menyimpannya ke SQLite (`kasino.db`) untuk ditampilkan pada `src/app/admin/deteksi-anomali.tsx`.
- **Web (`src/services/ai-transaction-service.web.ts`)**: Tetap menggunakan layanan FastAPI (`ai_backend`) yang sudah ada tanpa perubahan alur.

---

## 2. Spesifikasi Model TFLite (`assets/models/kasormawa_anomaly_model.tflite`)

Model `IsolationForest` (`n_estimators=500`, `contamination=0.05`, `random_state=42`, `max_samples=256`) dan `StandardScaler` pada `ai_backend` hanya menggunakan **1 fitur input** (`log_amount` untuk transaksi `expense`). Oleh karena itu, seluruh 500 pohon (12.237 interval daun 1D) beserta parameter `StandardScaler` dan `offset_` berhasil direpresentasikan secara **ekuivalen** menggunakan operasi tensor built-in TensorFlow/TFLite (`tf.greater`, `tf.less_equal`, `tf.logical_and`, `tf.matmul`, `tf.exp`).

- **Lokasi Model**: `assets/models/kasormawa_anomaly_model.tflite` (149.592 bytes)
- **Metadata Model**: `assets/models/kasormawa_anomaly_model.meta.json`
- **Urutan Fitur Input**: `["log_amount"]`
- **Preprocessing Wajib (sebelum masuk tensor input)**:
  - Hanya diterapkan jika `transaction_type === "expense"` (untuk `"income"`, ML dilewati dengan `applicable: false`, `is_anomaly: false`).
  - Hitung `log_amount = Math.log1p(amount)` (`ln(1 + amount)`).
  - Normalisasi `StandardScaler` (`mean = 11.603356137430277`, `scale = 1.1621346890858366`) sudah tertanam langsung di dalam graf `.tflite`.
- **Input Tensor**: `serving_default_log_amount:0`, `shape = [1, 1]`, `dtype = float32`
- **Output Tensor**: `PartitionedCall:0` (`decision_score`), `shape = [1, 1]`, `dtype = float32`
- **Aturan Prediksi**:
  - `decision_score < 0.0` → anomali (`prediction = -1`, `is_anomaly = true`)
  - `decision_score >= 0.0` → normal (`prediction = 1`, `is_anomaly = false`)

---

## 3. Training, Konversi, dan Pengujian Model secara Lokal

### Menyiapkan Virtual Environment TFLite
Dari direktori `Kelompok1`:

```powershell
python -m venv ai_backend\.venv_tflite
.\ai_backend\.venv_tflite\Scripts\python.exe -m pip install -r ai_backend\requirements-tflite.txt
```

### Melatih & Mengekspor `.tflite`
```powershell
.\ai_backend\.venv_tflite\Scripts\python.exe ai_backend\training\export_isolation_forest_tflite.py
```

### Menguji Model `.tflite` dengan Interpreter TFLite vs Scikit-learn
```powershell
.\ai_backend\.venv_tflite\Scripts\python.exe ai_backend\training\test_tflite_model.py
```

### Menguji Pipeline TypeScript (Parser, Matching, Duplicate, Analyzer)
```powershell
npm run test:ai
npx tsc --noEmit
npx eslint .
```

---

## 4. Menjalankan & Membangun Aplikasi Android

> **Catatan:** Karena aplikasi menggunakan modul native (`react-native-fast-tflite`, `react-native-nitro-modules`, dan modul lokal `modules/kasormawa-mlkit-ocr`), aplikasi **tidak dapat dijalankan di Expo Go** dan wajib menggunakan **Development Build** atau **EAS Build**.

### Menjalankan Secara Lokal (Membutuhkan Android SDK & Emulator/Perangkat USB)
```powershell
npx expo prebuild --platform android
npx expo run:android
```

### Membangun APK Menggunakan EAS Build
Pastikan sudah login ke akun Expo (`npx eas-cli login`):

```powershell
# APK internal testing (development client)
npx eas-cli build --platform android --profile development

# APK standalone untuk pengujian offline penuh tanpa dev server
npx eas-cli build --platform android --profile preview
```

---

## 5. Keterbatasan yang Perlu Diketahui

1. **Dataset Sintetis & Fitur Tunggal**: Model Isolation Forest dilatih pada 272 baris data pengeluaran sintetis (`ai_backend/dataset/transactions_synthetic_expense_train.csv`) dengan satu fitur (`log_amount`). Model hanya mendeteksi penyimpangan nominal secara statistik dan tidak menilai kategori, sumber/merchant, atau konteks acara.
2. **Format Bukti Offline Android**: Jalur Android mendukung bukti gambar (`JPG`, `JPEG`, `PNG`, `WEBP`), `PDF` (via `PdfRenderer` + ML Kit OCR), serta `DOCX`, `XLSX`, dan `XLSM` (via parser OOXML lokal). Untuk `.pdf` di Android, proses render dan OCR per halaman tetap memerlukan pengujian runtime pada perangkat/emulator Android (belum dieksekusi di mesin tanpa Android SDK), sedangkan parser `.docx` dan `.xlsx` telah teruji langsung pada file biner asli melalui `npm run test:ai`.
3. **Akurasi OCR**: Kualitas pembacaan Google ML Kit dipengaruhi pencahayaan, resolusi, dan tata letak struk. Transaksi dengan nominal/tanggal tidak terbaca atau confidence `< 60%` tetap ditandai `needs_review` agar ditinjau manual oleh bendahara.
4. **Kompilasi APK Android di Lingkungan Lokal**: Proyek ini telah diverifikasi `npx expo prebuild --platform android`, `npx expo-modules-autolinking search --platform android`, `npx expo export --platform android`, dan `npx expo export --platform web`, namun kompilasi APK (`.apk`) / pengujian langsung di perangkat fisik Android belum dijalankan pada mesin ini karena Android SDK belum terpasang secara lokal (memerlukan EAS Build atau Android Studio).
