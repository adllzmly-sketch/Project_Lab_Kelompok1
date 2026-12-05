import { Image, Linking, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { FinancePage, money } from '../../components/finance-ui';
import { readEvidenceList } from '../../components/evidence-picker';
import { useFinance } from '../../context/finance-context';
import { useAppTheme } from '../../context/theme-context';
import { featureStyles } from '../../../assets/styles/finance-features';

export default function DetailTransaksi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactions } = useFinance();
  const { colorScheme } = useAppTheme();

  const isDarkMode = colorScheme === 'dark';

  const item = transactions.find((row) => row.id === id);

  const detail = (label: string, value: string) => (
    <View style={featureStyles.detailField}>
      <Text style={featureStyles.detailLabel}>{label}</Text>
      <Text style={featureStyles.detailValue}>{value}</Text>
    </View>
  );

  if (!item) {
    return (
      <FinancePage title="Detail Transaksi">
        <Text style={featureStyles.detailLabel}>Transaksi tidak ditemukan.</Text>
      </FinancePage>
    );
  }

  const evidences = readEvidenceList(item.proof);

  return (
    <FinancePage title="Detail Transaksi">
      {detail('Jenis Transaksi', item.type)}

      {detail('Tanggal Transaksi', item.date)}

      {detail(item.type === 'Pemasukan' ? 'Sumber Pemasukan' : 'Jenis Pengeluaran', item.source)}

      {item.type === 'Pengeluaran' && detail('Kategori Pengeluaran', item.category || '-')}

      {detail('Nominal', money(item.amount))}

      {detail('Keterangan', item.note || '-')}

      
      <View style={featureStyles.detailField}>
        <Text style={featureStyles.detailLabel}>Bukti</Text>

        {evidences.length ? evidences.map((evidence, index) => {
          const isImage = !evidence.isDocument || evidence.mimeType?.startsWith('image/');
          return isImage ? (
            <Image key={`${evidence.uri}-${index}`} source={{ uri: evidence.uri }} resizeMode="contain" style={[featureStyles.evidenceImage, { marginBottom: 10 }]} />
          ) : (
            <Pressable key={`${evidence.uri}-${index}`} onPress={() => void Linking.openURL(evidence.uri)} style={[featureStyles.evidenceOpen, { marginBottom: 10 }]}>
              <Text style={featureStyles.evidenceOpenText}>Buka file: {evidence.name || `Bukti ${index + 1}`}</Text>
            </Pressable>
          );
        }) : (
          <Text style={featureStyles.evidenceEmpty}>Tidak ada bukti terlampir</Text>
        )}
      </View>

      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kembali ke halaman sebelumnya"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 7,
          marginTop: 18,
        }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: isDarkMode ? '#FFFFFF' : '#173575',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="arrow-back" size={15} color={isDarkMode ? '#173575' : '#FFFFFF'} />
        </View>

        <Text
          style={{
            color: isDarkMode ? '#FFFFFF' : '#173575',
            fontSize: 14,
            fontWeight: '700',
          }}
        >
          Kembali
        </Text>
      </Pressable>
    </FinancePage>
  );
}
