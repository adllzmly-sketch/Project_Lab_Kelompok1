# User Guide — KasOrmawa

- **Versi:** `1.0.0`
- **Tanggal:** 18 Desember 2026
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
   - [4.1 Panduan Peran User (Anggota)](#41-panduan-peran-user-anggota)
     - [4.1.1 Masuk (Login) sebagai User](#411-masuk-login-sebagai-user)
     - [4.1.2 Dashboard (User)](#412-dashboard-user)
     - [4.1.3 Riwayat Transaksi (User)](#413-riwayat-transaksi-user)
     - [4.1.4 Laporan Keuangan & Unduh PDF (User)](#414-laporan-keuangan--unduh-pdf-user)
     - [4.1.5 Profil, Mode Tampilan & Keluar Akun (User)](#415-profil-mode-tampilan--keluar-akun-user)
   - [4.2 Panduan Peran Admin (Bendahara)](#42-panduan-peran-admin-bendahara)
     - [4.2.1 Masuk (Login) sebagai Admin](#421-masuk-login-sebagai-admin)
     - [4.2.2 Dashboard (Admin)](#422-dashboard-admin)
     - [4.2.3 Pemasukan (Admin)](#423-pemasukan-admin)
     - [4.2.4 Pengeluaran (Admin)](#424-pengeluaran-admin)
     - [4.2.5 Kelola Transaksi (Admin)](#425-kelola-transaksi-admin)
     - [4.2.6 Laporan Keuangan (Admin)](#426-laporan-keuangan-admin)
     - [4.2.7 Deteksi Anomali — Fitur AI (Admin)](#427-deteksi-anomali--fitur-ai-admin)
     - [4.2.8 Profil, Mode Tampilan & Keluar Akun (Admin)](#428-profil-mode-tampilan--keluar-akun-admin)
5. [Troubleshooting](#5-troubleshooting)
6. [FAQ](#6-faq)
7. [Changelog](#7-changelog)

---

## 1. Pengantar

**KasOrmawa** adalah aplikasi mobile pencatatan dan pemantauan kas organisasi mahasiswa yang membantu anggota dan pengurus memantau posisi saldo kas, meninjau riwayat transaksi pemasukan serta pengeluaran beserta lampiran bukti wajib, melihat rekapitulasi laporan keuangan berdasarkan periode bulan dan tahun (termasuk mengunduh laporan PDF untuk anggota dan ekspor/kelola riwayat transaksi bulanan untuk admin), memeriksa kewajaran transaksi melalui fitur deteksi anomali berbasis AI, serta mengatur profil dan mode tampilan terang/gelap aplikasi.

**Pengguna panduan ini:** Anggota Organisasi (**User/Anggota**) dan Pengurus/Bendahara Organisasi (**Admin**).

---

## 2. Cara Instalasi

- **Berkas APK:** `application-45e2b542-0c01-4fbb-a83d-76580aa2610b.apk`
- **Tautan Build EAS:** https://expo.dev/accounts/adell_zamalyaa/projects/Kelompok1/builds/45e2b542-0c01-4fbb-a83d-76580aa2610b
- **Build ID:** `45e2b542-0c01-4fbb-a83d-76580aa2610b`
- **Tanggal Build:** 18 Desember 2026
- **Catatan Build:** Perbaikan deteksi anomali dan menambahkan Supabase
- **Versi:** `1.0.0`
- **Perangkat yang Diuji:** HP Android & BlueStacks Desktop `16.0.3.1018 Android 16 (Beta)`

### Langkah Instalasi

1. Buka tautan **EAS Build** di atas melalui browser perangkat Android atau komputer, lalu unduh berkas `application-45e2b542-0c01-4fbb-a83d-76580aa2610b.apk`.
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
   - Berwenang memantau ringkasan kas dan grafik pada **Dashboard**, meninjau daftar transaksi dengan filter jenis transaksi dan detail bukti pada **Riwayat Transaksi**, melihat rekapitulasi keuangan bulanan/tahunan beserta tombol **Unduh PDF** pada **Laporan Keuangan**, serta mengelola foto profil/informasi akun, tema tampilan (**Mode Gelap** / **Mode Terang**), dan keluar akun pada **Profil**.

2. **Admin (Bendahara/Pengurus — 7 Menu):**
   - Masuk menggunakan **NIM** dan **Kata Sandi** yang terdaftar.
   - Memiliki **7 menu utama** pada navigasi samping: **Dashboard**, **Pemasukan**, **Pengeluaran**, **Kelola Transaksi**, **Laporan Keuangan**, **Deteksi Anomali**, dan **Profil**.
   - Berwenang memantau ringkasan kas dan notifikasi **Anomali Terdeteksi** pada **Dashboard**, mencatat **Pemasukan** wajib bukti, mencatat **Pengeluaran** wajib bukti, mengelola dan menghapus data transaksi pada **Kelola Transaksi**, memantau/menghapus/mengekspor rekapitulasi pada **Laporan Keuangan**, memeriksa kewajaran transaksi serta mengubah status secara manual pada **Deteksi Anomali**, dan mengelola informasi profil, tema **Mode Gelap**, serta keluar akun pada **Profil**.

---

## 4. Panduan per Fitur

### 4.1 Panduan Peran User (Anggota)

#### 4.1.1 Masuk (Login) sebagai User

- **Tujuan fitur:** Memverifikasi identitas anggota dan mengarahkan sesi ke layar **Dashboard** User.
- **Prasyarat:** Aplikasi **KasOrmawa** sudah terpasang, akun anggota telah terdaftar (atau akun Google aktif di perangkat untuk login Google), dan koneksi internet aktif apabila menggunakan opsi **Masuk dengan Google**.

##### Langkah Penggunaan

1. Buka aplikasi **KasOrmawa** hingga tampil layar masuk dengan ikon dompet dan judul **KasOrmawa**.
2. *(Metode 1 — NIM & Kata Sandi)* Ketuk kolom **NIM**, lalu ketik NIM akun anggota Anda.
3. Ketuk kolom **Kata Sandi**, lalu ketik kata sandi akun Anda (ketuk ikon mata di sisi kanan kolom apabila ingin menampilkan atau menyembunyikan karakter sandi).
4. Ketuk tombol **Masuk** untuk memproses autentikasi.
5. *(Metode 2 — Akun Google)* Sebagai alternatif, ketuk tombol **Masuk dengan Google**, lalu pilih akun Google yang aktif di perangkat.
6. Tunggu hingga proses verifikasi selesai dan layar berpindah ke **Dashboard** User.

##### Apa yang Terlihat di Layar

- Ikon dompet, judul **KasOrmawa**, kolom **NIM**, kolom **Kata Sandi** dengan ikon mata, tombol utama **Masuk**, pemisah `atau`, serta tombol **Masuk dengan Google**.
- Tangkapan layar: `docs/screenshot/01-Login-User.png`.

##### Bila Gagal

- **Login NIM gagal:** Periksa kembali ketepatan penulisan **NIM** dan **Kata Sandi** menggunakan ikon mata, lalu ketuk **Masuk** kembali.
- **Masuk dengan Google gagal atau kembali ke layar login:** Pastikan koneksi internet aktif dan akun Google sudah tertaut pada pengaturan akun Android/BlueStacks sebelum mencoba kembali.

---

#### 4.1.2 Dashboard (User)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi (saldo kas keseluruhan, total pemasukan, total pengeluaran, dan grafik) untuk transparansi keuangan bagi anggota.
- **Prasyarat:** Sudah masuk ke aplikasi sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Setelah masuk sebagai **User (Anggota)**, layar **Dashboard** tampil secara otomatis (atau ketuk ikon menu `☰` di pojok kiri atas lalu pilih **Dashboard**).
2. Periksa sapaan **Halo, Anggota** (*Anggota*) serta kartu **Saldo Kas** (*Saldo keseluruhan organisasi*, dilengkapi ikon mata untuk menyembunyikan/menampilkan nominal).
3. Periksa kartu **Pemasukan** dan **Pengeluaran** serta **Grafik Pemasukan & Pengeluaran** (*Periode Februari - Desember 2026*).
4. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data dashboard.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, sapaan **Halo, Anggota** (*Anggota*), kartu **Saldo Kas** dengan ikon mata, kartu **Pemasukan**, kartu **Pengeluaran**, dan **Grafik Pemasukan & Pengeluaran** dengan legenda *Pemasukan* dan *Pengeluaran*.
- Tangkapan layar: `docs/screenshot/02-Dashboard-User.png`.

##### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data.

---

#### 4.1.3 Riwayat Transaksi (User)

- **Tujuan fitur:** Menampilkan riwayat transaksi pemasukan dan pengeluaran organisasi (hanya baca) beserta filter jenis transaksi dan rincian bukti lampiran.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Riwayat Transaksi**.
2. Ketuk tombol filter di bagian atas layar (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Ketuk salah satu transaksi pada daftar (misalnya **Iuran Anggota** tanggal `01 Oktober 2026`) untuk membuka halaman **Detail Transaksi**.
4. Periksa label jenis transaksi, nama transaksi, nominal, tanggal, keterangan, serta bagian **Bukti Transaksi**, lalu ketuk tombol **← Kembali** untuk kembali ke daftar.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Riwayat Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, serta daftar transaksi yang dikelompokkan berdasarkan tanggal (atau pesan **`Belum ada riwayat transaksi.`** bila kosong).
- Pada layar **Detail Transaksi**: badge hijau **Pemasukan** (atau merah untuk **Pengeluaran**), nama transaksi, nominal, tanggal, keterangan, seksi **Bukti Transaksi**, dan tombol **← Kembali**.
- Tangkapan layar: `docs/screenshot/03-Riwayat-Transaksi-User.png` dan `docs/screenshot/04-Detail-Transaksi-User.png`.

##### Bila Gagal

- Jika tampil **`Belum ada riwayat transaksi.`**, ketuk filter **Semua** dan pastikan transaksi sudah dicatat pada aplikasi.

---

#### 4.1.4 Laporan Keuangan & Unduh PDF (User)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, dan saldo akhir per periode bulan dan tahun serta mengunduh laporan keuangan dalam format PDF.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk kolom **Periode** (misalnya `Desember 2026`) yang dilengkapi ikon kalender untuk membuka pemilih bulan dan tahun, lalu pilih periode yang ingin diperiksa.
3. Periksa kartu ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir**.
4. Ketuk tombol **Unduh PDF** di pojok kanan atas untuk membuat dan mengunduh/membagikan berkas laporan PDF periode terpilih.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, tombol **Unduh PDF**, kolom **Periode** dengan ikon kalender, serta tiga kartu ringkasan (**Total Pemasukan**, **Total Pengeluaran**, dan **Saldo Akhir**).
- Tangkapan layar: `docs/screenshot/05-Laporan-Keuangan-User.png`.

##### Bila Gagal

- Jika seluruh kartu menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi; jika tidak ada printer fisik saat mengetuk **Unduh PDF**, pilih opsi **Simpan sebagai PDF** (*Save as PDF*) dan pastikan izin penyimpanan perangkat aktif.

---

#### 4.1.5 Profil, Mode Tampilan & Keluar Akun (User)

- **Tujuan fitur:** Memperbarui foto profil dan informasi akun anggota, mengubah tema tampilan terang/gelap, melihat informasi aplikasi, dan keluar dari sesi aplikasi.
- **Prasyarat:** Masuk sebagai **User (Anggota)**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Ketuk ikon **kamera** pada foto profil untuk memperbarui foto profil.
3. Ketuk bagian **Informasi Akun** untuk membuka/menutup kolom **Nama Lengkap** dan **Username**, lalu ketuk menu **Tentang Aplikasi** untuk melihat rincian versi aplikasi `1.0.0`.
4. Geser sakelar **Mode Gelap** (*Ubah tampilan aplikasi*) untuk mengganti tema tampilan terang atau gelap.
5. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk mengakhiri sesi dan kembali ke layar **Masuk (Login)** (atau **Batal** untuk tetap masuk).

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar dengan ikon kamera, label **Anggota**, accordion **Informasi Akun** (**Nama Lengkap**, **Username**), menu **Tentang Aplikasi**, sakelar **Mode Gelap** (*Ubah tampilan aplikasi*), tombol **Logout**, serta modal **Konfirmasi Keluar** dengan tombol **Batal** dan **Keluar**.
- Tangkapan layar: `docs/screenshot/06-Profil-dan-Keluar-User.png`.

##### Bila Gagal

- Jika belum kembali ke layar masuk setelah mengetuk **Logout**, pastikan Anda menekan tombol **Keluar** pada dialog **Konfirmasi Keluar**.

---

### 4.2 Panduan Peran Admin (Bendahara)

#### 4.2.1 Masuk (Login) sebagai Admin

- **Tujuan fitur:** Memverifikasi identitas bendahara/pengurus dan mengarahkan sesi ke layar **Dashboard** Admin.
- **Prasyarat:** Aplikasi **KasOrmawa** sudah terpasang dan akun Admin telah terdaftar.

##### Langkah Penggunaan

1. Pada layar masuk **KasOrmawa**, ketuk kolom **NIM** (`Masukkan NIM`), lalu ketik NIM akun Admin.
2. Ketuk kolom **Kata Sandi** (`Masukkan Kata Sandi`), lalu ketik kata sandi akun Admin (ketuk ikon mata bila ingin menampilkan atau menyembunyikan sandi).
3. Ketuk tombol **Masuk** hingga layar berpindah ke **Dashboard** Admin.

##### Apa yang Terlihat di Layar

- Ikon dompet, judul **KasOrmawa**, kolom **NIM**, kolom **Kata Sandi** dengan ikon mata, tombol utama **Masuk**, pemisah `atau`, dan tombol **Masuk dengan Google**.
- Tangkapan layar: `docs/screenshot/01-Login-Admin.png`.

##### Bila Gagal

- Jika login ditolak, periksa kembali ketepatan penulisan **NIM** dan **Kata Sandi** menggunakan ikon mata, lalu ketuk **Masuk** kembali.

---

#### 4.2.2 Dashboard (Admin)

- **Tujuan fitur:** Menampilkan ringkasan posisi kas organisasi, pintasan pencatatan pemasukan/pengeluaran, grafik, serta notifikasi anomali untuk pemantauan bendahara.
- **Prasyarat:** Masuk ke aplikasi sebagai **Admin**.

##### Langkah Penggunaan

1. Setelah masuk sebagai **Admin**, layar **Dashboard** tampil secara otomatis (atau ketuk menu samping `☰` di pojok kiri atas lalu pilih **Dashboard**).
2. Periksa sapaan **Halo, Rifa** (*Administrator*) serta kartu **Saldo Kas** (*Saldo keseluruhan organisasi*, dilengkapi ikon mata).
3. Periksa kartu **Pemasukan** (dengan tautan cepat **Catat Pemasukan →**) dan **Pengeluaran** (dengan tautan cepat **Catat Pengeluaran →**).
4. Periksa **Grafik Pemasukan & Pengeluaran** (*Periode Februari - Desember 2026*) dan ketuk kartu **Anomali Terdeteksi** (*Ketuk untuk meninjau*) di bagian bawah untuk langsung membuka halaman **Deteksi Anomali**.
5. Tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data dashboard.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, sapaan **Halo, Rifa** (*Administrator*), kartu **Saldo Kas** dengan ikon mata, kartu **Pemasukan** & **Pengeluaran** beserta pintasan cepat, **Grafik Pemasukan & Pengeluaran**, serta banner **Anomali Terdeteksi**.
- Tangkapan layar: `docs/screenshot/02-Dashboard-Admin.png`.

##### Bila Gagal

- Jika data belum tampil atau tampak belum terbarui, tarik layar ke bawah (*pull-to-refresh*) untuk memuat ulang data.

---

#### 4.2.3 Pemasukan (Admin)

- **Tujuan fitur:** Mencatat transaksi pemasukan kas organisasi dengan validasi nominal lebih dari `0` dan lampiran bukti transaksi wajib.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti pemasukan siap diunggah.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas lalu pilih **Pemasukan** (atau ketuk **Catat Pemasukan →** pada **Dashboard**).
2. Ketuk kolom **Sumber Pemasukan**, lalu isi sumber dana (misalnya `kas`).
3. Ketuk kolom **Nominal**, lalu isi nominal lebih dari `0` (misalnya `5.000`).
4. Ketuk kolom **Tanggal Pemasukan Dana**, lalu pilih tanggal transaksi pada pemilih kalender (misalnya `18 Desember 2026`).
5. Ketuk kolom **Keterangan**, lalu isi keterangan transaksi (misalnya `uang kas anggota HIMAFOR`).
6. Ketuk area **Upload file** pada bagian **Bukti**, lalu pilih sumber berkas bukti (**Kamera** atau **Galeri**). Setelah dipilih, pratinjau gambar beserta teks *Foto bukti siap disimpan* dan opsi *Hapus bukti* akan tampil.
7. Ketuk **Simpan** untuk menyimpan transaksi, atau ketuk **Batal** untuk membatalkan pengisian.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pemasukan**, kolom **Sumber Pemasukan**, **Nominal**, **Tanggal Pemasukan Dana**, **Keterangan**, kotak unggah **Bukti** (`Upload file`), pratinjau foto dengan teks *Foto bukti siap disimpan* dan tautan *Hapus bukti*, serta tombol **Batal** dan **Simpan**.
- Tangkapan layar: `docs/screenshot/03-Pemasukan-Admin.png`.

##### Bila Gagal

- Jika penyimpanan ditolak, pastikan **Sumber Pemasukan** terisi, **Nominal** lebih dari `0`, dan berkas **Bukti** sudah dilampirkan.

---

#### 4.2.4 Pengeluaran (Admin)

- **Tujuan fitur:** Mencatat transaksi pengeluaran kas organisasi dengan validasi nominal lebih dari `0` dan lampiran bukti nota/struk wajib.
- **Prasyarat:** Masuk sebagai **Admin** dan berkas bukti pengeluaran siap diunggah.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas lalu pilih **Pengeluaran** (atau ketuk **Catat Pengeluaran →** pada **Dashboard**).
2. Ketuk kolom **Jenis Pengeluaran**, lalu isi kebutuhan pengeluaran (misalnya `map kertas`).
3. Ketuk kolom **Nominal**, lalu isi nominal pengeluaran lebih dari `0` (misalnya `6.000`).
4. Ketuk kolom **Tanggal Pengeluaran Dana**, lalu pilih tanggal pengeluaran pada pemilih kalender (misalnya `18 Desember 2026`).
5. Ketuk kolom **Keterangan**, lalu isi rincian keterangan pengeluaran (misalnya `2 map kertas x 3.000 = Rp6.000`).
6. Ketuk area **Upload file** pada bagian **Bukti**, lalu pilih **Kamera** atau **Galeri** untuk melampirkan nota/struk pengeluaran (wajib).
7. Ketuk **Simpan** untuk menyimpan pengeluaran, atau ketuk **Batal** untuk mengosongkan kembali formulir.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Catat Pengeluaran**, kolom **Jenis Pengeluaran**, **Nominal**, **Tanggal Pengeluaran Dana**, **Keterangan**, kotak unggah **Bukti** (`Upload file`), pratinjau nota dengan teks *Foto bukti siap disimpan* dan tautan *Hapus bukti*, serta tombol **Batal** dan **Simpan**.
- Tangkapan layar: `docs/screenshot/04-Pengeluaran-Admin.png`.

##### Bila Gagal

- Jika muncul peringatan validasi saat mengetuk **Simpan**, pastikan nominal lebih dari `0` dan berkas **Bukti** sudah diunggah.

---

#### 4.2.5 Kelola Transaksi (Admin)

- **Tujuan fitur:** Menampilkan seluruh daftar transaksi kas organisasi, menyaring berdasarkan jenis transaksi, menavigasi halaman daftar, dan melihat rincian transaksi beserta status lampiran buktinya.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Kelola Transaksi** (layar berjudul **Daftar Transaksi**).
2. Ketuk tombol filter di bagian atas (**Semua**, **Pemasukan**, atau **Pengeluaran**) untuk menyaring daftar transaksi.
3. Apabila jumlah transaksi melebihi 8 item per halaman, gunakan tombol navigasi halaman (**Sebelumnya** / berikutnya di samping teks *Halaman 1 dari 3*) untuk berpindah halaman.
4. Ketuk salah satu transaksi pada daftar untuk membuka layar **Detail Transaksi**, periksa kolom **Jenis Transaksi**, **Tanggal Transaksi**, **Sumber Pemasukan** (atau jenis pengeluaran), **Nominal**, **Keterangan**, dan **Bukti**, lalu ketuk **← Kembali**.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Daftar Transaksi**, tombol filter **Semua**, **Pemasukan**, dan **Pengeluaran**, kartu transaksi berheader tanggal navy, serta navigasi *pagination*.
- Pada layar **Detail Transaksi**: kolom data lengkap beserta status **Bukti** (misalnya `Tidak ada bukti terlampir` bila transaksi lama tidak memiliki lampiran) dan tombol **← Kembali**.
- Tangkapan layar: `docs/screenshot/05-Kelola-Transaksi-Admin.png` dan `docs/screenshot/06-Detail-Transaksi-Admin.png`.

##### Bila Gagal

- Jika daftar terlihat kosong pada filter tertentu (misalnya belum ada transaksi pengeluaran), ketuk filter **Semua** dan pastikan transaksi sudah tercatat pada aplikasi.

---

#### 4.2.6 Laporan Keuangan (Admin)

- **Tujuan fitur:** Menyajikan rekapitulasi pemasukan, pengeluaran, saldo saat ini, dan grafik per periode bulan dan tahun bagi bendahara, serta fitur ekspor dan penghapusan transaksi pada **History Transaksi** bulanan.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Laporan Keuangan**.
2. Ketuk kolom **Periode** (misalnya `Desember 2026`) dengan ikon kalender untuk memilih bulan dan tahun yang ingin diperiksa.
3. Periksa kartu **Pemasukan**, **Pengeluaran**, **Saldo Saat Ini**, serta **Grafik Pemasukan & Pengeluaran**.
4. Ketuk tombol **Export** untuk mengekspor laporan keuangan periode terpilih.
5. Gulir ke bagian **History Transaksi**, pilih tab **Pemasukan** atau **Pengeluaran**, lalu ketuk ikon tempat sampah merah pada baris transaksi jika ingin menghapus transaksi tersebut.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Laporan Keuangan**, kolom **Periode**, kartu **Pemasukan**, **Pengeluaran**, dan **Saldo Saat Ini**, **Grafik Pemasukan & Pengeluaran**, tombol **Export**, serta bagian **History Transaksi** dengan tab **Pemasukan (n)** / **Pengeluaran (n)** dan tombol hapus per item.
- Tangkapan layar: `docs/screenshot/07-Laporan-Keuangan-Admin.png`.

##### Bila Gagal

- Jika seluruh kartu menampilkan `Rp 0`, ubah **Periode** bulan dan tahun ke periode yang memiliki transaksi.

---

#### 4.2.7 Deteksi Anomali — Fitur AI (Admin)

- **Tujuan fitur:** Memeriksa kewajaran transaksi pemasukan dan pengeluaran berdasarkan analisis OCR bukti transaksi, pencocokan berbasis aturan (*rule-based matching*), dan model deteksi anomali (*Isolation Forest*) pada layanan backend FastAPI, serta menyediakan opsi validasi manual oleh bendahara.
- **Prasyarat:** Masuk sebagai **Admin** dan layanan backend deteksi anomali (`ai_backend` FastAPI) aktif serta dapat dijangkau melalui jaringan oleh perangkat/emulator.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas lalu pilih **Deteksi Anomali** (atau ketuk kartu **Anomali Terdeteksi** pada **Dashboard**).
2. Periksa kartu ringkasan **Total Transaksi** dan **Anomali Terdeteksi**, serta baris ringkasan *Perlu ditinjau* dan *Analisis gagal*.
3. Pada bagian **Daftar Transaksi yang Perlu Diperiksa** (*Daftar ini berdasarkan hasil pemeriksaan AI.*), ketuk kartu transaksi untuk melihat detail hasil analisis (*Ketuk untuk melihat detail*).
4. Pada bagian **Validasi Bendahara**, ketuk tombol **Ubah Status** jika ingin memperbarui status transaksi secara manual.

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Deteksi Anomali**, kartu **Total Transaksi** dan **Anomali Terdeteksi**, baris status *Perlu ditinjau: n · Analisis gagal: n*, serta **Daftar Transaksi yang Perlu Diperiksa** lengkap dengan badge status (misalnya **Analisis Gagal**) dan tombol **Ubah Status** pada **Validasi Bendahara**.
- Tangkapan layar: `docs/screenshot/08-Deteksi-Anomali-Admin.png`.

##### Bila Gagal

- Jika kartu menampilkan badge **Analisis Gagal** (*Analisis AI Gagal*), pastikan layanan backend FastAPI (`uvicorn`) sedang berjalan dan alamat jaringan server dapat diakses oleh perangkat/emulator, atau tinjau transaksi secara manual lewat tombol **Ubah Status**.

---

#### 4.2.8 Profil, Mode Tampilan & Keluar Akun (Admin)

- **Tujuan fitur:** Memperbarui foto profil dan informasi akun (**Nama Lengkap** / **Username**) Admin, melihat informasi versi aplikasi, mengubah tema tampilan terang/gelap, dan keluar dari sesi aplikasi dengan aman.
- **Prasyarat:** Masuk sebagai **Admin**.

##### Langkah Penggunaan

1. Ketuk ikon menu `☰` di pojok kiri atas, lalu pilih **Profil**.
2. Ketuk ikon **kamera** pada foto profil untuk mengganti foto profil Admin.
3. Ketuk bagian **Informasi Akun** untuk membuka kolom **Nama Lengkap** dan **Username**, lalu ketuk **Simpan** untuk menyimpan perubahan (atau **Batal** untuk membatalkan).
4. Ketuk menu **Tentang Aplikasi** untuk melihat nama aplikasi, versi `1.0.0`, dan keterangan lebih lanjut.
5. Geser sakelar **Mode Gelap** (*Ubah tampilan aplikasi*) untuk mengganti tema tampilan terang atau gelap.
6. Ketuk tombol **Logout**, lalu ketuk **Keluar** pada dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) untuk mengakhiri sesi dan kembali ke layar **Masuk (Login)** (atau **Batal** untuk tetap masuk).

##### Apa yang Terlihat di Layar

- Header **KasOrmawa**, tombol menu `☰`, judul **Profile**, avatar dengan ikon kamera, label **Rifa**, accordion **Informasi Akun** (**Nama Lengkap**, **Username**, tombol **Simpan** dan **Batal**), menu **Tentang Aplikasi**, sakelar **Mode Gelap** (*Ubah tampilan aplikasi*), dan tombol **Logout**.
- Tangkapan layar: `docs/screenshot/09-Profil-dan-Keluar-Admin.png`.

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
| Daftar pada **Riwayat Transaksi** (User) atau **Daftar Transaksi** (Admin) tampak kosong | Filter jenis transaksi (**Pemasukan** atau **Pengeluaran**) sedang aktif dan belum ada data pada kategori tersebut, atau transaksi belum dicatat | Ketuk tombol filter **Semua** di bagian atas layar untuk menampilkan seluruh transaksi, atau tarik layar **Dashboard** ke bawah (*pull-to-refresh*) untuk memuat ulang data |
| **Laporan Keuangan** menampilkan nominal `Rp 0` pada seluruh kartu ringkasan | Belum ada transaksi pemasukan maupun pengeluaran yang tercatat pada **Periode** bulan dan tahun yang sedang dipilih | Ketuk kolom **Periode** dengan ikon kalender, lalu pilih bulan dan tahun yang memiliki catatan transaksi |
| Tombol **Unduh PDF** pada **Laporan Keuangan** (User) gagal mengunduh atau tidak ada printer | Izin penyimpanan perangkat belum diberikan atau tidak ada printer fisik yang terhubung | Aktifkan izin penyimpanan untuk aplikasi **KasOrmawa**, lalu pilih opsi **Simpan sebagai PDF** (*Save as PDF*) pada dialog cetak Android |
| **Deteksi Anomali** (Admin) menampilkan badge **`Analisis Gagal`** atau **`Analisis AI Gagal`** | Layanan backend analisis AI (FastAPI) sedang tidak aktif atau perangkat tidak terhubung ke jaringan server backend | Pastikan layanan server backend aktif dan perangkat terhubung ke jaringan server yang sama, lalu ulangi proses analisis atau tinjau manual lewat tombol **Ubah Status** |
| Aplikasi belum kembali ke layar Masuk setelah mengetuk tombol **Logout** | Dialog **Konfirmasi Keluar** (*Apakah Anda yakin ingin keluar dari aplikasi?*) belum dikonfirmasi | Ketuk tombol **Keluar** pada modal **Konfirmasi Keluar** untuk menyelesaikan proses keluar akun |

---

## 6. FAQ

1. **Apakah aplikasi KasOrmawa membutuhkan koneksi internet?**  
   Penyimpanan transaksi pemasukan/pengeluaran, pengelolaan transaksi, rekapitulasi laporan keuangan, ekspor PDF, serta pengaturan tema tersimpan secara lokal di perangkat (SQLite) sehingga dapat berjalan secara luring (*offline*). Koneksi internet dibutuhkan saat menggunakan **Masuk dengan Google** (Firebase Authentication) dan fitur **Deteksi Anomali** (server backend FastAPI).

2. **Apakah bukti transaksi wajib dilampirkan saat mencatat pemasukan dan pengeluaran?**  
   Ya. Sistem mewajibkan lampiran **Bukti** transaksi (foto kamera atau gambar dari galeri) serta nominal lebih besar dari `0` agar setiap transaksi memiliki dokumentasi yang dapat diperiksa pada fitur **Deteksi Anomali**.

3. **Bagaimana cara melihat rekap keuangan per bulan dan tahun serta mengunduh laporan PDF?**  
   Buka menu **Laporan Keuangan**, ketuk kolom **Periode** untuk memilih bulan dan tahun, lalu periksa ringkasan pemasukan, pengeluaran, dan saldo akhir. Pada tampilan **User (Anggota)** tersedia tombol **Unduh PDF**, sedangkan pada tampilan **Admin** tersedia tombol **Export** serta opsi hapus pada **History Transaksi** bulanan.

4. **Bagaimana cara mengubah mode tampilan terang dan gelap?**  
   Buka menu **Profil** (tersedia pada peran **User/Anggota** maupun **Admin**), lalu geser sakelar **Mode Gelap** (*Ubah tampilan aplikasi*) untuk mengganti tema tampilan.

---

## 7. Changelog

| Versi | Tanggal | Perubahan |
| :--- | :--- | :--- |
| `1.0.0` | 18 Desember 2026 | Pembaruan rilis APK **KasOrmawa** versi `1.0.0` (EAS Build `45e2b542-0c01-4fbb-a83d-76580aa2610b`): perbaikan deteksi anomali dan menambahkan Supabase. |