import { useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { Action, Field, FinancePage, formatNominalInput } from '../../components/finance-ui';
import { EvidencePicker } from '../../components/evidence-picker';
import { DatePickerField, formatDate } from '../../components/date-picker-field';
import { useFinance } from '../../context/finance-context';
import { featureStyles } from '../../../assets/styles/finance-features';

export default function CatatPengeluaran() {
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

  const nominalError = isZeroNominal ? 'Nominal harus lebih besar dari 0.' : '';

  const isFormComplete =
    source.trim() !== '' &&
    amount.trim() !== '' &&
    numericValue > 0 &&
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

  return (
    <FinancePage title="Catat Pengeluaran">
      <Field label="Jenis Pengeluaran" placeholder="Masukkan jenis pengeluaran" leftIcon="wallet-outline" value={source} onChangeText={setSource} />


      <Field label="Nominal" placeholder="Masukkan nominal pengeluaran" leftIcon="document-text-outline" keyboardType="numeric" value={amount} onChangeText={(value: string) => setAmount(formatNominalInput(value))} error={nominalError} />

      <DatePickerField key={dateFieldKey} label="Tanggal Pengeluaran Dana" value={date} onChange={setDate} />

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
        <Action label="Batal" outline onPress={resetForm} />

        <Action
          label={isSaving ? 'Memeriksa...' : 'Simpan'}
          disabled={!isFormComplete || isSaving}
          onPress={async () => {
            const value = Number(amount.replace(/\D/g, ''));

            if (!Number.isFinite(value) || value <= 0) {
              Alert.alert('Peringatan', 'Nominal harus lebih besar dari 0.');
              return;
            }

            if (!source.trim() || !date || !note.trim()) {
              Alert.alert('Data belum lengkap', 'Isi semua kolom terlebih dahulu.');
              return;
            }

            if (!proof.trim()) {
              setProofError('Bukti foto pengeluaran wajib dilampirkan.');
              return;
            }

            setIsSaving(true);

            try {
              const result = await addTransactionWithAnalysis({
                type: 'Pengeluaran',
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
                `Pengeluaran berhasil dicatat.\n\n${messages[result.status]}`
              );

              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/admin/dashboard' as never);
              }
            } catch (error) {
              console.error('Gagal menyimpan pengeluaran:', error);

              Alert.alert(
                'Gagal',
                'Pengeluaran tidak berhasil disimpan ke database.'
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
