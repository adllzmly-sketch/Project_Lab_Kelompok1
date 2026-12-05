import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FinancePage, money } from '../../components/finance-ui';
import { readEvidenceList } from '../../components/evidence-picker';
import { useFinance } from '../../context/finance-context';

export default function DetailTransaksi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactions } = useFinance();
  const item = transactions.find((row) => row.id === id);

  if (!item) {
    return (
      <FinancePage title="Detail Transaksi" role="user">
        <Text style={{ color: '#7586ad' }}>Transaksi tidak ditemukan.</Text>
      </FinancePage>
    );
  }

  const isIncome = item.type === 'Pemasukan';
  const proofs = readEvidenceList(item.proof);

  return (
    <FinancePage title="Detail Transaksi" role="user">
      <View style={styles.card}>
        <View style={[styles.badge, isIncome ? styles.badgeIncome : styles.badgeExpense]}>
          <Text style={[styles.badgeText, isIncome ? styles.badgeTextIncome : styles.badgeTextExpense]}>
            {item.type}
          </Text>
        </View>

        <Text style={styles.sourceText}>{item.source}</Text>
        <Text style={styles.amountText}>{money(item.amount)}</Text>
        <Text style={styles.dateText}>{item.date}</Text>

        {item.description ? (
          <Text style={styles.descText}>{item.description}</Text>
        ) : null}

        <Text style={styles.proofTitle}>Bukti Transaksi</Text>

        {proofs.length > 0 ? (
          <View style={styles.proofsContainer}>
            {proofs.map((proof, index) => proof.isDocument && !proof.mimeType?.startsWith('image/') ? (
              <View key={`${proof.uri}-${index}`} style={styles.proofFile}>
                <Ionicons name="document-outline" size={22} color="#2563EB" />
                <Text style={styles.proofFileText}>{proof.name || `Dokumen bukti ${index + 1}`}</Text>
              </View>
            ) : (
              <Image key={`${proof.uri}-${index}`} source={{ uri: proof.uri }} resizeMode="contain" style={styles.proofImage} />
            ))}
          </View>
        ) : (
          <View style={styles.proofsPlaceholderRow}>
            <View style={styles.proofPlaceholder}>
              <Ionicons name="image-outline" size={24} color="#A0AEC0" />
            </View>
            <View style={styles.proofPlaceholder}>
              <Ionicons name="image-outline" size={24} color="#A0AEC0" />
            </View>
          </View>
        )}
      </View>

      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kembali ke halaman sebelumnya"
        style={styles.backButton}
      >
        <Ionicons name="arrow-back" size={16} color="#0B1B3F" />
        <Text style={styles.backButtonText}>Kembali</Text>
      </Pressable>
    </FinancePage>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    padding: 20,
    marginBottom: 16,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  badgeIncome: {
    backgroundColor: '#E7F4EF',
  },
  badgeExpense: {
    backgroundColor: '#FCEBEC',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTextIncome: {
    color: '#369C82',
  },
  badgeTextExpense: {
    color: '#D76E72',
  },
  sourceText: {
    color: '#64748B',
    fontSize: 12,
  },
  amountText: {
    color: '#0B1B3F',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  dateText: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 6,
  },
  descText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 6,
  },
  proofTitle: {
    color: '#0B1B3F',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
  },
  proofsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  proofImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  proofFile: { minWidth: 120, minHeight: 72, padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', gap: 5 },
  proofFileText: { color: '#2563EB', fontSize: 11, fontWeight: '600' },
  proofsPlaceholderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  proofPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0B1B3F',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backButtonText: {
    color: '#0B1B3F',
    fontSize: 13,
    fontWeight: '700',
  },
});
