# User Guide — KasOrmawa

- **Versi:** 1.0.0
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
   - [4.1 Masuk (Login)](#41-masuk-login)
   - [4.2 Dashboard (Admin & User)](#42-dashboard-admin--user)
   - [4.3 Pemasukan (Admin)](#43-pemasukan-admin)
   - [4.4 Pengeluaran (Admin)](#44-pengeluaran-admin)
   - [4.5 Kelola Transaksi (Admin) & Riwayat Transaksi (User)](#45-kelola-transaksi-admin--riwayat-transaksi-user)
   - [4.6 Laporan Keuangan (Admin & User)](#46-laporan-keuangan-admin--user)
   - [4.7 Deteksi Anomali — Fitur AI (Admin)](#47-deteksi-anomali--fitur-ai-admin)
   - [4.8 Profil & Keluar Akun (Admin & User)](#48-profil--keluar-akun-admin--user)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)

---

## 1. Pengantar

**KasOrmawa** adalah aplikasi pencatatan dan pemantauan kas organisasi mahasiswa yang membantu pengurus dan anggota mencatat pemasukan serta pengeluaran dengan lampiran bukti transaksi, meninjau riwayat transaksi, melihat rekapitulasi keuangan berdasarkan periode bulan dan tahun (termasuk mengunduh laporan PDF), memeriksa kewajaran transaksi melalui fitur deteksi anomali, serta mengatur profil dan mode tampilan aplikasi.

Pengguna panduan ini: Pengurus/Bendahara Organisasi (Admin) dan Anggota Organisasi (User/Anggota).

---

## 2. Cara Instalasi

- **Berkas APK:** `application-1594fb24-36f8-4a7b-a439-6b274549e73f.apk`
- **Tautan Build EAS:** https://expo.dev/accounts/adell_zamalyaa/projects/Kelompok1/builds/1594fb24-36f8-4a7b-a439-6b274549e73f
- **Build ID:** `1594fb24-36f8-4a7b-a439-6b274549e73f`
- **Tanggal Build:** 16 Desember 2026
- **Versi:** `1.0.0`
- **Perangkat yang Diuji:** BlueStacks Desktop `16.0.3.1018 Android 16 (Beta)`

### Langkah Instalasi

1. Unduh berkas `application-1594fb24-36f8-4a7b-a439-6b274549e73f.apk` dari tautan build EAS atau folder distribusi yang tersedia.
2. Pasang berkas `.apk` pada perangkat Android atau emulator **BlueStacks** (melalui *Media Manager* atau pemasangan paket aplikasi).
3. Ketuk ikon aplikasi **KasOrmawa** untuk membuka aplikasi.
4. Pastikan koneksi internet aktif saat menggunakan fitur yang memerlukan akses jaringan (seperti masuk dengan Google dan analisis deteksi anomali).

---

## 3. Akun & Peran

Aplikasi **KasOrmawa** membagi akses dan tampilan antarmuka pengguna ke dalam dua peran:

- **Admin:** Mengelola pencatatan pemasukan dan pengeluaran kas organisasi, mengelola transaksi, melihat laporan keuangan per periode bulan dan tahun, serta memeriksa kewajaran transaksi pada fitur deteksi anomali.
- **User (Anggota):** Melihat ringkasan kas dan transaksi terbaru pada dashboard, meninjau riwayat transaksi dengan filter jenis transaksi (**Semua**, **Pemasukan**, **Pengeluaran**), melihat laporan keuangan per periode beserta tombol **Unduh PDF**, serta mengelola informasi akun, mode tampilan (**Mode Gelap** / **Mode Terang**), dan keluar dari aplikasi.

### Masuk (Login)

1. Buka aplikasi **KasOrmawa** hingga tampil layar masuk dengan ikon dompet dan judul **KasOrmawa**.
2. Ketuk kolom **NIM** (`Masukkan NIM`) lalu isi NIM akun.
3. Ketuk kolom **Kata Sandi** (`Masukkan Kata Sandi`) lalu isi kata sandi (ketuk ikon mata di sebelah kanan kolom untuk menampilkan atau menyembunyikan karakter sandi).
4. Ketuk tombol **Masuk**, atau ketuk tombol **Masuk dengan Google** untuk masuk menggunakan akun Google.

---

## 4. Panduan per Fitur

### 4.1 Masuk (Login)

- **Tujuan fitur:** Masuk ke akun **KasOrmawa** menggunakan NIM dan kata sandi atau akun Google.
- **Prasyarat:** Akun sudah terdaftar/aktif dan koneksi jaringan tersedia bila menggunakan masuk dengan Google.

#### Langkah Penggunaan

1. Buka aplikasi **KasOrmawa** hingga tampil layar masuk dengan ikon dompet dan judul **KasOrmawa**.
2. Ketuk kolom **NIM** (`Masukkan NIM`) lalu ketik NIM akun.
3. Ketuk kolom **Kata Sandi** (`Masukkan Kata Sandi`) lalu ketik kata sandi (ketuk ikon mata di sisi kanan kolom bila ingin menampilkan atau menyembunyikan karakter sandi).
4. Ketuk tombol **Masuk**, atau ketuk tombol **Masuk dengan Google** untuk masuk memakai akun Google.

#### Apa yang Terlihat di Layar

- Ikon dompet, judul **KasOrmawa**, kolom **NIM** (`Masukkan NIM`), kolom **Kata Sandi** (`Masukkan Kata Sandi`) dengan tombol mata untuk menampilkan/menyembunyikan sandi, tombol **Masuk**, pemisah `atau`, dan tombol **Masuk dengan Google**.

#### Bila Gagal

- Periksa kembali penulisan **NIM** dan **Kata Sandi**, pastikan akun sudah terdaftar, dan periksa koneksi internet sebelum mencoba masuk kembali.

---

### 4.2 Dashboard (Admin & User)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi serta daftar transaksi terbaru sesuai peran pengguna yang masuk.
- **Prasyarat:** Sudah masuk ke aplikasi sebagai **Admin** atau **User (Anggota)**.

#### Langkah Penggunaan

1. Buka menu samping (`☰`) lalu ketuk **Dashboard** (atau langsung setelah berhasil masuk).
2. Periksa ringkasan saldo kas, total pemasukan, dan total pengeluaran yang tampil pada layar.
3. Gulir ke bawah untuk melihat daftar transaksi terbaru, lalu ketuk salah satu transaksi untuk melihat detailnya atau ketuk **Lihat Semua** untuk membuka daftar seluruh transaksi.
4. Tarik layar ke bawah untuk memuat ulang data dashboard.

#### Apa yang Terlihat di Layar

- **Admin & User:** Header **KasOrmawa**, tombol menu `☰`, kartu ringkasan saldo/pemasukan/pengeluaran, dan daftar transaksi terbaru (atau kondisi kosong apabila belum ada transaksi).

#### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah untuk memuat ulang atau periksa koneksi jaringan dan data transaksi yang tersimpan.

---

### 4.3 Pemasukan (Admin)

- **Tujuan fitur:** Mencatat transaksi pemasukan kas organisasi beserta bukti transaksi yang wajib dilampirkan.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti transaksi siap diunggah.

#### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Pemasukan**.
2. Ketuk kolom **Sumber Pemasukan** (`Masukkan sumber dana`) lalu isi sumber pemasukan.
3. Ketuk kolom **Nominal** (`Masukkan nominal pemasukan`) lalu isi nominal lebih dari `0`.
4. Ketuk kolom **Tanggal Pemasukan Dana** (`Pilih tanggal`) lalu pilih tanggal pada pemilih tanggal.
5. Ketuk kolom **Keterangan** (`Masukkan keterangan`) lalu isi keterangan transaksi.
6. Ketuk **Upload file** pada bagian **Bukti**, lalu pilih sumber berkas bukti (**Kamera** atau **Galeri**).
7. Ketuk **Simpan** untuk menyimpan transaksi, atau ketuk **Batal** untuk membatalkan pengisian.

#### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pemasukan**, kolom **Sumber Pemasukan** (`Masukkan sumber dana`), **Nominal** (`Masukkan nominal pemasukan`), **Tanggal Pemasukan Dana** (`Pilih tanggal`), **Keterangan** (`Masukkan keterangan`), **Bukti** (`Upload file`), serta tombol **Batal** dan **Simpan**.

#### Bila Gagal

- Jika penyimpanan ditolak, pastikan **Sumber Pemasukan** terisi, **Nominal** lebih dari `0`, dan **Bukti** sudah dilampirkan; jika galeri kosong di emulator, impor gambar ke perangkat atau pilih **Kamera**.

---

### 4.4 Pengeluaran (Admin)

- **Tujuan fitur:** Mencatat transaksi pengeluaran kas organisasi dengan validasi nominal lebih dari `0` dan bukti wajib.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti pengeluaran siap diunggah.

#### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Pengeluaran**.
2. Ketuk kolom **Jenis Pengeluaran** (`Masukkan jenis pengeluaran`) lalu isi jenis pengeluaran.
3. Ketuk kolom **Nominal** (`Masukkan nominal pengeluaran`) lalu isi nominal lebih dari `0`.
4. Ketuk kolom **Tanggal Pengeluaran Dana** (`Pilih tanggal`) lalu pilih tanggal pada pemilih tanggal.
5. Ketuk kolom **Keterangan** (`Masukkan keterangan`) lalu isi keterangan pengeluaran.
6. Ketuk **Upload file** pada bagian **Bukti**, lalu pilih **Kamera** atau **Galeri**.
7. Ketuk **Simpan** untuk menyimpan pengeluaran, atau ketuk **Batal** untuk membatalkan pengisian.

#### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pengeluaran**, kolom **Jenis Pengeluaran** (`Masukkan jenis pengeluaran`), **Nominal** (`Masukkan nominal pengeluaran`), **Tanggal Pengeluaran Dana** (`Pilih tanggal`), **Keterangan** (`Masukkan keterangan`), **Bukti** (`Upload file`), serta tombol **Batal** dan **Simpan**.

#### Bila Gagal

- Jika muncul pesan peringatan validasi, pastikan nominal lebih dari `0` dan berkas **Bukti** sudah diunggah sebelum mengetuk **Simpan**.

---

### 4.5 Kelola Transaksi (Admin) & Riwayat Transaksi (User)

- **Tujuan fitur:** Menampilkan daftar transaksi kas organisasi, menyaring berdasarkan jenis transaksi, melihat detail beserta bukti, serta mengelola data transaksi pada peran Admin.
- **Prasyarat:** Sudah masuk ke aplikasi (**Admin** atau **User / Anggota**).

#### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Kelola Transaksi** (pada **Admin**) atau **Riwayat Transaksi** (pada **User**).
2. Ketuk tombol filter di bagian atas (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Ketuk salah satu transaksi pada daftar untuk melihat rincian transaksi beserta bukti lampirannya (atau gunakan kontrol pengelolaan transaksi bila tersedia pada peran **Admin**).

#### Apa yang Terlihat di Layar

- **User (Riwayat Transaksi):** Header **KasOrmawa**, tombol menu `☰`, judul **Riwayat Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, serta daftar transaksi atau pesan **`Belum ada riwayat transaksi.`** apabila belum ada transaksi pada filter yang dipilih.
- **Admin (Kelola Transaksi):** Header **KasOrmawa**, tombol menu `☰`, judul **Kelola Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, serta daftar transaksi dengan opsi pengelolaan sesuai hak akses Admin.

#### Bila Gagal

- Jika tampil **`Belum ada riwayat transaksi.`**, coba pilih filter **Semua** dan pastikan transaksi sudah tercatat pada aplikasi.

---

### 4.6 Laporan Keuangan (Admin & User)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, dan saldo akhir per periode bulan dan tahun serta mendukung pengunduhan laporan PDF.
- **Prasyarat:** Sudah masuk ke aplikasi (**Admin** atau **User / Anggota**).

#### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk tombol **Unduh PDF** bila ingin mengunduh/menyiapkan berkas laporan PDF periode terpilih.
3. Ketuk kolom **Periode** (`Desember 2026`) dengan ikon kalender untuk memilih bulan dan tahun yang ingin diperiksa.
4. Periksa kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir** beserta rincian transaksi pada periode tersebut.

#### Apa yang Terlihat di Layar

- **Admin & User:** Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, tombol **Unduh PDF**, kolom **Periode** (`Desember 2026`) dengan ikon kalender, serta tiga kartu ringkasan: **Total Pemasukan** (`Rp 0`), **Total Pengeluaran** (`Rp 0`), dan **Saldo Akhir** (`Rp 0`).

#### Bila Gagal

- Jika seluruh nilai menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi; jika **Unduh PDF** gagal, periksa izin penyimpanan perangkat lalu coba kembali.

---

### 4.7 Deteksi Anomali — Fitur AI (Admin)

- **Tujuan fitur:** Memeriksa kewajaran transaksi pemasukan dan pengeluaran berdasarkan analisis bukti, riwayat transaksi, dan model deteksi anomali pada layanan backend.
- **Prasyarat:** Masuk sebagai **Admin** dan layanan backend deteksi anomali aktif serta terjangkau dari perangkat/emulator.

#### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Deteksi Anomali**.
2. Periksa kartu ringkasan **Total Transaksi** (`0`) dan **Anomali Terdeteksi** (`0`) serta informasi jumlah transaksi perlu ditinjau dan analisis gagal (`Perlu ditinjau: 0 · Analisis gagal: 0`).
3. Periksa bagian **Daftar Transaksi yang Perlu Diperiksa** (*Daftar ini berdasarkan hasil pemeriksaan AI.*) untuk melihat transaksi yang perlu diperiksa, atau jalankan analisis pada transaksi yang ingin diperiksa.

#### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Deteksi Anomali**, kartu **Total Transaksi** dan **Anomali Terdeteksi**, ringkasan *Perlu ditinjau* & *Analisis gagal*, bagian **Daftar Transaksi yang Perlu Diperiksa**, serta status **`Tidak ada transaksi yang perlu diperiksa`** (*Tidak ditemukan transaksi yang perlu diperiksa.*) apabila belum ada transaksi yang perlu diperiksa.

#### Bila Gagal

- Jika analisis gagal atau tidak terhubung ke server, pastikan layanan backend berjalan dan alamat jaringan server dapat diakses oleh perangkat/emulator.

---

### 4.8 Profil & Keluar Akun (Admin & User)

- **Tujuan fitur:** Menampilkan informasi akun, informasi aplikasi, pengaturan mode tampilan, dan keluar dari aplikasi.
- **Prasyarat:** Sudah masuk ke aplikasi (**Admin** atau **User / Anggota**).

#### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Pada layar **Profile**, periksa avatar, nama/label pengguna (misalnya **Rifa** atau **Anggota**), bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), dan menu **Tentang Aplikasi** (ketuk untuk membuka rincian aplikasi versi `1.0.0`).
3. Pada tampilan **User / Anggota**, geser sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*) untuk mengganti tema tampilan terang/gelap.
4. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk keluar dari aplikasi (atau **Batal** untuk tetap masuk).

#### Apa yang Terlihat di Layar

- **User (Anggota):** Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar, label peran/nama (seperti **Anggota** atau **Rifa**), bagian **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), menu **Tentang Aplikasi**, sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*), tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.
- **Admin:** Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar, label akun, bagian **Informasi Akun**, menu **Tentang Aplikasi**, tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.

#### Bila Gagal

- Jika belum kembali ke layar masuk setelah mengetuk **Logout**, pastikan Anda menekan tombol **Keluar** pada dialog **Konfirmasi Keluar**.

---

## 5. Troubleshooting

| Gejala | Penyebab yang paling mungkin | Perbaikan |
| :--- | :--- | :--- |
| Login gagal | Salah penulisan **NIM** atau **Kata Sandi**, akun belum aktif, atau koneksi jaringan terganggu | Periksa kembali **NIM**, **Kata Sandi**, dan koneksi internet, lalu coba masuk kembali |
| Penyimpanan pemasukan atau pengeluaran gagal | Nominal tidak lebih dari `0`, kolom wajib kosong, atau **Bukti** belum dilampirkan | Isi kolom wajib, masukkan nominal lebih dari `0`, dan unggah berkas **Bukti** sebelum mengetuk **Simpan** |
| Galeri kosong saat memilih **Bukti** | Belum ada file gambar di penyimpanan perangkat/emulator | Impor gambar ke penyimpanan perangkat/emulator atau pilih opsi **Kamera** |
| **Riwayat Transaksi** menampilkan `Belum ada riwayat transaksi.` | Belum ada transaksi pada filter yang dipilih atau transaksi belum tercatat | Pilih filter **Semua** dan pastikan transaksi sudah tersimpan |
| **Laporan Keuangan** menampilkan `Rp 0` | Tidak ada transaksi pada **Periode** bulan dan tahun yang dipilih | Ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi |
| **Unduh PDF** gagal | Izin penyimpanan perangkat belum diberikan atau proses unduh terganggu | Periksa izin penyimpanan perangkat lalu ketuk **Unduh PDF** kembali |
| **Deteksi Anomali** gagal terhubung ke layanan analisis | Layanan backend belum aktif atau alamat jaringan tidak terjangkau dari perangkat/emulator | Pastikan layanan backend berjalan dan alamat URL/jaringan dapat dijangkau oleh perangkat/emulator |
| Tidak keluar ke layar masuk setelah mengetuk **Logout** | Dialog **Konfirmasi Keluar** belum dikonfirmasi | Ketuk tombol **Keluar** pada modal **Konfirmasi Keluar** |

---

## 6. FAQ

1. **Apakah aplikasi KasOrmawa membutuhkan koneksi internet?**  
   Fitur yang membutuhkan autentikasi akun, akses/sinkronisasi data daring, atau analisis backend memerlukan koneksi internet, sedangkan pengelolaan data lokal berjalan pada aplikasi sesuai konfigurasi yang digunakan.

2. **Apakah bukti transaksi wajib saat mencatat pemasukan dan pengeluaran?**  
   Ya, bukti transaksi wajib dilampirkan dan nominal harus lebih besar dari `0`.

3. **Bagaimana cara melihat rekap keuangan per bulan dan tahun?**  
   Buka **Laporan Keuangan**, pilih bulan dan tahun pada kolom **Periode**, lalu periksa ringkasan pemasukan, pengeluaran, dan saldo akhir (serta gunakan **Unduh PDF** bila diperlukan).

4. **Bagaimana cara mengubah mode tampilan terang dan gelap?**  
   Buka menu **Profil** pada tampilan **User (Anggota)**, lalu geser sakelar mode tampilan (**Mode Gelap** / **Mode Terang** — *Ubah tampilan aplikasi*) pada layar **Profile** untuk mengganti tema tampilan.

---

## 7. Changelog

| Versi | Tanggal | Perubahan |
| :--- | :--- | :--- |
| `1.0.0` | 16 Desember 2026 | Rilis awal **KasOrmawa** versi `1.0.0` dengan fitur masuk akun (Admin & User), dashboard, pencatatan pemasukan dan pengeluaran wajib bukti, kelola & riwayat transaksi, laporan keuangan per periode dengan unduh PDF, deteksi anomali, serta profil dan keluar akun. |