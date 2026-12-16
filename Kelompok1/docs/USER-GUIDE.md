# User Guide — KasOrmawa

- **Versi:** `1.0.0`
- **Tanggal:** 16 Desember 2026
- **Repositori GitHub:** https://github.com/adllzmly-sketch/Project_Lab_Kelompok1
- **Kelompok:** Kelas V Informatika C — Kelompok 1
- **Anggota:**
  1. Adel Zamalya (2488010059)
  2. Mochamad Fariz Rahman Pratama (2488010083)
  3. Kamalul Iman (2488010054)
  4. Tiara Salsabila (2488010045)
  5. Luthfi Baihaqi (2488010036)
- **Mata Kuliah:** Pemrograman Mobile I
- **Dosen:** Mohamad Firdaus, M.Kom
- **Institusi:** Universitas Islam Negeri Siber Syekh Nurjati Cirebon

## Daftar Isi

1. [Pengantar](#1-pengantar)
2. [Cara Instalasi](#2-cara-instalasi)
3. [Akun & Peran](#3-akun--peran)
4. [Panduan per Fitur](#4-panduan-per-fitur)
   - [4.1 Panduan Peran Admin (Bendahara)](#41-panduan-peran-admin-bendahara)
     - [4.1.1 Dashboard (Admin)](#411-dashboard-admin)
     - [4.1.2 Pemasukan (Admin)](#412-pemasukan-admin)
     - [4.1.3 Pengeluaran (Admin)](#413-pengeluaran-admin)
     - [4.1.4 Kelola Transaksi (Admin)](#414-kelola-transaksi-admin)
     - [4.1.5 Laporan Keuangan (Admin)](#415-laporan-keuangan-admin)
     - [4.1.6 Deteksi Anomali — Fitur AI (Admin)](#416-deteksi-anomali--fitur-ai-admin)
     - [4.1.7 Profil & Keluar Akun (Admin)](#417-profil--keluar-akun-admin)
   - [4.2 Panduan Peran User (Anggota)](#42-panduan-peran-user-anggota)
     - [4.2.1 Dashboard (User)](#421-dashboard-user)
     - [4.2.2 Riwayat Transaksi (User)](#422-riwayat-transaksi-user)
     - [4.2.3 Laporan Keuangan & Unduh PDF (User)](#423-laporan-keuangan--unduh-pdf-user)
     - [4.2.4 Profil, Mode Tampilan & Keluar Akun (User)](#424-profil-mode-tampilan--keluar-akun-user)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)

---

## 1. Pengantar

**KasOrmawa** adalah aplikasi pencatatan dan pemantauan kas organisasi mahasiswa yang membantu pengurus dan anggota mencatat pemasukan serta pengeluaran dengan lampiran bukti transaksi, meninjau riwayat transaksi, melihat rekapitulasi keuangan berdasarkan periode bulan dan tahun (termasuk mengunduh laporan PDF untuk anggota), memeriksa kewajaran transaksi melalui fitur deteksi anomali, serta mengatur profil dan mode tampilan aplikasi.

**Pengguna panduan ini:** Pengurus/Bendahara Organisasi (**Admin**) dan Anggota Organisasi (**User/Anggota**).

---

## 2. Cara Instalasi

- **Berkas APK:** `application-1594fb24-36f8-4a7b-a439-6b274549e73f.apk`
- **Tautan Build EAS:** https://expo.dev/accounts/adell_zamalyaa/projects/Kelompok1/builds/1594fb24-36f8-4a7b-a439-6b274549e73f
- **Build ID:** `1594fb24-36f8-4a7b-a439-6b274549e73f`
- **Tanggal Build:** 16 Desember 2026
- **Versi:** `1.0.0`
- **Perangkat yang Diuji:** BlueStacks Desktop `16.0.3.1018 Android 16 (Beta)`

### Langkah Instalasi

1. Unduh berkas `application-1594fb24-36f8-4a7b-a439-6b274549e73f.apk` dari tautan build EAS di atas.
2. Pasang berkas `.apk` pada perangkat Android atau emulator **BlueStacks** (melalui *Media Manager* atau pemasangan paket aplikasi). Jika diminta izin pemasangan dari sumber tidak dikenal, aktifkan izin tersebut.
3. Ketuk ikon aplikasi **KasOrmawa** untuk membuka aplikasi.
4. Saat pertama kali melampirkan bukti foto pada fitur pemasukan atau pengeluaran, berikan izin akses **Kamera** dan **Galeri/Media** ketika diminta oleh Android.
5. Pastikan koneksi internet aktif saat menggunakan fitur yang memerlukan akses jaringan (seperti **Masuk dengan Google** dan analisis **Deteksi Anomali**).

---

## 3. Akun & Peran

Aplikasi **KasOrmawa** membagi hak akses, menu navigasi samping (`☰`), dan tampilan antarmuka pengguna ke dalam dua peran:

- **Admin (Bendahara — 7 Menu):** Masuk menggunakan **NIM** dan **Kata Sandi**. Memiliki akses penuh untuk melihat ringkasan kas pada **Dashboard**, mencatat **Pemasukan** wajib bukti, mencatat **Pengeluaran** wajib bukti, mengelola dan menghapus data pada **Kelola Transaksi**, melihat **Laporan Keuangan** per periode bulan dan tahun, memeriksa kewajaran transaksi pada **Deteksi Anomali**, serta mengelola **Profil** dan keluar akun.
- **User (Anggota — 4 Menu):** Dapat masuk menggunakan **NIM** dan **Kata Sandi** maupun akun Google melalui tombol **Masuk dengan Google**. Memiliki akses untuk memantau ringkasan kas pada **Dashboard**, meninjau daftar transaksi pada **Riwayat Transaksi**, melihat **Laporan Keuangan** per periode beserta tombol **Unduh PDF**, serta mengatur **Profil**, sakelar tema (**Mode Gelap** / **Mode Terang**), dan keluar akun.

### Masuk (Login)

1. Buka aplikasi **KasOrmawa** hingga tampil layar masuk dengan ikon dompet dan judul **KasOrmawa**.
2. Ketuk kolom **NIM** (`Masukkan NIM`) lalu isi NIM akun (**Admin** atau **User**).
3. Ketuk kolom **Kata Sandi** (`Masukkan Kata Sandi`) lalu isi kata sandi (ketuk ikon mata di sebelah kanan kolom untuk menampilkan atau menyembunyikan karakter sandi).
4. Ketuk tombol **Masuk**, atau ketuk tombol **Masuk dengan Google** (khusus **User / Anggota**) untuk masuk menggunakan akun Google.
5. Setelah berhasil masuk, aplikasi mengarahkan pengguna ke layar **Dashboard** sesuai perannya (**Admin** atau **User**).

---

## 4. Panduan per Fitur

### 4.1 Panduan Peran Admin (Bendahara)

#### 4.1.1 Dashboard (Admin)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi serta daftar transaksi terbaru untuk pemantauan bendahara.
- **Prasyarat:** Sudah masuk ke aplikasi sebagai **Admin**.

##### Langkah Penggunaan

1. Buka menu samping (`☰`) di pojok kiri atas lalu ketuk **Dashboard** (atau langsung tampil setelah berhasil masuk sebagai Admin).
2. Periksa ringkasan saldo kas, total pemasukan, dan total pengeluaran yang tampil pada kartu ringkasan di bagian atas layar.
3. Gulir ke bawah untuk melihat daftar transaksi terbaru, lalu ketuk salah satu transaksi untuk melihat detailnya atau ketuk **Lihat Semua** untuk membuka layar **Kelola Transaksi**.
4. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data dashboard.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, kartu ringkasan saldo/pemasukan/pengeluaran, dan daftar transaksi terbaru (atau kondisi kosong apabila belum ada transaksi).

##### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah untuk memuat ulang atau periksa data transaksi yang tersimpan pada aplikasi.

---

#### 4.1.2 Pemasukan (Admin)

- **Tujuan fitur:** Mencatat transaksi pemasukan kas organisasi beserta bukti transaksi yang wajib dilampirkan.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti transaksi siap diunggah.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Pemasukan**.
2. Ketuk kolom **Sumber Pemasukan** (`Masukkan sumber dana`) lalu isi sumber pemasukan.
3. Ketuk kolom **Nominal** (`Masukkan nominal pemasukan`) lalu isi nominal lebih dari `0`.
4. Ketuk kolom **Tanggal Pemasukan Dana** (`Pilih tanggal`) lalu pilih tanggal pada pemilih tanggal.
5. Ketuk kolom **Keterangan** (`Masukkan keterangan`) lalu isi keterangan transaksi.
6. Ketuk **Upload file** pada bagian **Bukti**, lalu pilih sumber berkas bukti (**Kamera** atau **Galeri**).
7. Ketuk **Simpan** untuk menyimpan transaksi, atau ketuk **Batal** untuk membatalkan pengisian.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pemasukan**, kolom **Sumber Pemasukan** (`Masukkan sumber dana`), **Nominal** (`Masukkan nominal pemasukan`), **Tanggal Pemasukan Dana** (`Pilih tanggal`), **Keterangan** (`Masukkan keterangan`), **Bukti** (`Upload file`), serta tombol **Batal** dan **Simpan**.

##### Bila Gagal

- Jika penyimpanan ditolak, pastikan **Sumber Pemasukan** terisi, **Nominal** lebih dari `0`, dan **Bukti** sudah dilampirkan; jika galeri kosong di emulator, impor gambar ke perangkat melalui *Media Manager* atau pilih **Kamera**.

---

#### 4.1.3 Pengeluaran (Admin)

- **Tujuan fitur:** Mencatat transaksi pengeluaran kas organisasi dengan validasi nominal lebih dari `0` dan bukti wajib.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti pengeluaran siap diunggah.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Pengeluaran**.
2. Ketuk kolom **Jenis Pengeluaran** (`Masukkan jenis pengeluaran`) lalu isi jenis pengeluaran.
3. Ketuk kolom **Nominal** (`Masukkan nominal pengeluaran`) lalu isi nominal lebih dari `0`.
4. Ketuk kolom **Tanggal Pengeluaran Dana** (`Pilih tanggal`) lalu pilih tanggal pada pemilih tanggal.
5. Ketuk kolom **Keterangan** (`Masukkan keterangan`) lalu isi keterangan pengeluaran.
6. Ketuk **Upload file** pada bagian **Bukti**, lalu pilih **Kamera** atau **Galeri**.
7. Ketuk **Simpan** untuk menyimpan pengeluaran, atau ketuk **Batal** untuk membatalkan pengisian.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pengeluaran**, kolom **Jenis Pengeluaran** (`Masukkan jenis pengeluaran`), **Nominal** (`Masukkan nominal pengeluaran`), **Tanggal Pengeluaran Dana** (`Pilih tanggal`), **Keterangan** (`Masukkan keterangan`), **Bukti** (`Upload file`), serta tombol **Batal** dan **Simpan**.

##### Bila Gagal

- Jika muncul pesan peringatan validasi, pastikan nominal lebih dari `0` dan berkas **Bukti** sudah diunggah sebelum mengetuk **Simpan**.

---

#### 4.1.4 Kelola Transaksi (Admin)

- **Tujuan fitur:** Menampilkan seluruh daftar transaksi kas organisasi, menyaring berdasarkan jenis transaksi, menavigasi halaman daftar, melihat detail beserta bukti, serta menghapus data transaksi.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Kelola Transaksi**.
2. Ketuk tombol filter di bagian atas (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Jika jumlah transaksi melebihi 8 item, gunakan tombol navigasi halaman (*pagination*) di bagian bawah untuk berpindah halaman.
4. Ketuk salah satu transaksi pada daftar untuk melihat rincian transaksi beserta bukti lampirannya, atau ketuk ikon hapus pada baris transaksi untuk menghapus transaksi tersebut.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Kelola Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, daftar transaksi dengan pagination (8 item per halaman) dan tombol hapus per item (atau status kosong bila belum ada transaksi).

##### Bila Gagal

- Jika daftar terlihat kosong pada filter tertentu, ketuk filter **Semua** dan pastikan transaksi sudah tercatat pada aplikasi.

---

#### 4.1.5 Laporan Keuangan (Admin)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, dan saldo akhir per periode bulan dan tahun bagi bendahara.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk kolom **Periode** (`Desember 2026`) dengan ikon kalender untuk membuka pemilih bulan dan tahun, lalu pilih periode yang ingin diperiksa.
3. Periksa kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** serta grafik perbandingan keuangan pada periode tersebut.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, kolom **Periode** (`Desember 2026`) dengan ikon kalender, tiga kartu ringkasan (**Total Pemasukan** `Rp 0`, **Total Pengeluaran** `Rp 0`, dan **Saldo Akhir** `Rp 0`), serta grafik perbandingan keuangan.

##### Bila Gagal

- Jika seluruh nilai menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi.

---

#### 4.1.6 Deteksi Anomali — Fitur AI (Admin)

- **Tujuan fitur:** Memeriksa kewajaran transaksi pemasukan dan pengeluaran berdasarkan analisis OCR bukti, pencocokan riwayat transaksi, dan model deteksi anomali (*Isolation Forest*) pada layanan backend.
- **Prasyarat:** Masuk sebagai **Admin** dan layanan backend deteksi anomali (`ai_backend`) aktif serta terjangkau dari perangkat/emulator.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Deteksi Anomali**.
2. Periksa kartu ringkasan **Total Transaksi** (`0`) dan **Anomali Terdeteksi** (`0`) serta informasi jumlah transaksi perlu ditinjau dan analisis gagal (`Perlu ditinjau: 0 · Analisis gagal: 0`).
3. Periksa bagian **Daftar Transaksi yang Perlu Diperiksa** (*Daftar ini berdasarkan hasil pemeriksaan AI.*) atau jalankan analisis pada transaksi yang ingin diperiksa, lalu tinjau faktor penyebab jika transaksi berstatus perlu ditinjau atau terindikasi anomali.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Deteksi Anomali**, kartu **Total Transaksi** dan **Anomali Terdeteksi**, ringkasan *Perlu ditinjau* & *Analisis gagal*, bagian **Daftar Transaksi yang Perlu Diperiksa**, serta status **`Tidak ada transaksi yang perlu diperiksa`** (*Tidak ditemukan transaksi yang perlu diperiksa.*) apabila belum ada transaksi yang perlu diperiksa.

##### Bila Gagal

- Jika analisis gagal atau tidak terhubung ke server, pastikan layanan backend FastAPI berjalan dan alamat jaringan server dapat diakses oleh perangkat/emulator.

---

#### 4.1.7 Profil & Keluar Akun (Admin)

- **Tujuan fitur:** Menampilkan dan memperbarui informasi akun Admin, melihat informasi aplikasi, dan keluar dari aplikasi.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Pada layar **Profile**, periksa avatar, label akun, bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), dan menu **Tentang Aplikasi** (ketuk untuk membuka rincian aplikasi versi `1.0.0`).
3. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk keluar dari aplikasi (atau **Batal** untuk tetap masuk).

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar, label akun, bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), menu **Tentang Aplikasi**, tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.

##### Bila Gagal

- Jika belum kembali ke layar masuk setelah mengetuk **Logout**, pastikan Anda menekan tombol **Keluar** pada dialog **Konfirmasi Keluar**.

---

### 4.2 Panduan Peran User (Anggota)

#### 4.2.1 Dashboard (User)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi serta daftar transaksi terbaru untuk transparansi keuangan bagi anggota.
- **Prasyarat:** Sudah masuk ke aplikasi sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Buka menu samping (`☰`) di pojok kiri atas lalu ketuk **Dashboard** (atau langsung tampil setelah berhasil masuk sebagai User/Anggota).
2. Periksa ringkasan saldo kas, total pemasukan, dan total pengeluaran yang tampil pada kartu ringkasan di bagian atas layar.
3. Gulir ke bawah untuk melihat daftar transaksi terbaru, lalu ketuk salah satu transaksi untuk melihat detailnya atau ketuk **Lihat Semua** untuk membuka layar **Riwayat Transaksi**.
4. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data dashboard.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, kartu ringkasan saldo/pemasukan/pengeluaran, dan daftar transaksi terbaru (atau kondisi kosong apabila belum ada transaksi).

##### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah untuk memuat ulang atau periksa data transaksi yang tersimpan pada aplikasi.

---

#### 4.2.2 Riwayat Transaksi (User)

- **Tujuan fitur:** Menampilkan riwayat transaksi pemasukan dan pengeluaran organisasi (hanya baca) beserta filter jenis transaksi dan detail bukti lampiran.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Riwayat Transaksi**.
2. Ketuk tombol filter di bagian atas (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Ketuk salah satu transaksi pada daftar untuk melihat rincian nominal, tanggal, keterangan, dan bukti lampirannya.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Riwayat Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, serta daftar transaksi atau pesan **`Belum ada riwayat transaksi.`** apabila belum ada transaksi pada filter yang dipilih.

##### Bila Gagal

- Jika tampil **`Belum ada riwayat transaksi.`**, ketuk filter **Semua** dan pastikan transaksi sudah dicatat oleh Admin pada aplikasi.

---

#### 4.2.3 Laporan Keuangan & Unduh PDF (User)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, dan saldo akhir per periode bulan dan tahun serta mengunduh laporan dalam format PDF.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk kolom **Periode** (`Desember 2026`) dengan ikon kalender untuk membuka pemilih bulan dan tahun, lalu pilih periode yang ingin diperiksa.
3. Periksa kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** serta grafik perbandingan keuangan pada periode tersebut.
4. Ketuk tombol **Unduh PDF** di bagian atas untuk membuat dan mengunduh/membagikan berkas laporan PDF periode terpilih.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, tombol **Unduh PDF**, kolom **Periode** (`Desember 2026`) dengan ikon kalender, tiga kartu ringkasan (**Total Pemasukan** `Rp 0`, **Total Pengeluaran** `Rp 0`, dan **Saldo Akhir** `Rp 0`), serta grafik perbandingan keuangan.

##### Bila Gagal

- Jika seluruh nilai menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi; jika **Unduh PDF** gagal, periksa izin penyimpanan perangkat lalu coba kembali.

---

#### 4.2.4 Profil, Mode Tampilan & Keluar Akun (User)

- **Tujuan fitur:** Menampilkan dan memperbarui informasi akun anggota, mengubah tema tampilan terang/gelap, melihat informasi aplikasi, dan keluar dari aplikasi.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Pada layar **Profile**, periksa avatar, label peran/nama (seperti **Anggota** atau **Rifa**), bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), dan menu **Tentang Aplikasi** (ketuk untuk membuka rincian aplikasi versi `1.0.0`).
3. Geser sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*) untuk mengganti tema tampilan terang atau gelap.
4. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk keluar dari aplikasi (atau **Batal** untuk tetap masuk).

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar, label peran/nama (seperti **Anggota** atau **Rifa**), bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), menu **Tentang Aplikasi**, sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*), tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.

##### Bila Gagal

- Jika belum kembali ke layar masuk setelah mengetuk **Logout**, pastikan Anda menekan tombol **Keluar** pada dialog **Konfirmasi Keluar**.

---

## 5. Troubleshooting

| Gejala | Penyebab yang paling mungkin | Perbaikan |
| :--- | :--- | :--- |
| Login NIM gagal | Salah penulisan **NIM** atau **Kata Sandi**, atau akun belum terdaftar pada database lokal perangkat | Periksa kembali **NIM** dan **Kata Sandi** menggunakan ikon mata pada kolom sandi, lalu coba masuk kembali |
| **Masuk dengan Google** gagal atau tertutup kembali | Perangkat/emulator tidak terhubung ke internet atau akun Google belum aktif di layanan Google Play perangkat | Aktifkan koneksi internet dan pastikan akun Google sudah login di Android/BlueStacks sebelum mencoba kembali |
| Penyimpanan pemasukan atau pengeluaran gagal | Nominal tidak lebih dari `0`, kolom wajib kosong, atau **Bukti** belum dilampirkan | Isi kolom wajib, masukkan nominal lebih dari `0`, dan unggah berkas **Bukti** sebelum mengetuk **Simpan** |
| Galeri kosong (*No photos or videos*) saat memilih **Bukti** | Belum ada file gambar di penyimpanan perangkat/emulator | Impor gambar ke penyimpanan emulator melalui *Media Manager* atau pilih opsi **Kamera** |
| **Riwayat Transaksi** menampilkan `Belum ada riwayat transaksi.` | Belum ada transaksi pada filter yang dipilih atau transaksi belum tercatat | Pilih filter **Semua** dan pastikan transaksi sudah tersimpan |
| **Laporan Keuangan** menampilkan `Rp 0` | Tidak ada transaksi pada **Periode** bulan dan tahun yang dipilih | Ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi |
| **Unduh PDF** gagal | Izin penyimpanan perangkat belum diberikan atau proses pembuatan/berbagi PDF terganggu | Periksa izin penyimpanan perangkat lalu ketuk **Unduh PDF** kembali |
| **Deteksi Anomali** gagal terhubung ke layanan analisis | Layanan backend FastAPI belum aktif atau alamat jaringan tidak terjangkau dari perangkat/emulator | Jalankan backend FastAPI (`uvicorn`) dan pastikan alamat URL/IP jaringan dapat dijangkau oleh perangkat/emulator *(konfigurasi IP LAN untuk HP fisik belum teruji pada build ini)* |
| Tidak keluar ke layar masuk setelah mengetuk **Logout** | Dialog **Konfirmasi Keluar** belum dikonfirmasi | Ketuk tombol **Keluar** pada modal **Konfirmasi Keluar** |

---

## 6. FAQ

1. **Apakah aplikasi KasOrmawa membutuhkan koneksi internet?**  
   Pencatatan pemasukan/pengeluaran, pengelolaan transaksi, laporan keuangan, ekspor PDF, dan mode tampilan menyimpan serta membaca data secara lokal di perangkat (SQLite) sehingga dapat berjalan tanpa internet. Koneksi jaringan dibutuhkan saat menggunakan **Masuk dengan Google** (Firebase) dan analisis **Deteksi Anomali** (server backend FastAPI).

2. **Apakah bukti transaksi wajib saat mencatat pemasukan dan pengeluaran?**  
   Ya, bukti transaksi wajib dilampirkan dan nominal harus lebih besar dari `0`.

3. **Bagaimana cara melihat rekap keuangan per bulan dan tahun?**  
   Buka **Laporan Keuangan**, pilih bulan dan tahun pada kolom **Periode**, lalu periksa ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** (khusus tampilan **User/Anggota** tersedia tombol **Unduh PDF** untuk mengunduh laporan).

4. **Bagaimana cara mengubah mode tampilan terang dan gelap?**  
   Buka menu **Profil** pada tampilan **User (Anggota)**, lalu geser sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*) pada layar **Profile** untuk mengganti tema tampilan.

---

## 7. Changelog

| Versi | Tanggal | Perubahan |
| :--- | :--- | :--- |
| `1.0.0` | 16 Desember 2026 | Rilis awal **KasOrmawa** versi `1.0.0` (EAS Build `1594fb24-36f8-4a7b-a439-6b274549e73f`) dengan panduan lengkap peran **Admin** (7 fitur) dan **User/Anggota** (4 fitur): masuk akun NIM & Google, dashboard, pencatatan pemasukan dan pengeluaran wajib bukti, kelola & riwayat transaksi, laporan keuangan per periode dengan unduh PDF untuk anggota, deteksi anomali AI, serta profil, mode gelap/terang, dan keluar akun. |