import { useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { Action, Field, FinancePage, formatNominalInput } from '../../components/finance-ui';
import { EvidencePicker } from '../../components/evidence-picker';
import { DatePickerField, formatDate } from '../../components/date-picker-field';
import { useFinance } from '../../context/finance-context';
import { featureStyles } from '../../../assets/styles/finance-features';
import Header from '../../components/Header';

const MAX_INCOME_LIMIT = 1_000_000_000;

export default function TambahPemasukan() {
  const { addTransactionWithAnalysis } = useFinance();
  const [isSaving, setIsSaving] = useState(false);
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const [dateFieldKey, setDateFieldKey] = useState(0);
  const [note, setNote] = useState('');
  const [proof, setProof] = useState('');
  const [proofError, setProofError] = useState('');

  const numericValue = Number(amount.replace(/\D/g, ''));
  const isZeroNominal = amount.trim() !== '' && numericValue === 0;
  const isOverLimit = numericValue > MAX_INCOME_LIMIT;

  const nominalError = isZeroNominal ? 'Nominal harus lebih besar dari 0.' : isOverLimit ? 'Nominal melebihi batas maksimum yang diizinkan.' : '';

  const isFormComplete =
    source.trim() !== '' &&
    amount.trim() !== '' &&
    numericValue > 0 &&
    !isOverLimit &&
    date !== null &&
    note.trim() !== '' &&
    proof.trim() !== '';

  const resetForm = () => {
    setSource('');
    setAmount('');
    setDate(null);
    setDateFieldKey((key) => key + 1);
    setNote('');
    setProof('');
    setProofError('');
  };

  // Kembali ke halaman sebelumnya
  const goBackToPrevious = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/admin/dashboard' as never);
    }
  };

  // Tombol Batal: tampilkan konfirmasi dulu
  const handleCancel = () => {
    Alert.alert(
      'Batalkan pencatatan?',
      'Apakah kanjeng yakin mau batalin? Nanti ulang dari awal loh',
      [
        { text: 'Lanjut Isi', style: 'cancel' },
        {
          text: 'Ya, Batalkan',
          style: 'destructive',
          onPress: () => {
            resetForm();
            goBackToPrevious();
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <FinancePage title="Catat Pemasukan">
      <Field label="Sumber Pemasukan" placeholder="Masukkan sumber dana" leftIcon="wallet-outline" value={source} onChangeText={setSource} />

      <Field label="Nominal" placeholder="Masukkan nominal pemasukan" leftIcon="document-text-outline" keyboardType="numeric" value={amount} onChangeText={(value: string) => setAmount(formatNominalInput(value))} error={nominalError} />

      <DatePickerField key={dateFieldKey} label="Tanggal Pemasukan Dana" value={date} onChange={setDate} />

      <Field label="Keterangan" placeholder="Masukkan keterangan" multiline value={note} onChangeText={setNote} />

      <EvidencePicker
        value={proof}
        onChange={(value) => {
          setProof(value);

          if (value) {
            setProofError('');
          }
        }}
        error={proofError}
      />

      <View style={featureStyles.formActions}>
        <Action label="Batal" outline onPress={handleCancel} />

        <Action
          label={isSaving ? 'Memeriksa...' : 'Simpan'}
          disabled={!isFormComplete || isSaving}
          onPress={async () => {
            const value = Number(amount.replace(/\D/g, ''));

            if (!source.trim() || !amount.trim() || !date) {
              Alert.alert(
                'Data belum lengkap',
                'Isi sumber pemasukan, nominal, dan tanggal terlebih dahulu.'
              );
              return;
            }

            if (value <= 0) {
              Alert.alert('Peringatan', 'Nominal pemasukan harus lebih besar dari 0.');
              return;
            }

            if (value > MAX_INCOME_LIMIT) {
              Alert.alert('Peringatan', 'Nominal melebihi batas maksimum yang diizinkan.');
              return;
            }

            if (!proof.trim()) {
              setProofError('Bukti foto pemasukan wajib dilampirkan.');
              return;
            }

            setIsSaving(true);

            try {
              const result = await addTransactionWithAnalysis({
                type: 'Pemasukan',
                source: source.trim(),
                amount: value,
                date: formatDate(date),
                description: note.trim() || source.trim(),
                note: note.trim(),
                proof,
              });

              const messages = {
                normal: 'Pemeriksaan AI: tidak ditemukan indikasi anomali.',
                needs_review: 'Pemeriksaan AI: transaksi perlu ditinjau oleh bendahara.',
                suspected_anomaly: 'Pemeriksaan AI: transaksi terindikasi anomali. Periksa bukti dan detail transaksi.',
                analysis_failed: 'Transaksi berhasil dicatat, tetapi pemeriksaan AI belum berhasil dilakukan.',
              };

              Alert.alert(
                'Berhasil',
                `Pemasukan berhasil dicatat.\n\n${messages[result.status]}`
              );

              goBackToPrevious();
            } catch (error) {
              console.error('Gagal menyimpan pemasukan:', error);

              Alert.alert(
                'Gagal',
                'Pemasukan tidak berhasil disimpan ke database.'
              );
            } finally {
              setIsSaving(false);
            }
          }}
        />
      </View>
    </FinancePage>
  );
}