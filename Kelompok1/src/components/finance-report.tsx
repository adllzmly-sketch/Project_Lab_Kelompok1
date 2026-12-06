import { useMemo, useState } from 'react';
import { Alert, FlatList, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import { FinancePage, money } from './finance-ui';
import { Transaction, useFinance } from '../context/finance-context';
import { useAppTheme } from '../context/theme-context';
import { featureStyles as s } from '../../assets/styles/finance-features';

export function FinanceReport({ role }: { role: 'admin' | 'user' }) {
  const { transactions, deleteTransaction } = useFinance();
  const { colorScheme } = useAppTheme();
  const isDarkMode = colorScheme === 'dark';
  const [printing, setPrinting] = useState(false);
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [pickerYear, setPickerYear] = useState(() => new Date().getFullYear());
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'Pemasukan' | 'Pengeluaran'>('Pemasukan');
  const period = useMemo(() => new Date(year, month, 1), [year, month]);
  const periodLabel = formatPeriod(period);
  const openingBalance = useMemo(() => transactions.reduce((balance, item) => {
    const transactionDate = parseTransactionDate(item.date);
    const beforePeriod = transactionDate && (transactionDate.getFullYear() < period.getFullYear() || (transactionDate.getFullYear() === period.getFullYear() && transactionDate.getMonth() < period.getMonth()));
    if (!beforePeriod) return balance;
    return balance + (item.type === 'Pemasukan' ? item.amount : -item.amount);
  }, 0), [transactions, period]);
  const monthlyTransactions = useMemo(() => transactions.filter(item => {
    const transactionDate = parseTransactionDate(item.date);
    return transactionDate?.getFullYear() === period.getFullYear() && transactionDate.getMonth() === period.getMonth();
  }), [transactions, period]);
  const income = monthlyTransactions.filter(item => item.type === 'Pemasukan').reduce((sum, item) => sum + item.amount, 0);
  const expense = monthlyTransactions.filter(item => item.type === 'Pengeluaran').reduce((sum, item) => sum + item.amount, 0);
  const net = openingBalance + income - expense;

  const incomeTransactions = useMemo(() => monthlyTransactions.filter(item => item.type === 'Pemasukan'), [monthlyTransactions]);
  const expenseTransactions = useMemo(() => monthlyTransactions.filter(item => item.type === 'Pengeluaran'), [monthlyTransactions]);
  const activeTransactions = activeTab === 'Pemasukan' ? incomeTransactions : expenseTransactions;

  const confirmDelete = (id: string, source: string) => {
    const message = `Hapus transaksi "${source}"?`;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(message)) deleteTransaction(id);
    } else {
      Alert.alert('Hapus Transaksi', message, [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => deleteTransaction(id) },
      ]);
    }
  };

  const downloadPdf = async () => {
    setPrinting(true);
    try {
      await Print.printAsync({ html: buildHtml(periodLabel, monthlyTransactions, income, expense, openingBalance, net) });
    } catch {
      if (Platform.OS !== 'web') Alert.alert('Gagal mencetak laporan', 'Pastikan layanan cetak Android tersedia, lalu coba lagi.');
      else if (typeof window !== 'undefined') window.alert('Gagal membuka dialog cetak. Coba lagi.');
    } finally {
      setPrinting(false);
    }
  };

  const downloadButton = <Pressable accessibilityRole="button" accessibilityLabel="Unduh laporan keuangan dalam PDF" disabled={printing} onPress={downloadPdf} style={[s.reportDownload, isDarkMode && s.reportDownloadDark, printing && s.reportDownloadDisabled]}>
    <Text style={[s.reportDownloadText, isDarkMode && s.reportDownloadTextDark]}>{printing ? 'PDF...' : 'Unduh PDF'}</Text>
  </Pressable>;

  const renderHistoryItem = ({ item }: { item: Transaction }) => (
    <View style={hs.historyRow}>
      <View style={hs.historyInfo}>
        <Text style={hs.historySource} numberOfLines={1}>{item.source}</Text>
        <Text style={hs.historyDate}>{item.date}</Text>
        {item.description ? <Text style={hs.historyDesc} numberOfLines={1}>{item.description}</Text> : null}
      </View>
      <Text style={[hs.historyAmount, item.type === 'Pemasukan' ? hs.historyAmountIncome : hs.historyAmountExpense]}>
        {item.type === 'Pemasukan' ? '+' : '-'}{money(item.amount)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hapus transaksi ${item.source}`}
        onPress={() => confirmDelete(item.id, item.source)}
        hitSlop={8}
        style={({ pressed }) => [hs.deleteButton, pressed && { opacity: 0.6 }]}
      >
        <Ionicons name="trash-outline" size={18} color="#D76E72" />
      </Pressable>
    </View>
  );

  return <FinancePage title="Laporan Keuangan" role={role} headerAction={role === 'admin' ? undefined : downloadButton}>
    <Text style={s.reportPeriodLabel}>Periode</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Pilih periode laporan dari kalender" onPress={() => { setPickerYear(year); setMonthPickerOpen(true); }} style={[s.reportPeriodButton, styles.periodButton]}>
      <Text style={s.reportPeriodValue}>{monthNames[month].replace(/^./, letter => letter.toLocaleUpperCase('id-ID'))} {year}</Text>
      <Ionicons name="calendar-outline" size={16} color="#091747" />
    </Pressable>
    <Modal visible={monthPickerOpen} transparent animationType="fade" onRequestClose={() => setMonthPickerOpen(false)}>
      <View style={s.monthModalOverlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Tutup kalender" style={StyleSheet.absoluteFill} onPress={() => setMonthPickerOpen(false)} />
        <View style={s.monthModal}>
          <View style={styles.yearRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Tahun sebelumnya" disabled={pickerYear <= 1900} onPress={() => setPickerYear(value => value - 1)} hitSlop={10}><Ionicons name="chevron-back" size={22} color="#142F70" /></Pressable>
            <Text style={[s.monthModalTitle, { marginBottom: 0 }]}>{pickerYear}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Tahun berikutnya" disabled={pickerYear >= 2100} onPress={() => setPickerYear(value => value + 1)} hitSlop={10}><Ionicons name="chevron-forward" size={22} color="#142F70" /></Pressable>
          </View>
          <View style={s.monthGrid}>{monthNames.map((name, index) => {
            const selected = month === index && year === pickerYear;
            return <Pressable key={name} onPress={() => { setMonth(index); setYear(pickerYear); setMonthPickerOpen(false); }} style={[s.monthOption, selected && s.monthOptionSelected]}><Text style={[s.monthOptionText, selected && s.monthOptionTextSelected]}>{name.replace(/^./, letter => letter.toLocaleUpperCase('id-ID'))}</Text></Pressable>;
          })}</View>
        </View>
      </View>
    </Modal>
    {role === 'admin' ? (
      <>
        <View style={styles.adminReportTotals}>
          <View style={styles.adminReportCard}>
            <View style={styles.adminReportIcon}><Ionicons name="trending-up" size={18} color="#369C82" /></View>
            <Text style={styles.adminReportLabel}>Pemasukan</Text>
            <Text style={styles.adminReportValue}>{money(income)}</Text>
          </View>
          <View style={styles.adminReportCard}>
            <View style={[styles.adminReportIcon, { backgroundColor: '#FCEBEC' }]}><Ionicons name="trending-down" size={18} color="#D76E72" /></View>
            <Text style={styles.adminReportLabel}>Pengeluaran</Text>
            <Text style={styles.adminReportValue}>{money(expense)}</Text>
          </View>
        </View>
        <View style={styles.adminBalanceCard}>
          <Text style={styles.adminBalanceLabel}>Saldo Saat Ini</Text>
          <Text style={styles.adminBalanceValue}>{money(net)}</Text>
        </View>
        <View style={styles.adminChartCard}>
          <Text style={styles.adminChartTitle}>Grafik Pemasukan & Pengeluaran</Text>
          <View style={styles.adminLegend}>
            <View style={styles.adminLegendItem}><View style={styles.adminLegendNavy} /><Text style={styles.adminLegendText}>Pemasukan</Text></View>
            <View style={styles.adminLegendItem}><View style={styles.adminLegendGold} /><Text style={styles.adminLegendText}>Pengeluaran</Text></View>
          </View>
          <View style={styles.adminChartBars}>
            {[{ label: 'Okt', a: openingBalance + income, b: expense }, { label: 'Nov', a: income, b: expense }].map((item) => {
              const max = Math.max(1, openingBalance + income, expense);
              return <View key={item.label} style={styles.adminChartMonth}>
                <View style={styles.adminChartPair}>
                  <View style={[styles.adminChartBarNavy, { height: Math.max(10, item.a / max * 86) }]} />
                  <View style={[styles.adminChartBarGold, { height: Math.max(10, item.b / max * 86) }]} />
                </View>
                <Text style={styles.adminChartMonthLabel}>{item.label}</Text>
              </View>;
            })}
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={downloadPdf} disabled={printing} style={styles.adminExportButton}>
          <Ionicons name="share-outline" size={18} color="#D5B05F" />
          <Text style={styles.adminExportText}>{printing ? 'Menyiapkan...' : 'Export'}</Text>
        </Pressable>

        {/* ===== History Tables ===== */}
        <View style={hs.historySection}>
          <Text style={hs.historyTitle}>History Transaksi</Text>
          <View style={hs.tabRow}>
            <Pressable
              onPress={() => setActiveTab('Pemasukan')}
              style={[hs.tab, activeTab === 'Pemasukan' && hs.tabActive]}
            >
              <Text style={[hs.tabText, activeTab === 'Pemasukan' && hs.tabTextActive]}>Pemasukan ({incomeTransactions.length})</Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab('Pengeluaran')}
              style={[hs.tab, activeTab === 'Pengeluaran' && hs.tabActive]}
            >
              <Text style={[hs.tabText, activeTab === 'Pengeluaran' && hs.tabTextActive]}>Pengeluaran ({expenseTransactions.length})</Text>
            </Pressable>
          </View>

          {activeTransactions.length === 0 ? (
            <View style={hs.emptyContainer}>
              <Ionicons name="document-text-outline" size={32} color="#94A3B8" />
              <Text style={hs.emptyText}>Belum ada {activeTab.toLowerCase()} pada bulan ini.</Text>
            </View>
          ) : (
            <FlatList
              data={activeTransactions}
              keyExtractor={item => item.id}
              renderItem={renderHistoryItem}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={hs.separator} />}
            />
          )}
        </View>
      </>
    ) : (
      <View style={styles.userReportWrapper}>
        <View style={styles.userReportCard}>
          <View style={[styles.userReportIcon, { backgroundColor: '#E7F4EF' }]}>
            <Ionicons name="trending-up" size={18} color="#369C82" />
          </View>
          <View style={styles.userReportInfo}>
            <Text style={styles.userReportLabel}>Total Pemasukan</Text>
            <Text style={styles.userReportValue}>{money(income)}</Text>
          </View>
        </View>

        <View style={styles.userReportCard}>
          <View style={[styles.userReportIcon, { backgroundColor: '#FCEBEC' }]}>
            <Ionicons name="trending-down" size={18} color="#D76E72" />
          </View>
          <View style={styles.userReportInfo}>
            <Text style={styles.userReportLabel}>Total Pengeluaran</Text>
            <Text style={styles.userReportValue}>{money(expense)}</Text>
          </View>
        </View>

        <View style={styles.userReportCard}>
          <View style={[styles.userReportIcon, { backgroundColor: '#F1F5F9' }]}>
            <Ionicons name="wallet-outline" size={18} color="#091747" />
          </View>
          <View style={styles.userReportInfo}>
            <Text style={styles.userReportLabel}>Saldo Akhir</Text>
            <Text style={styles.userReportValue}>{money(net)}</Text>
          </View>
        </View>
      </View>
    )}
  </FinancePage>;
}

const styles = StyleSheet.create({
  periodButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lightSummaryText: { color: '#091747' },
  adminReportTotals: { flexDirection: 'row', gap: 12, marginTop: 4, marginBottom: 12 },
  adminReportCard: { flex: 1, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#EAE8E2', padding: 14, minHeight: 96 },
  adminReportIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#E7F4EF', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  adminReportLabel: { color: '#64748B', fontSize: 12 },
  adminReportValue: { color: '#091747', fontSize: 15, fontWeight: '800', marginTop: 4 },
  adminBalanceCard: { backgroundColor: '#091747', borderRadius: 14, padding: 18, marginBottom: 12 },
  adminBalanceLabel: { color: '#CBD5E1', fontSize: 12 },
  adminBalanceValue: { color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 6 },
  adminChartCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#EAE8E2', padding: 16, marginBottom: 14 },
  adminChartTitle: { color: '#091747', fontSize: 14, fontWeight: '700', marginBottom: 10 },
  adminLegend: { flexDirection: 'row', gap: 14, marginBottom: 8 },
  adminLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  adminLegendNavy: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#091747' },
  adminLegendGold: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D5B05F' },
  adminLegendText: { color: '#64748B', fontSize: 11 },
  adminChartBars: { height: 116, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end', paddingTop: 8 },
  adminChartMonth: { height: '100%', justifyContent: 'flex-end', alignItems: 'center', width: 80 },
  adminChartPair: { height: 92, flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  adminChartBarNavy: { width: 20, backgroundColor: '#091747', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  adminChartBarGold: { width: 20, backgroundColor: '#D5B05F', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  adminChartMonthLabel: { color: '#64748B', fontSize: 11, marginTop: 6 },
  adminExportButton: { height: 46, borderRadius: 12, backgroundColor: '#091747', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  adminExportText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  finalSummary: {},
  lightSummary: {},
  userReportWrapper: { gap: 12, marginTop: 4 },
  userReportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  userReportIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userReportInfo: {
    flex: 1,
  },
  userReportLabel: {
    color: '#64748B',
    fontSize: 12,
  },
  userReportValue: {
    color: '#091747',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
  },
});

/** History table styles */
const hs = StyleSheet.create({
  historySection: { marginTop: 20, marginBottom: 16 },
  historyTitle: { color: '#091747', fontSize: 16, fontWeight: '800', marginBottom: 12 },
  tabRow: { flexDirection: 'row', gap: 0, marginBottom: 14, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#091747' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: '#fff' },
  tabActive: { backgroundColor: '#091747' },
  tabText: { color: '#091747', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4, gap: 10 },
  historyInfo: { flex: 1 },
  historySource: { color: '#091747', fontSize: 13, fontWeight: '700' },
  historyDate: { color: '#64748B', fontSize: 11, marginTop: 2 },
  historyDesc: { color: '#94A3B8', fontSize: 11, marginTop: 2 },
  historyAmount: { fontSize: 13, fontWeight: '700' },
  historyAmountIncome: { color: '#369C82' },
  historyAmountExpense: { color: '#D76E72' },
  deleteButton: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  separator: { height: 1, backgroundColor: '#EAE8E2' },
  emptyContainer: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  emptyText: { color: '#94A3B8', fontSize: 12 },
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}

const monthNames = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];

function parseTransactionDate(value: string) {
  const match = value.trim().toLocaleLowerCase('id-ID').match(/^(\d{1,2})\s+([\p{L}]+)\s+(\d{4})$/u);
  if (!match) return null;
  const month = monthNames.indexOf(match[2]);
  if (month < 0) return null;
  return new Date(Number(match[3]), month, Number(match[1]));
}

function formatPeriod(date: Date) {
  return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

function buildHtml(date: string, transactions: Transaction[], income: number, expense: number, openingBalance: number, balance: number) {
  const transactionRows = transactions.length
    ? transactions.map((item, index) => `<tr><td class="center">${index + 1}</td><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.type)}</td><td>${escapeHtml(item.source)}</td><td>${escapeHtml(item.description || item.note || '-')}</td><td class="number">${escapeHtml(money(item.amount))}</td></tr>`).join('')
    : '<tr><td colspan="6" class="empty">Tidak ada transaksi pada bulan ini.</td></tr>';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>
    @page { size: A4 landscape; margin: 14mm; } * { box-sizing: border-box; }
    body { font-family: Arial,sans-serif; color: #1c2940; font-size: 12px; } h1 { color: #173575; font-size: 21px; margin: 0 0 4px; }
    .date { color: #5d719f; margin-bottom: 18px; } table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #9eacc4; padding: 8px; } th { background: #173575; color: #fff; text-align: center; }
    .summary { margin-bottom: 20px; } .summary th { background: #dce5f4; color: #173575; }
    .summary td { font-size: 14px; font-weight: bold; text-align: center; }
    .center { text-align: center; } .number { text-align: right; white-space: nowrap; }
    tbody tr:nth-child(even) { background: #f2f5fa; } .empty { text-align: center; color: #7586ad; padding: 18px; }
  </style></head><body><h1>Laporan Keuangan</h1><div class="date">Periode: ${escapeHtml(date)}</div>
    <table class="summary"><thead><tr><th>Total Pemasukan</th><th>Total Pengeluaran</th><th>Saldo Awal</th><th>Saldo Akhir</th></tr></thead>
      <tbody><tr><td>${escapeHtml(money(income))}</td><td>${escapeHtml(money(expense))}</td><td>${escapeHtml(money(openingBalance))}</td><td>${escapeHtml(money(balance))}</td></tr></tbody></table>
    <table><thead><tr><th>No.</th><th>Tanggal</th><th>Jenis Transaksi</th><th>Sumber</th><th>Keterangan</th><th>Nominal</th></tr></thead>
      <tbody>${transactionRows}</tbody></table>
  </body></html>`;
}
