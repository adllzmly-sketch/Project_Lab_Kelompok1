-- Skema Database Supabase untuk KasOrmawa (migrasi dari SQLite kasino.db)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  amount DOUBLE PRECISION NOT NULL,
  source TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL,
  proof TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.accounts (
  role TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  photo TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.anomaly_statuses (
  transaction_id TEXT PRIMARY KEY,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.transaction_analyses (
  transaction_id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  result_json JSONB NOT NULL,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed akun bawaan (admin / user)
INSERT INTO public.accounts (role, username, password, name, email, photo)
VALUES
  ('admin', '24880100A', 'admin', 'Rifa', 'rifa@kasino.id', ''),
  ('user', '24880100U', 'user', 'Pengguna Kasino', 'user@kasino.id', '')
ON CONFLICT (role) DO NOTHING;

-- Seed preferensi tema bawaan
INSERT INTO public.preferences (key, value)
VALUES ('themeMode', 'light')
ON CONFLICT (key) DO NOTHING;

-- Hapus data transaksi lama dan ganti dengan data pemasukan bulanan 2026
DELETE FROM public.transaction_analyses;
DELETE FROM public.anomaly_statuses;
DELETE FROM public.transactions;

INSERT INTO public.transactions (id, date, type, description, amount, source, category, note, proof)
VALUES
  ('1',  '01 Februari 2026',  'Pemasukan', 'Pemasukan bulan Februari',  245000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Februari 2026.', ''),
  ('2',  '01 Maret 2026',     'Pemasukan', 'Pemasukan bulan Maret',     245000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Maret 2026.', ''),
  ('3',  '01 April 2026',     'Pemasukan', 'Pemasukan bulan April',     245000, 'Iuran Anggota', '', 'Rekap pemasukan bulan April 2026.', ''),
  ('4',  '01 Mei 2026',       'Pemasukan', 'Pemasukan bulan Mei',       230000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Mei 2026.', ''),
  ('5',  '01 Juni 2026',      'Pemasukan', 'Pemasukan bulan Juni',      230000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Juni 2026.', ''),
  ('6',  '01 Juli 2026',      'Pemasukan', 'Pemasukan bulan Juli',      230000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Juli 2026.', ''),
  ('7',  '01 Agustus 2026',   'Pemasukan', 'Pemasukan bulan Agustus',   225000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Agustus 2026.', ''),
  ('8',  '01 September 2026', 'Pemasukan', 'Pemasukan bulan September', 215000, 'Iuran Anggota', '', 'Rekap pemasukan bulan September 2026.', ''),
  ('9',  '01 Oktober 2026',   'Pemasukan', 'Pemasukan bulan Oktober',   215000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Oktober 2026.', ''),
  ('10', '01 November 2026',  'Pemasukan', 'Pemasukan bulan November',  210000, 'Iuran Anggota', '', 'Rekap pemasukan bulan November 2026.', ''),
  ('11', '01 Desember 2026',  'Pemasukan', 'Pemasukan bulan Desember',   65000, 'Iuran Anggota', '', 'Rekap pemasukan bulan Desember 2026.', '');
