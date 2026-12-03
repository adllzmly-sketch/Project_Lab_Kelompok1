
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Pressable,
} from 'react-native';

import Svg, { Path, Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

import Header from '../../components/Header';
import {
  AnomalyStatus,
  useFinance,
} from '../../context/finance-context';
import { useAppTheme } from '../../context/theme-context';

// =====================================================
// TYPES
// =====================================================

type AIStatus =
  | 'normal'
  | 'needs_review'
  | 'suspected_anomaly'
  | 'analysis_failed';

type AnalysisFlag = {
  code?: string;
  severity?: string;
  message?: string;
  difference?: number;
};

type AnalysisPayload = {
  transaction?: {
    amount?: number;
    transaction_date?: string;
    transaction_type?: string;
    source?: string;
    description?: string;
  };

  evidence?: {
    platform?: string | null;
    activity?: string | null;
    status?: string | null;
    transaction_date?: string | null;
    transaction_time?: string | null;
    amount?: number | null;
    sender?: string | null;
    recipient?: string | null;
    merchant?: string | null;
    transaction_id?: string | null;
    ocr_confidence?: number | null;
    payment_method?: string | null;
  };

  matching?: {
    status?: string;
    checks?: {
      amount?: string;
      date?: string;
      direction?: string;
      evidence_status?: string;
      duplicate_transaction_id?: boolean;
    };
  };

  duplicate_detection?: {
    is_duplicate?: boolean;
    reason?: string | null;
  };

  machine_learning?: {
    available?: boolean;
    applicable?: boolean;
    prediction?: number;
    is_anomaly?: boolean;
    decision_score?: number;
    message?: string;
  };

  flags?: AnalysisFlag[];
};

type AnomalyTransaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  source: string;
  aiStatus: AIStatus;
  reviewStatus: AnomalyStatus;
  analysis: AnalysisPayload | null;
  failureMessage: string | null;
  type: 'Pemasukan' | 'Pengeluaran';
};

// =====================================================
// HELPERS
// =====================================================

function readAnalysisPayload(
  result: Record<string, unknown>,
): AnalysisPayload | null {
  const value = result.analysis;

  if (value && typeof value === 'object') {
    return value as AnalysisPayload;
  }

  return null;
}

function formatAmount(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Tidak terbaca';
  }

  return `Rp${value.toLocaleString('id-ID')}`;
}

function getAIStatusLabel(status: AIStatus): string {
  switch (status) {
    case 'suspected_anomaly':
      return 'Terindikasi Anomali';

    case 'needs_review':
      return 'Perlu Ditinjau';

    case 'analysis_failed':
      return 'Analisis Gagal';

    default:
      return 'Normal';
  }
}

function getSeverityLabel(severity?: string): string {
  switch (severity) {
    case 'high':
      return 'TINGGI';

    case 'medium':
      return 'SEDANG';

    default:
      return 'PERINGATAN';
  }
}

function DetailLine({
  label,
  value,
  dark,
}: {
  label: string;
  value: string;
  dark: boolean;
}) {
  return (
    <View style={styles.detailLine}>
      <Text style={[styles.detailLabel, dark && styles.subtitleDark]}>
        {label}
      </Text>

      <Text style={[styles.detailValue, dark && styles.textDark]}>
        {value}
      </Text>
    </View>
  );
}

// =====================================================
// MAIN SCREEN
// =====================================================

export default function DeteksiAnomaliScreen() {
  const {
    transactions,
    transactionAnalyses,
    anomalyStatuses: statuses,
    setAnomalyStatus,
  } = useFinance();

  const { colorScheme } = useAppTheme();
  const isDarkMode = colorScheme === 'dark';

  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  // Membaca hasil analisis AI dari Finance Context.
  const anomalyList = useMemo<AnomalyTransaction[]>(() => {
    return transactions.flatMap((transaction) => {
      const savedAnalysis = transactionAnalyses[transaction.id];

      // Transaksi tanpa hasil analisis tidak dianggap normal
      // dan tidak dimasukkan ke daftar anomali.
      if (!savedAnalysis) {
        return [];
      }

      const aiStatus = savedAnalysis.status;

      // Transaksi normal tidak ditampilkan.
      if (aiStatus === 'normal') {
        return [];
      }

      if (
        aiStatus !== 'needs_review' &&
        aiStatus !== 'suspected_anomaly' &&
        aiStatus !== 'analysis_failed'
      ) {
        return [];
      }

      const analysis = readAnalysisPayload(
        savedAnalysis.result,
      );

      const failureMessage =
        typeof savedAnalysis.result.message === 'string'
          ? savedAnalysis.result.message
          : null;

      let title = 'Perlu Ditinjau';

      if (aiStatus === 'suspected_anomaly') {
        title = 'Terindikasi Anomali';
      } else if (aiStatus === 'analysis_failed') {
        title = 'Analisis AI Gagal';
      }

      return [
        {
          id: transaction.id,
          title,
          amount: transaction.amount,
          date: transaction.date,
          source: transaction.source,
          aiStatus,
          reviewStatus:
            statuses[transaction.id] ?? 'Perlu Ditinjau',
          analysis,
          failureMessage,
          type: transaction.type,
        },
      ];
    });
  }, [transactions, transactionAnalyses, statuses]);

  const anomalyCount = anomalyList.filter(
    (item) => item.aiStatus === 'suspected_anomaly',
  ).length;

  const reviewCount = anomalyList.filter(
    (item) => item.aiStatus === 'needs_review',
  ).length;

  const failedCount = anomalyList.filter(
    (item) => item.aiStatus === 'analysis_failed',
  ).length;

  // =====================================================
  // EXPAND DETAIL
  // =====================================================

  const toggleDetail = (id: string) => {
    setExpandedIds((previous) =>
      previous.includes(id)
        ? previous.filter((itemId) => itemId !== id)
        : [...previous, id],
    );
  };

  // =====================================================
  // ADMIN VALIDATION STATUS
  // =====================================================

  const handleStatusChange = (id: string) => {
    const current = statuses[id] ?? 'Perlu Ditinjau';

    let next: AnomalyStatus;

    if (current === 'Perlu Ditinjau') {
      next = 'Terkonfirmasi';
    } else if (current === 'Terkonfirmasi') {
      next = 'Tidak terbukti anomali';
    } else {
      next = 'Perlu Ditinjau';
    }

    setAnomalyStatus(id, next);
  };

  // =====================================================
  // RENDER TRANSACTION
  // =====================================================

  const renderAnomalyItem = ({
    item,
  }: {
    item: AnomalyTransaction;
  }) => {
    const expanded = expandedIds.includes(item.id);

    const flags = item.analysis?.flags ?? [];
    const evidence = item.analysis?.evidence;
    const machineLearning = item.analysis?.machine_learning;
    const matching = item.analysis?.matching;

    const amountMismatch = flags.find(
      (flag) => flag.code === 'AMOUNT_MISMATCH',
    );

    const badgeStyle =
      item.aiStatus === 'suspected_anomaly'
        ? styles.aiBadgeDanger
        : item.aiStatus === 'analysis_failed'
          ? styles.aiBadgeFailed
          : styles.aiBadgeWarning;

    return (
      <View
        style={[
          styles.cardItem,
          isDarkMode && styles.cardItemDark,
        ]}
      >
        {/* AREA DETAIL TRANSAKSI */}
        <Pressable
          onPress={() => toggleDetail(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Lihat detail ${item.title}`}
          accessibilityState={{ expanded }}
          style={({ pressed }) => [
            styles.cardContent,
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={styles.cardTopRow}>
            <Text
              style={[
                styles.cardTitle,
                isDarkMode && styles.textDark,
              ]}
            >
              {item.title}
            </Text>

            <View style={[styles.aiBadge, badgeStyle]}>
              <Text style={styles.aiBadgeText}>
                {getAIStatusLabel(item.aiStatus)}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.cardAmount,
              isDarkMode && styles.textDark,
            ]}
          >
            {formatAmount(item.amount)}
          </Text>

          <Text
            style={[
              styles.cardDate,
              isDarkMode && styles.subtitleDark,
            ]}
          >
            {item.date}
          </Text>

          <Text
            style={[
              styles.cardSource,
              isDarkMode && styles.subtitleDark,
            ]}
          >
            {item.source} · {item.type}
          </Text>

          <View style={styles.expandHint}>
            <Text
              style={[
                styles.detailHint,
                isDarkMode && styles.subtitleDark,
              ]}
            >
              {expanded ? 'Tutup detail' : 'Ketuk untuk melihat detail'}
            </Text>

            <Ionicons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={isDarkMode ? '#CBD5E1' : '#788191'}
            />
          </View>

          {/* DETAIL ANALISIS AI */}
          {expanded && (
            <View style={styles.expandedContent}>
              <View style={styles.sectionDivider} />

              <Text
                style={[
                  styles.sectionTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Informasi Transaksi
              </Text>

              <DetailLine
                label="Nominal dicatat"
                value={formatAmount(item.amount)}
                dark={isDarkMode}
              />

              <DetailLine
                label="Sumber"
                value={item.source || '-'}
                dark={isDarkMode}
              />

              {/* PERBANDINGAN BUKTI */}
              <Text
                style={[
                  styles.sectionTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Hasil Pencocokan Bukti
              </Text>

              <DetailLine
                label="Nominal pada bukti"
                value={formatAmount(evidence?.amount)}
                dark={isDarkMode}
              />

              <DetailLine
                label="Tanggal pada bukti"
                value={evidence?.transaction_date || 'Tidak terbaca'}
                dark={isDarkMode}
              />

              {amountMismatch?.difference !== undefined && (
                <DetailLine
                  label="Selisih nominal"
                  value={formatAmount(amountMismatch.difference)}
                  dark={isDarkMode}
                />
              )}

              <DetailLine
                label="Platform"
                value={evidence?.platform || '-'}
                dark={isDarkMode}
              />

              <DetailLine
                label="Merchant / Penerima"
                value={
                  evidence?.merchant ||
                  evidence?.recipient ||
                  '-'
                }
                dark={isDarkMode}
              />

              <DetailLine
                label="Waktu transaksi"
                value={evidence?.transaction_time || '-'}
                dark={isDarkMode}
              />

              <DetailLine
                label="Status pembayaran"
                value={evidence?.status || 'Tidak ditampilkan'}
                dark={isDarkMode}
              />

              <DetailLine
                label="OCR Confidence"
                value={
                  typeof evidence?.ocr_confidence === 'number'
                    ? `${evidence.ocr_confidence.toFixed(2)}%`
                    : 'Tidak tersedia'
                }
                dark={isDarkMode}
              />

              <DetailLine
                label="ID transaksi bukti"
                value={evidence?.transaction_id || '-'}
                dark={isDarkMode}
              />

              {/* MATCHING CHECKS */}
              <Text
                style={[
                  styles.sectionTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Pemeriksaan Sistem
              </Text>

              <DetailLine
                label="Pencocokan nominal"
                value={matching?.checks?.amount || '-'}
                dark={isDarkMode}
              />

              <DetailLine
                label="Pencocokan tanggal"
                value={matching?.checks?.date || '-'}
                dark={isDarkMode}
              />

              <DetailLine
                label="Arah transaksi"
                value={matching?.checks?.direction || '-'}
                dark={isDarkMode}
              />

              <DetailLine
                label="Duplikasi ID bukti"
                value={
                  matching?.checks?.duplicate_transaction_id
                    ? 'Terdeteksi'
                    : 'Tidak terdeteksi'
                }
                dark={isDarkMode}
              />

              {/* MACHINE LEARNING */}
              <Text
                style={[
                  styles.sectionTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Hasil Machine Learning
              </Text>

              {machineLearning?.applicable ? (
                <>
                  <DetailLine
                    label="Isolation Forest"
                    value={
                      machineLearning.is_anomaly
                        ? 'Terindikasi outlier'
                        : 'Tidak terindikasi outlier'
                    }
                    dark={isDarkMode}
                  />

                  <DetailLine
                    label="Prediction"
                    value={String(machineLearning.prediction)}
                    dark={isDarkMode}
                  />

                  <DetailLine
                    label="Decision Score"
                    value={
                      typeof machineLearning.decision_score === 'number'
                        ? machineLearning.decision_score.toFixed(6)
                        : '-'
                    }
                    dark={isDarkMode}
                  />
                </>
              ) : (
                <Text
                  style={[
                    styles.noAnalysisText,
                    isDarkMode && styles.subtitleDark,
                  ]}
                >
                  Model Machine Learning tidak diterapkan pada transaksi ini.
                </Text>
              )}

              {/* FLAGS */}
              <Text
                style={[
                  styles.sectionTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Alasan Deteksi AI
              </Text>

              {flags.length > 0 ? (
                flags.map((flag, index) => (
                  <View
                    key={`${flag.code ?? 'flag'}-${index}`}
                    style={[
                      styles.flagCard,
                      flag.severity === 'high'
                        ? styles.flagHigh
                        : flag.severity === 'medium'
                          ? styles.flagMedium
                          : styles.flagWarning,
                    ]}
                  >
                    <View style={styles.flagHeader}>
                      <Text style={styles.flagCode}>
                        {flag.code || 'DETECTION_FLAG'}
                      </Text>

                      <Text style={styles.flagSeverity}>
                        {getSeverityLabel(flag.severity)}
                      </Text>
                    </View>

                    <Text style={styles.flagMessage}>
                      {flag.message || 'Indikasi perlu diperiksa.'}
                    </Text>
                  </View>
                ))
              ) : item.aiStatus === 'analysis_failed' ? (
                <Text style={styles.noAnalysisText}>
                  {item.failureMessage ||
                    'Analisis AI belum berhasil dilakukan.'}
                </Text>
              ) : (
                <Text
                  style={[
                    styles.noAnalysisText,
                    isDarkMode && styles.subtitleDark,
                  ]}
                >
                  Tidak ada rincian flag yang tersedia.
                </Text>
              )}
            </View>
          )}
        </Pressable>

        {/* STATUS VALIDASI BENDAHARA */}
        <View style={styles.validationContainer}>
          <View style={styles.validationInfo}>
            <Text
              style={[
                styles.validationLabel,
                isDarkMode && styles.subtitleDark,
              ]}
            >
              Validasi Bendahara
            </Text>

            <Text
              style={[
                styles.validationValue,
                isDarkMode && styles.textDark,
              ]}
            >
              {item.reviewStatus}
            </Text>
          </View>

          <Pressable
            style={[
              styles.statusButton,
              item.reviewStatus === 'Terkonfirmasi' &&
                styles.statusConfirmed,
              item.reviewStatus === 'Tidak terbukti anomali' &&
                styles.statusRejected,
            ]}
            onPress={() => handleStatusChange(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`Ubah status validasi ${item.title}`}
          >
            <Text
              style={[
                styles.statusButtonText,
                item.reviewStatus === 'Terkonfirmasi' &&
                  styles.statusConfirmedText,
                item.reviewStatus === 'Tidak terbukti anomali' &&
                  styles.statusRejectedText,
              ]}
            >
              Ubah Status
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  // =====================================================
  // SCREEN
  // =====================================================

  return (
    <SafeAreaView
      style={[
        styles.container,
        isDarkMode && styles.containerDark,
      ]}
    >
      <Header />

      <FlatList
        data={anomalyList}
        keyExtractor={(item) => item.id}
        renderItem={renderAnomalyItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.subheader}>
              <Text
                style={[
                  styles.pageTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Deteksi Anomali
              </Text>
            </View>

            <View style={styles.summaryContainer}>
              <View style={styles.summaryCard}>
                <Ionicons
                  name="swap-horizontal-outline"
                  size={22}
                  color="#D5B05F"
                />

                <Text style={styles.summaryCardLabel}>
                  Total Transaksi
                </Text>

                <Text style={styles.summaryCardValue}>
                  {transactions.length}
                </Text>
              </View>

              <View style={styles.summaryCard}>
                <Ionicons
                  name="warning-outline"
                  size={22}
                  color="#D5B05F"
                />

                <Text style={styles.summaryCardLabel}>
                  Anomali Terdeteksi
                </Text>

                <Text style={styles.summaryCardValue}>
                  {anomalyCount}
                </Text>
              </View>
            </View>

            <View style={styles.additionalSummary}>
              <Text
                style={[
                  styles.additionalSummaryText,
                  isDarkMode && styles.subtitleDark,
                ]}
              >
                Perlu ditinjau: {reviewCount} · Analisis gagal: {failedCount}
              </Text>
            </View>

            <View style={styles.listHeader}>
              <Text
                style={[
                  styles.listTitle,
                  isDarkMode && styles.textDark,
                ]}
              >
                Daftar Transaksi yang Perlu Diperiksa
              </Text>

              <Text
                style={[
                  styles.listSubtitle,
                  isDarkMode && styles.subtitleDark,
                ]}
              >
                Daftar ini berdasarkan hasil pemeriksaan AI.
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyContainer,
              isDarkMode && styles.emptyContainerDark,
            ]}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={36}
              color="#369C82"
            />

            <Text
              style={[
                styles.emptyTitle,
                isDarkMode && styles.textDark,
              ]}
            >
              Tidak ada transaksi yang perlu diperiksa
            </Text>

            <Text
              style={[
                styles.emptyText,
                isDarkMode && styles.subtitleDark,
              ]}
            >
              Tidak ditemukan transaksi dengan status needs_review,
              suspected_anomaly, atau analysis_failed.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F4F1',
    paddingTop: 48,
  },

  containerDark: {
    backgroundColor: '#111827',
  },

  textDark: {
    color: '#F8FAFC',
  },

  subtitleDark: {
    color: '#CBD5E1',
  },

  subheader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 14,
    marginBottom: 14,
  },

  pageTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0B1B3F',
  },

  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    gap: 12,
    marginBottom: 8,
  },

  summaryCard: {
    flex: 1,
    minHeight: 100,
    backgroundColor: '#0B1B3F',
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  summaryCardLabel: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 8,
  },

  summaryCardValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },

  additionalSummary: {
    paddingHorizontal: 18,
    marginBottom: 14,
  },

  additionalSummaryText: {
    fontSize: 11,
    color: '#64748B',
  },

  listHeader: {
    paddingHorizontal: 18,
    marginTop: 2,
    marginBottom: 10,
  },

  listTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B1B3F',
  },

  listSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },

  listContainer: {
    paddingBottom: 30,
    flexGrow: 1,
  },

  cardItem: {
    marginHorizontal: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E2',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },

  cardItemDark: {
    backgroundColor: '#334155',
    borderColor: '#475569',
  },

  cardContent: {
    width: '100%',
  },

  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },

  cardTitle: {
    flex: 1,
    color: '#0B1B3F',
    fontSize: 13,
    fontWeight: '700',
  },

  aiBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },

  aiBadgeDanger: {
    backgroundColor: '#FEE2E2',
  },

  aiBadgeWarning: {
    backgroundColor: '#FEF3C7',
  },

  aiBadgeFailed: {
    backgroundColor: '#E2E8F0',
  },

  aiBadgeText: {
    color: '#334155',
    fontSize: 9,
    fontWeight: '800',
  },

  cardAmount: {
    color: '#0B1B3F',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 4,
  },

  cardDate: {
    color: '#64748B',
    fontSize: 11,
  },

  cardSource: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 3,
  },

  expandHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },

  detailHint: {
    color: '#788191',
    fontSize: 10,
  },

  expandedContent: {
    marginTop: 12,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: 12,
  },

  sectionTitle: {
    color: '#0B1B3F',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 8,
  },

  detailLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },

  detailLabel: {
    color: '#64748B',
    fontSize: 11,
    flex: 1,
  },

  detailValue: {
    color: '#0B1B3F',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },

  noAnalysisText: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 18,
  },

  flagCard: {
    borderRadius: 9,
    padding: 10,
    marginBottom: 8,
    borderLeftWidth: 3,
  },

  flagHigh: {
    backgroundColor: '#FEF2F2',
    borderLeftColor: '#DC2626',
  },

  flagMedium: {
    backgroundColor: '#FFF7ED',
    borderLeftColor: '#EA580C',
  },

  flagWarning: {
    backgroundColor: '#FFFBEB',
    borderLeftColor: '#D97706',
  },

  flagHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 5,
  },

  flagCode: {
    color: '#334155',
    fontSize: 10,
    fontWeight: '800',
    flex: 1,
  },

  flagSeverity: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
  },

  flagMessage: {
    color: '#334155',
    fontSize: 11,
    lineHeight: 17,
  },

  validationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
    gap: 12,
  },

  validationInfo: {
    flex: 1,
  },

  validationLabel: {
    color: '#64748B',
    fontSize: 10,
  },

  validationValue: {
    color: '#0B1B3F',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },

  statusButton: {
    backgroundColor: '#F3EAD3',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusConfirmed: {
    backgroundColor: '#DCFCE7',
  },

  statusRejected: {
    backgroundColor: '#F1F5F9',
  },

  statusButtonText: {
    color: '#9A762C',
    fontSize: 10,
    fontWeight: '800',
  },

  statusConfirmedText: {
    color: '#166534',
  },

  statusRejectedText: {
    color: '#475569',
  },

  emptyContainer: {
    padding: 24,
    marginHorizontal: 18,
    marginTop: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },

  emptyContainerDark: {
    backgroundColor: '#1F2937',
  },

  emptyTitle: {
    color: '#102A63',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyText: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 4,
  },
});
