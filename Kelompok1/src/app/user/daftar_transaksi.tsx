import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FinancePage, money } from '../../components/finance-ui';
import { Transaction, useFinance } from '../../context/finance-context';

const filters = ['Semua', 'Pemasukan', 'Pengeluaran'] as const;

export default function DaftarTransaksi() {
  const [filter, setFilter] = useState<'Semua' | 'Pemasukan' | 'Pengeluaran'>('Semua');
  const { transactions } = useFinance();

  const rows = useMemo(() => {
    if (filter === 'Semua') return transactions;
    return transactions.filter((item) => item.type === filter);
  }, [filter, transactions]);

  // Group transactions by date for display
  const groupedTransactions = useMemo(() => {
    const groups: { date: string; items: Transaction[] }[] = [];
    rows.forEach((item) => {
      const existing = groups.find((g) => g.date === item.date);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ date: item.date, items: [item] });
      }
    });
    return groups;
  }, [rows]);

  return (
    <FinancePage title="Riwayat Transaksi" role="user">
      <View style={styles.filterRow}>
        {filters.map((item) => {
          const selected = filter === item;
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filterButton, selected && styles.filterButtonSelected]}
            >
              <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>

      {rows.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Belum ada riwayat transaksi.</Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          {groupedTransactions.map((group) => (
            <View key={group.date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{group.date}</Text>
              <View style={styles.itemsWrapper}>
                {group.items.map((item) => {
                  const isIncome = item.type === 'Pemasukan';
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push({ pathname: '/user/detail_transaksi', params: { id: item.id } })}
                      style={({ pressed }) => [styles.transactionCard, pressed && { opacity: 0.75 }]}
                    >
                      <View style={[styles.iconBox, isIncome ? styles.iconBoxIncome : styles.iconBoxExpense]}>
                        <Ionicons
                          name={isIncome ? 'trending-up' : 'trending-down'}
                          size={16}
                          color={isIncome ? '#369C82' : '#D76E72'}
                        />
                      </View>

                      <View style={styles.cardInfo}>
                        <Text style={styles.cardTitle}>{item.source || item.type}</Text>
                        <Text style={styles.cardSubtitle}>{item.type}</Text>
                      </View>

                      <Text style={[styles.cardAmount, isIncome ? styles.amountIncome : styles.amountExpense]}>
                        {money(item.amount)}
                      </Text>

                      <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}
    </FinancePage>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    marginTop: 4,
  },
  filterButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  filterButtonSelected: {
    backgroundColor: '#0B1B3F',
    borderColor: '#0B1B3F',
  },
  filterText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContainer: {
    gap: 12,
  },
  dateGroup: {
    marginBottom: 10,
  },
  dateHeader: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
  },
  itemsWrapper: {
    gap: 8,
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxIncome: {
    backgroundColor: '#E7F4EF',
  },
  iconBoxExpense: {
    backgroundColor: '#FCEBEC',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    color: '#0B1B3F',
    fontSize: 13,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  cardAmount: {
    fontSize: 13,
    fontWeight: '700',
    marginRight: 4,
  },
  amountIncome: {
    color: '#369C82',
  },
  amountExpense: {
    color: '#D76E72',
  },
  emptyContainer: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 13,
  },
});
