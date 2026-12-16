# User Guide — KasOrmawa

- **Versi:** `1.0.0`
- **Tanggal:** 17 Desember 2026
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

---

## Daftar Isi

1. [Pengantar](#1-pengantar)
2. [Cara Instalasi](#2-cara-instalasi)
3. [Akun & Peran](#3-akun--peran)
4. [Panduan per Fitur](#4-panduan-per-fitur)
   - [4.1 Masuk (Login) (User & Admin)](#41-masuk-login-user--admin)
   - [4.2 Panduan Peran User (Anggota)](#42-panduan-peran-user-anggota)
     - [4.2.1 Dashboard (User)](#421-dashboard-user)
     - [4.2.2 Riwayat Transaksi (User)](#422-riwayat-transaksi-user)
     - [4.2.3 Laporan Keuangan & Unduh PDF (User)](#423-laporan-keuangan--unduh-pdf-user)
     - [4.2.4 Profil, Mode Tampilan & Keluar Akun (User)](#424-profil-mode-tampilan--keluar-akun-user)
   - [4.3 Panduan Peran Admin (Bendahara)](#43-panduan-peran-admin-bendahara)
     - [4.3.1 Dashboard (Admin)](#431-dashboard-admin)
     - [4.3.2 Pemasukan (Admin)](#432-pemasukan-admin)
     - [4.3.3 Pengeluaran (Admin)](#433-pengeluaran-admin)
     - [4.3.4 Kelola Transaksi (Admin)](#434-kelola-transaksi-admin)
     - [4.3.5 Laporan Keuangan (Admin)](#435-laporan-keuangan-admin)
     - [4.3.6 Deteksi Anomali — Fitur AI (Admin)](#436-deteksi-anomali--fitur-ai-admin)
     - [4.3.7 Profil & Keluar Akun (Admin)](#437-profil--keluar-akun-admin)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)

---

## 1. Pengantar

**KasOrmawa** adalah aplikasi mobile pencatatan dan pemantauan kas organisasi mahasiswa yang membantu anggota dan pengurus memantau posisi saldo kas, meninjau riwayat transaksi pemasukan serta pengeluaran beserta lampiran bukti wajib, melihat rekapitulasi laporan keuangan berdasarkan periode bulan dan tahun (termasuk mengunduh laporan PDF untuk anggota), memeriksa kewajaran transaksi melalui fitur deteksi anomali berbasis AI, serta mengatur profil dan mode tampilan aplikasi.

**Pengguna panduan ini:** Anggota Organisasi (**User/Anggota**) dan Pengurus/Bendahara Organisasi (**Admin**).

---

## 2. Cara Instalasi

- **Berkas APK:** `application-86cd4e68-f919-489a-a7ac-cfcc15129d13.apk`
- **Tautan Build EAS:** https://expo.dev/accounts/adell_zamalyaa/projects/Kelompok1/builds/86cd4e68-f919-489a-a7ac-cfcc15129d13
- **Build ID:** `86cd4e68-f919-489a-a7ac-cfcc15129d13`
- **Tanggal Build:** 17 Desember 2026
- **Versi:** `1.0.0`
- **Perangkat yang Diuji:** BlueStacks Desktop `16.0.3.1018 Android 16 (Beta)`

### Langkah Instalasi

1. Buka tautan **EAS Build** di atas melalui browser perangkat Android atau komputer, lalu unduh berkas `application-86cd4e68-f919-489a-a7ac-cfcc15129d13.apk`.
2. Pasang berkas `.apk` pada perangkat Android atau emulator **BlueStacks** (melalui *Media Manager* atau penginstal paket APK). Jika muncul peringatan keamanan sistem, aktifkan izin **Instal aplikasi dari sumber tidak dikenal** (*Install unknown apps*).
3. Ketuk ikon aplikasi **KasOrmawa** pada layar utama untuk menjalankan aplikasi.
4. Saat pertama kali melampirkan bukti foto pada fitur pemasukan atau pengeluaran, ketuk **Izinkan** (*Allow*) untuk memberikan izin akses **Kamera** dan **Galeri/Media**.
5. Pastikan koneksi internet aktif saat menggunakan fitur berbasis jaringan, yaitu **Masuk dengan Google** (Firebase Authentication) dan pemeriksaan **Deteksi Anomali** (server backend FastAPI).

---

## 3. Akun & Peran

Aplikasi **KasOrmawa** membagi hak akses, navigasi menu samping (`☰`), dan tampilan antarmuka pengguna ke dalam dua peran:

1. **User (Anggota — 4 Menu):**
   - Dapat masuk menggunakan **NIM** dan **Kata Sandi** maupun akun Google melalui tombol **Masuk dengan Google**.
   - Memiliki **4 menu utama** pada navigasi samping: **Dashboard**, **Riwayat Transaksi**, **Laporan Keuangan**, dan **Profil**.
   - Berwenang memantau ringkasan kas dan transaksi terbaru pada **Dashboard**, meninjau daftar transaksi dengan filter jenis transaksi pada **Riwayat Transaksi**, melihat rekapitulasi keuangan bulanan/tahunan beserta tombol **Unduh PDF** pada **Laporan Keuangan**, serta mengelola informasi akun, tema tampilan (**Mode Gelap** / **Mode Terang**), dan keluar akun pada **Profil**.

2. **Admin (Bendahara/Pengurus — 7 Menu):**
   - Masuk menggunakan **NIM** dan **Kata Sandi** yang terdaftar.
   - Memiliki **7 menu utama** pada navigasi samping: **Dashboard**, **Pemasukan**, **Pengeluaran**, **Kelola Transaksi**, **Laporan Keuangan**, **Deteksi Anomali**, dan **Profil**.
   - Berwenang memantau ringkasan kas pada **Dashboard**, mencatat **Pemasukan** wajib bukti, mencatat **Pengeluaran** wajib bukti, mengelola dan menghapus data transaksi pada **Kelola Transaksi**, memantau rekapitulasi pada **Laporan Keuangan**, memeriksa kewajaran transaksi pada **Deteksi Anomali**, serta mengelola informasi profil dan keluar akun pada **Profil**.

Untuk langkah rinci cara masuk ke aplikasi bagi kedua peran, ikuti panduan pada bagian **[4.1 Masuk (Login) (User & Admin)](#41-masuk-login-user--admin)**.

---

## 4. Panduan per Fitur

### 4.1 Masuk (Login) (User & Admin)

- **Tujuan fitur:** Memverifikasi identitas pengguna dan mengarahkan sesi ke layar **Dashboard** sesuai hak akses peran (**User/Anggota** atau **Admin**).
- **Prasyarat:** Aplikasi **KasOrmawa** sudah terpasang, akun telah terdaftar (atau akun Google aktif di perangkat untuk login Anggota), dan koneksi internet aktif apabila menggunakan opsi **Masuk dengan Google**.

#### Langkah Penggunaan

1. Buka aplikasi **KasOrmawa** hingga tampil layar masuk dengan ikon dompet dan judul **KasOrmawa**.
2. *(Metode 1 — NIM & Kata Sandi untuk User dan Admin)* Ketuk kolom **NIM** (`Masukkan NIM`), lalu ketik NIM akun Anda.
3. Ketuk kolom **Kata Sandi** (`Masukkan Kata Sandi`), lalu ketik kata sandi akun Anda (ketuk ikon mata di sisi kanan kolom apabila ingin menampilkan atau menyembunyikan karakter sandi).
4. Ketuk tombol **Masuk** untuk memproses autentikasi.
5. *(Metode 2 — Khusus User / Anggota)* Sebagai alternatif tanpa mengetik NIM dan kata sandi, ketuk tombol **Masuk dengan Google**, lalu pilih akun Google yang aktif di perangkat.
6. Tunggu hingga proses verifikasi selesai dan layar berpindah ke **Dashboard** sesuai peran akun.

#### Apa yang Terlihat di Layar

- Ikon dompet, judul **KasOrmawa**, kolom **NIM** (`Masukkan NIM`), kolom **Kata Sandi** (`Masukkan Kata Sandi`) dengan ikon mata, tombol utama **Masuk**, serta tombol **Masuk dengan Google**. Setelah berhasil masuk, aplikasi menampilkan layar **Dashboard** dengan header navy **KasOrmawa** dan tombol menu samping `☰`.

#### Bila Gagal

- **Login NIM gagal:** Periksa kembali ketepatan penulisan **NIM** dan **Kata Sandi** menggunakan ikon mata pada kolom sandi, lalu ketuk **Masuk** kembali.
- **Masuk dengan Google gagal atau kembali ke layar login:** Pastikan koneksi internet aktif dan akun Google sudah tertaut pada pengaturan akun Android/BlueStacks sebelum mencoba kembali.

---

### 4.2 Panduan Peran User (Anggota)

#### 4.2.1 Dashboard (User)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi (saldo kas, total pemasukan, total pengeluaran) serta daftar transaksi terbaru untuk transparansi keuangan bagi anggota.
- **Prasyarat:** Sudah masuk ke aplikasi sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Setelah masuk sebagai **User (Anggota)**, layar **Dashboard** tampil secara otomatis (atau ketuk ikon menu `☰` di pojok kiri atas lalu pilih **Dashboard**).
2. Periksa kartu ringkasan di bagian atas layar yang menampilkan saldo kas terkini, total pemasukan, dan total pengeluaran.
3. Gulir ke bawah untuk melihat daftar transaksi terbaru, lalu ketuk salah satu transaksi untuk melihat rinciannya atau ketuk **Lihat Semua** untuk membuka halaman **Riwayat Transaksi**.
4. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data dashboard.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰` di kiri atas, kartu ringkasan saldo/pemasukan/pengeluaran, dan daftar transaksi terbaru (atau kondisi kosong apabila belum ada transaksi).

##### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data.

---

#### 4.2.2 Riwayat Transaksi (User)

- **Tujuan fitur:** Menampilkan riwayat transaksi pemasukan dan pengeluaran organisasi (hanya baca) beserta filter jenis transaksi dan rincian bukti lampiran.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Riwayat Transaksi**.
2. Ketuk tombol filter di bagian atas layar (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Ketuk salah satu transaksi pada daftar untuk membuka halaman detail transaksi beserta pratinjau bukti lampirannya.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Riwayat Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, serta daftar transaksi yang dikelompokkan berdasarkan tanggal atau pesan **`Belum ada riwayat transaksi.`** apabila belum ada transaksi pada filter yang dipilih.

##### Bila Gagal

- Jika tampil **`Belum ada riwayat transaksi.`**, ketuk filter **Semua** dan pastikan transaksi sudah dicatat pada aplikasi.

---

#### 4.2.3 Laporan Keuangan & Unduh PDF (User)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, dan saldo akhir per periode bulan dan tahun serta mengunduh laporan keuangan dalam format PDF.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk kolom **Periode** (misalnya `Desember 2026`) yang dilengkapi ikon kalender untuk membuka pemilih bulan dan tahun, lalu pilih periode yang ingin diperiksa.
3. Periksa kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** beserta ringkasan visual/rincian transaksi pada periode tersebut.
4. Ketuk tombol **Unduh PDF** di bagian atas layar untuk membuat dan mengunduh/membagikan berkas laporan PDF periode terpilih.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, tombol aksi **Unduh PDF**, kolom **Periode** (`Desember 2026`) dengan ikon kalender, tiga kartu ringkasan (**Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir**), serta grafik perbandingan keuangan.

##### Bila Gagal

- Jika seluruh kartu menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi; jika **Unduh PDF** gagal, periksa izin penyimpanan perangkat lalu ketuk kembali tombol **Unduh PDF**.

---

#### 4.2.4 Profil, Mode Tampilan & Keluar Akun (User)

- **Tujuan fitur:** Menampilkan dan memperbarui informasi akun anggota, mengubah tema tampilan terang/gelap, melihat informasi aplikasi, dan keluar dari sesi aplikasi.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Pada layar **Profile**, periksa avatar, label peran/nama, bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), dan menu **Tentang Aplikasi** (ketuk untuk membuka rincian versi aplikasi `1.0.0`).
3. Geser sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*) untuk mengganti tema tampilan terang atau gelap.
4. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk mengakhiri sesi dan kembali ke layar **Masuk (Login)** (atau **Batal** untuk tetap masuk).

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar, label peran/nama, bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), menu **Tentang Aplikasi**, sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*), tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.

##### Bila Gagal

- Jika belum kembali ke layar masuk setelah mengetuk **Logout**, pastikan Anda menekan tombol **Keluar** pada dialog **Konfirmasi Keluar**.

---

### 4.3 Panduan Peran Admin (Bendahara)

#### 4.3.1 Dashboard (Admin)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi serta daftar transaksi terbaru untuk pemantauan bendahara.
- **Prasyarat:** Masuk ke aplikasi sebagai **Admin**.

##### Langkah Penggunaan

1. Setelah masuk sebagai **Admin**, layar **Dashboard** tampil secara otomatis (atau ketuk menu samping `☰` di pojok kiri atas lalu pilih **Dashboard**).
2. Periksa ringkasan saldo kas, total pemasukan, dan total pengeluaran yang tampil pada kartu ringkasan di bagian atas layar.
3. Gulir ke bawah untuk melihat daftar transaksi terbaru, lalu ketuk salah satu transaksi untuk melihat detailnya atau ketuk **Lihat Semua** untuk membuka layar **Kelola Transaksi**.
4. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data dashboard.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, kartu ringkasan saldo/pemasukan/pengeluaran, dan daftar transaksi terbaru (atau kondisi kosong apabila belum ada transaksi).

##### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data.

---

#### 4.3.2 Pemasukan (Admin)

- **Tujuan fitur:** Mencatat transaksi pemasukan kas organisasi (seperti pembayaran iuran kas anggota) dengan validasi nominal lebih dari `0` dan lampiran bukti transaksi wajib.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti pemasukan siap diunggah.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Pemasukan**.
2. Ketuk kolom **Sumber Pemasukan** (`Masukkan sumber dana`), lalu isi sumber dana (misalnya `Uang Kas Desember 2026 - Tiara Salsabila`).
3. Ketuk kolom **Nominal** (`Masukkan nominal pemasukan`), lalu isi nominal lebih dari `0` (misalnya `5000`).
4. Ketuk kolom **Tanggal Pemasukan Dana** (`Pilih tanggal`), lalu pilih tanggal transaksi pada pemilih kalender.
5. Ketuk kolom **Keterangan** (`Masukkan keterangan`), lalu isi keterangan transaksi.
6. Ketuk area **Upload file** pada bagian **Bukti**, lalu pilih sumber berkas bukti (**Kamera** atau **Galeri**) dan pilih berkas bukti pembayaran.
7. Ketuk **Simpan** untuk menyimpan transaksi, atau ketuk **Batal** dan konfirmasi pembatalan jika ingin membatalkan pengisian.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pemasukan**, kolom **Sumber Pemasukan** (`Masukkan sumber dana`), **Nominal** (`Masukkan nominal pemasukan`), **Tanggal Pemasukan Dana** (`Pilih tanggal`), **Keterangan** (`Masukkan keterangan`), kotak unggah **Bukti** (`Upload file`), serta tombol **Batal** dan **Simpan**.

##### Bila Gagal

- Jika penyimpanan ditolak, pastikan **Sumber Pemasukan** terisi, **Nominal** lebih dari `0`, dan berkas **Bukti** sudah dilampirkan; jika galeri kosong di emulator, impor gambar ke perangkat melalui *Media Manager* atau pilih **Kamera**.

---

#### 4.3.3 Pengeluaran (Admin)

- **Tujuan fitur:** Mencatat transaksi pengeluaran kas organisasi dengan validasi nominal lebih dari `0` dan lampiran bukti nota/struk wajib.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti pengeluaran siap diunggah.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Pengeluaran**.
2. Ketuk kolom **Jenis Pengeluaran** (`Masukkan jenis pengeluaran`), lalu isi kebutuhan pengeluaran (misalnya `Beli Map Kertas 2 Biji`).
3. Ketuk kolom **Nominal** (`Masukkan nominal pengeluaran`), lalu isi nominal pengeluaran lebih dari `0` (misalnya `6000`).
4. Ketuk kolom **Tanggal Pengeluaran Dana** (`Pilih tanggal`), lalu pilih tanggal pengeluaran pada pemilih kalender.
5. Ketuk kolom **Keterangan** (`Masukkan keterangan`), lalu isi keterangan pengeluaran.
6. Ketuk area **Upload file** pada bagian **Bukti**, lalu pilih **Kamera** atau **Galeri** untuk melampirkan bukti pengeluaran.
7. Ketuk **Simpan** untuk menyimpan pengeluaran, atau ketuk **Batal** untuk mengosongkan kembali formulir.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pengeluaran**, kolom **Jenis Pengeluaran** (`Masukkan jenis pengeluaran`), **Nominal** (`Masukkan nominal pengeluaran`), **Tanggal Pengeluaran Dana** (`Pilih tanggal`), **Keterangan** (`Masukkan keterangan`), kotak unggah **Bukti** (`Upload file`), serta tombol **Batal** dan **Simpan**.

##### Bila Gagal

- Jika muncul peringatan validasi saat mengetuk **Simpan**, pastikan nominal lebih dari `0` dan berkas **Bukti** sudah diunggah.

---

#### 4.3.4 Kelola Transaksi (Admin)

- **Tujuan fitur:** Menampilkan seluruh daftar transaksi kas organisasi, menyaring berdasarkan jenis transaksi, menavigasi halaman daftar, melihat detail beserta bukti, serta menghapus data transaksi.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Kelola Transaksi**.
2. Ketuk tombol filter di bagian atas (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Apabila jumlah transaksi melebihi 8 item, gunakan tombol navigasi halaman (*pagination*) di bagian bawah untuk berpindah halaman.
4. Ketuk salah satu transaksi pada daftar untuk melihat rincian transaksi beserta bukti lampirannya, atau ketuk ikon hapus pada baris transaksi untuk menghapus transaksi tersebut.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Kelola Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, daftar transaksi dengan pagination (8 transaksi per halaman apabila data lebih dari 8), serta tombol hapus per baris (atau status kosong bila belum ada transaksi).

##### Bila Gagal

- Jika daftar terlihat kosong pada filter tertentu, ketuk filter **Semua** dan pastikan transaksi sudah tercatat pada aplikasi.

---

#### 4.3.5 Laporan Keuangan (Admin)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, dan saldo akhir per periode bulan dan tahun bagi bendahara.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk kolom **Periode** (`Desember 2026`) dengan ikon kalender untuk membuka pemilih bulan dan tahun, lalu pilih periode yang ingin diperiksa.
3. Periksa kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** serta grafik perbandingan keuangan pada periode tersebut.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, kolom **Periode** (`Desember 2026`) dengan ikon kalender, tiga kartu ringkasan (**Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir**), serta grafik perbandingan keuangan.

##### Bila Gagal

- Jika seluruh kartu menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi.

---

#### 4.3.6 Deteksi Anomali — Fitur AI (Admin)

- **Tujuan fitur:** Memeriksa kewajaran transaksi pemasukan dan pengeluaran berdasarkan analisis OCR bukti transaksi, pencocokan berbasis aturan (*rule-based matching*), dan model deteksi anomali (*Isolation Forest*) pada layanan backend.
- **Prasyarat:** Masuk sebagai **Admin** dan layanan backend deteksi anomali (`ai_backend` FastAPI) aktif serta dapat dijangkau melalui jaringan oleh perangkat/emulator.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Deteksi Anomali**.
2. Periksa kartu ringkasan **Total Transaksi** dan **Anomali Terdeteksi** serta informasi jumlah transaksi **Perlu ditinjau** dan **Analisis gagal**.
3. Periksa bagian **Daftar Transaksi yang Perlu Diperiksa** (*Daftar ini berdasarkan hasil pemeriksaan AI.*) atau jalankan analisis pada transaksi yang ingin diperiksa, lalu tinjau faktor penyebab jika transaksi berstatus perlu ditinjau atau terindikasi anomali.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Deteksi Anomali**, kartu **Total Transaksi** dan **Anomali Terdeteksi**, ringkasan *Perlu ditinjau* & *Analisis gagal*, daftar transaksi hasil pemeriksaan AI, atau status **`Tidak ada transaksi yang perlu diperiksa`** (*Tidak ditemukan transaksi yang perlu diperiksa.*) apabila belum ada transaksi yang perlu diperiksa.

##### Bila Gagal

- Jika status menampilkan **Analisis gagal** atau tidak terhubung ke server, pastikan layanan backend FastAPI (`uvicorn`) sedang berjalan dan alamat jaringan server dapat diakses oleh perangkat/emulator.

---

#### 4.3.7 Profil & Keluar Akun (Admin)

- **Tujuan fitur:** Menampilkan dan memperbarui informasi akun Admin, melihat informasi versi aplikasi, dan keluar dari sesi aplikasi dengan aman.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Pada layar **Profile**, periksa avatar, label akun, bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), dan menu **Tentang Aplikasi** (ketuk untuk membuka rincian versi aplikasi `1.0.0`).
3. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk mengakhiri sesi dan kembali ke layar **Masuk (Login)** (atau **Batal** untuk tetap masuk).

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar, label akun, bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), menu **Tentang Aplikasi**, tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.

##### Bila Gagal

- Jika belum kembali ke layar masuk setelah mengetuk **Logout**, pastikan Anda menekan tombol **Keluar** pada dialog **Konfirmasi Keluar**.

---

## 5. Troubleshooting

| Gejala | Penyebab yang paling mungkin | Perbaikan |
| :--- | :--- | :--- |
| Masuk (Login) dengan **NIM** dan **Kata Sandi** gagal | Penulisan **NIM** atau **Kata Sandi** keliru, atau akun belum terdaftar pada aplikasi | Periksa kembali **NIM** dan **Kata Sandi** menggunakan ikon mata di sebelah kanan kolom sandi, lalu ketuk **Masuk** kembali |
| Tombol **Masuk dengan Google** (User/Anggota) gagal atau kembali ke layar Masuk | Perangkat tidak tersambung ke internet atau akun Google belum aktif di layanan Google Play perangkat | Aktifkan koneksi internet dan pastikan akun Google sudah masuk pada pengaturan akun perangkat Android sebelum mencoba kembali |
| Penyimpanan transaksi pada **Catat Pemasukan** atau **Catat Pengeluaran** (Admin) ditolak | Kolom wajib masih kosong, nominal bernilai `0`, atau berkas lampiran **Bukti** (`Upload file`) belum diunggah | Isi seluruh kolom wajib, masukkan nominal lebih dari `0`, dan unggah berkas **Bukti** sebelum mengetuk **Simpan** |
| Pemilih galeri menampilkan *No photos or videos* saat mengunggah foto profil atau **Bukti** (`Upload file`) | Penyimpanan media perangkat belum memiliki berkas gambar atau izin akses media belum diaktifkan | Simpan berkas gambar bukti transaksi ke penyimpanan perangkat terlebih dahulu, berikan izin akses media saat diminta, atau pilih opsi **Kamera** |
| Daftar pada **Riwayat Transaksi** (User) atau **Kelola Transaksi** (Admin) tampak kosong (`Belum ada riwayat transaksi.`) | Filter jenis transaksi (**Pemasukan** atau **Pengeluaran**) sedang aktif dan belum ada data pada kategori tersebut, atau transaksi belum dicatat | Ketuk tombol filter **Semua** di bagian atas layar untuk menampilkan seluruh transaksi, atau tarik layar **Dashboard** ke bawah (*pull-to-refresh*) untuk memuat ulang data |
| **Laporan Keuangan** menampilkan nominal `Rp 0` pada seluruh kartu ringkasan | Belum ada transaksi pemasukan maupun pengeluaran yang tercatat pada **Periode** bulan dan tahun yang sedang dipilih | Ketuk kolom **Periode** dengan ikon kalender, lalu pilih bulan dan tahun yang memiliki catatan transaksi |
| Tombol **Unduh PDF** pada **Laporan Keuangan** (User) gagal mengunduh atau membagikan berkas | Izin penyimpanan perangkat belum diberikan atau proses pembuatan berkas PDF terganggu | Aktifkan izin penyimpanan untuk aplikasi **KasOrmawa** pada pengaturan perangkat, lalu ketuk kembali tombol **Unduh PDF** |
| **Deteksi Anomali** (Admin) menampilkan **`Analisis AI Gagal`** atau **`Analisis gagal`** | Layanan backend analisis AI (FastAPI) sedang tidak aktif atau perangkat tidak terhubung ke jaringan server backend | Pastikan layanan server backend aktif dan perangkat terhubung ke jaringan server yang sama *(konfigurasi IP LAN pada HP fisik belum teruji pada build ini)*, lalu ulangi proses analisis pada transaksi terkait |
| Aplikasi belum kembali ke layar Masuk setelah mengetuk tombol **Logout** | Dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) belum dikonfirmasi | Ketuk tombol **Keluar** pada modal **Konfirmasi Keluar** untuk menyelesaikan proses keluar akun |

---

## 6. FAQ

1. **Apakah aplikasi KasOrmawa membutuhkan koneksi internet?**  
   Penyimpanan transaksi pemasukan/pengeluaran, pengelolaan transaksi, rekapitulasi laporan keuangan, ekspor PDF, serta pengaturan tema tersimpan secara lokal di perangkat (SQLite) sehingga dapat berjalan secara luring (*offline*). Koneksi internet dibutuhkan saat menggunakan **Masuk dengan Google** (Firebase Authentication) dan fitur **Deteksi Anomali** (server backend FastAPI).

2. **Apakah bukti transaksi wajib dilampirkan saat mencatat pemasukan dan pengeluaran?**  
   Ya. Sistem mewajibkan lampiran **Bukti** transaksi (foto kamera atau gambar dari galeri) serta nominal lebih besar dari `0` agar setiap transaksi memiliki dokumentasi yang dapat diperiksa pada fitur **Deteksi Anomali**.

3. **Bagaimana cara melihat rekap keuangan per bulan dan tahun serta mengunduh laporan PDF?**  
   Buka menu **Laporan Keuangan**, ketuk kolom **Periode** untuk memilih bulan dan tahun, lalu periksa ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** (khusus pada tampilan **User / Anggota** tersedia tombol **Unduh PDF** di bagian atas halaman untuk mengunduh laporan).

4. **Bagaimana cara mengubah mode tampilan terang dan gelap?**  
   Buka menu **Profil** pada tampilan **User (Anggota)**, lalu geser sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*) pada layar **Profile** untuk mengganti tema tampilan.

---

## 7. Changelog

| Versi | Tanggal | Perubahan |
| :--- | :--- | :--- |
| `1.0.0` | 17 Desember 2026 | Rilis final **KasOrmawa** versi `1.0.0` (EAS Build `86cd4e68-f919-489a-a7ac-cfcc15129d13`) dengan panduan lengkap peran **User/Anggota** (4 fitur) dan **Admin/Bendahara** (7 fitur): masuk akun NIM & Google, dashboard kas, riwayat & kelola transaksi, laporan keuangan per periode dengan ekspor PDF untuk anggota, pencatatan pemasukan dan pengeluaran wajib bukti, deteksi anomali AI, serta pengaturan profil, mode gelap/terang, dan keluar akun. |