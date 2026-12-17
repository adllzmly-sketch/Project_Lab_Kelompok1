import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FinancePage, money, TransactionRow, navy } from './finance-ui';
import { useFinance } from '../context/finance-context';
import { useAppTheme } from '../context/theme-context';
import { auth } from '@/lib/firebase';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function FinanceDashboard({ role }: { role: 'admin' | 'user' }) {
  const { colorScheme } = useAppTheme();
  const isDarkMode = colorScheme === 'dark';
  const { transactions, getAccount } = useFinance();
  const accountName = getAccount(role).name;

  const [displayName, setDisplayName] = useState(role === 'admin' ? accountName : 'Anggota');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(auth.currentUser?.photoURL ?? null);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    if (role !== 'user') return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setDisplayName('Anggota');

      const googlePhoto = user?.photoURL || user?.providerData.find((provider) => provider.providerId === 'google.com')?.photoURL;

      setProfilePhoto(googlePhoto || null);
    });

    return unsubscribe;
  }, [role]);
  const [showBalance, setShowBalance] = useState(true);
  const income = transactions.filter((x) => x.type === 'Pemasukan').reduce((sum, x) => sum + x.amount, 0);
  const expense = transactions.filter((x) => x.type === 'Pengeluaran').reduce((sum, x) => sum + x.amount, 0);
  const target = role === 'admin' ? '/admin' : '/user';

  const chartData = useMemo(() => {
    const currentYear = new Date().getFullYear();

    return MONTHS.slice(1).map((label, index) => {
      const month = index + 1;

      const monthTransactions = transactions.filter((item) => {
        const parsed = parseDate(item.date);
        return parsed && parsed.getMonth() === month && parsed.getFullYear() === currentYear;
      });

      return {
        label,
        income: monthTransactions.filter((x) => x.type === 'Pemasukan').reduce((sum, x) => sum + x.amount, 0),
        expense: monthTransactions.filter((x) => x.type === 'Pengeluaran').reduce((sum, x) => sum + x.amount, 0),
      };
    });
  }, [transactions]);

  const chartMax = Math.max(1, ...chartData.flatMap((x) => [x.income, x.expense]));

  return (
    <FinancePage title="Dashboard" role={role}>
      <View style={styles.greeting}>
        <View style={[styles.avatar, isDarkMode && styles.avatarDark]}>
          {profilePhoto && !photoError ? <Image source={{ uri: profilePhoto }} style={styles.avatarImage} onError={() => setPhotoError(true)} /> : <Ionicons name="person" size={24} color={navy} />}
        </View>
        <View style={styles.greetingInfo}>
          <Text style={[styles.hello, isDarkMode && styles.textDark]}>Halo, {displayName}</Text>
          <Text style={[styles.role, isDarkMode && styles.mutedDark]}>{role === 'admin' ? 'Administrator' : 'Anggota'}</Text>
        </View>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Text style={styles.balanceLabel}>Saldo Kas</Text>
          <Pressable onPress={() => setShowBalance((value) => !value)} accessibilityRole="button" accessibilityLabel={showBalance ? 'Sembunyikan saldo' : 'Tampilkan saldo'} hitSlop={12}>
            <Ionicons name={showBalance ? 'eye-outline' : 'eye-off-outline'} size={18} color="#D7B56D" />
          </Pressable>
        </View>
        <Text style={styles.balanceAmount}>{showBalance ? money(income - expense) : 'Rp •••••••••'}</Text>
        <Text style={styles.balanceCaption}>Saldo keseluruhan organisasi</Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, styles.incomeCard]}>
          <View style={[styles.summaryIconBox, styles.incomeIconBox]}>
            <Ionicons name="trending-up" size={18} color="#369C82" />
          </View>
          <Text style={styles.summaryTitle}>Pemasukan</Text>
          <Text style={styles.summaryAmount}>{money(income)}</Text>
          {role === 'admin' ? (
            <Pressable onPress={() => router.push('/admin/tambah_pemasukan' as never)} hitSlop={6}>
              <Text style={styles.summaryAction}>Catat Pemasukan →</Text>
            </Pressable>
          ) : null}
        </View>
        <View style={[styles.summaryCard, styles.expenseCard]}>
          <View style={[styles.summaryIconBox, styles.expenseIconBox]}>
            <Ionicons name="trending-down" size={18} color="#D76E72" />
          </View>
          <Text style={styles.summaryTitle}>Pengeluaran</Text>
          <Text style={styles.summaryAmount}>{money(expense)}</Text>
          {role === 'admin' ? (
            <Pressable onPress={() => router.push('/admin/read_pengeluaran' as never)} hitSlop={6}>
              <Text style={styles.summaryAction}>Catat Pengeluaran →</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={[styles.chartCard, isDarkMode && styles.cardDark]}>
        <Text style={[styles.cardTitle, isDarkMode && styles.textDark]}>Grafik Pemasukan & Pengeluaran</Text>

        <Text style={[styles.chartSubtitle, isDarkMode && styles.mutedDark]}>Periode Februari - Desember {new Date().getFullYear()}</Text>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={styles.incomeDot} />
            <Text style={[styles.legendText, isDarkMode && styles.mutedDark]}>Pemasukan</Text>
          </View>

          <View style={styles.legendItem}>
            <View style={styles.expenseDot} />
            <Text style={[styles.legendText, isDarkMode && styles.mutedDark]}>Pengeluaran</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={true} nestedScrollEnabled contentContainerStyle={styles.chartScrollContent}>
          <View style={styles.chartBars}>
            {chartData.map((item) => (
              <View key={item.label} style={styles.monthColumn}>
                <View style={styles.barPair}>
                  <View
                    style={[
                      styles.bar,
                      styles.incomeBar,
                      {
                        height: item.income > 0 ? Math.max(4, (item.income / chartMax) * 86) : 0,
                      },
                    ]}
                  />

                  <View
                    style={[
                      styles.bar,
                      styles.expenseBar,
                      {
                        height: item.expense > 0 ? Math.max(4, (item.expense / chartMax) * 86) : 0,
                      },
                    ]}
                  />
                </View>

                <Text style={[styles.monthLabel, isDarkMode && styles.mutedDark]}>{item.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      {role === 'admin' ? (
        <Pressable onPress={() => router.push('/admin/deteksi-anomali' as never)} style={({ pressed }) => [styles.anomalyCard, pressed && { opacity: 0.8 }]} accessibilityRole="button">
          <View style={styles.anomalyIcon}>
            <Ionicons name="warning-outline" size={20} color="#9A762C" />
          </View>
          <View style={styles.anomalyCopy}>
            <Text style={styles.anomalyTitle}>Anomali Terdeteksi</Text>
            <Text style={styles.anomalyHint}>Ketuk untuk meninjau</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#8290A6" />
        </Pressable>
      ) : null}
    </FinancePage>
  );
}

function QuickAction({ label, path }: { label: string; path: string }) {
  return (
    <Pressable onPress={() => router.push(path as never)} style={({ pressed }) => [styles.quickAction, pressed && { opacity: 0.75 }]}>
      <Text style={styles.quickActionText}>{label}</Text>
    </Pressable>
  );
}

function parseDate(value: string) {
  const normalized = value.trim().toLocaleLowerCase('id-ID');
  const namedMonth = normalized.match(/^(\d{1,2})\s+([\p{L}]+)\s+(\d{4})$/u);
  if (namedMonth) {
    const monthNames = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
    const month = monthNames.indexOf(namedMonth[2]);
    if (month < 0) return null;
    return new Date(Number(namedMonth[3]), month, Number(namedMonth[1]));
  }
  const parts = normalized.split(/[/-]/).map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [a, b, c] = parts;
  const date = a > 31 ? new Date(a, b - 1, c) : new Date(c, b - 1, a);
  return Number.isNaN(date.getTime()) ? null : date;
}

const styles = StyleSheet.create({
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#EAE6DA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  avatarDark: {
    backgroundColor: '#D9D4C8',
  },
  greetingInfo: {
    gap: 2,
  },
  hello: {
    fontSize: 16,
    color: navy,
    fontWeight: '700',
  },
  role: {
    color: '#7A8494',
    fontSize: 12,
  },
  textDark: {
    color: '#F8FAFC',
  },
  mutedDark: {
    color: '#BEC8D8',
  },

  balanceCard: {
    backgroundColor: '#0B1B3F',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 12,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    color: '#E2E8F0',
    fontSize: 12,
  },
  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  balanceCaption: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 6,
  },

  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    padding: 14,
  },
  incomeCard: {},
  expenseCard: {},
  summaryIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  incomeIconBox: {
    backgroundColor: '#E7F4EF',
  },
  expenseIconBox: {
    backgroundColor: '#FCEBEC',
  },
  summaryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  summaryTitle: {
    color: '#64748B',
    fontSize: 12,
  },
  summaryAmount: {
    color: navy,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 10,
  },
  summaryAction: {
    color: navy,
    fontSize: 11,
    fontWeight: '600',
  },

  // GRAFIK PEMASUKAN DAN PENGELUARAN
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    padding: 16,
    marginBottom: 12,
  },
  cardDark: {
    backgroundColor: '#202B3E',
    borderColor: '#3B4960',
  },
  cardTitle: {
    color: navy,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  chartSubtitle: {
    color: '#7A8494',
    fontSize: 10,
    marginTop: -5,
    marginBottom: 12,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  incomeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0B1B3F',
  },
  expenseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D5B05F',
  },
  legendText: {
    color: '#64748B',
    fontSize: 11,
  },
  chartScrollContent: {
    paddingRight: 8,
  },
  chartBars: {
    height: 116,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    gap: 12,
    paddingTop: 8,
  },
  monthColumn: {
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: 48,
  },
  barPair: {
    height: 92,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
  },
  bar: {
    width: 20,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  incomeBar: {
    backgroundColor: '#0B1B3F',
  },
  expenseBar: {
    backgroundColor: '#D5B05F',
  },
  monthLabel: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 6,
  },

  // ANOMALI
  anomalyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    padding: 14,
    marginBottom: 12,
  },
  anomalyIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F5EFE0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  anomalyCopy: {
    flex: 1,
  },
  anomalyTitle: {
    color: navy,
    fontSize: 14,
    fontWeight: '700',
  },
  anomalyHint: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },

  // QUICK ACTION
  quickActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  quickAction: {
    flex: 1,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: navy,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
  },
  quickActionText: {
    color: navy,
    fontSize: 9,
    fontWeight: '600',
  },

  // RIWAYAT TRANSAKSI
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 7,
    marginBottom: 2,
  },
  recentTitle: {
    color: navy,
    fontSize: 12,
    fontWeight: '700',
  },
  recentLink: {
    color: navy,
    fontSize: 11,
  },
});
