import { normalizeTransactionType } from './features';
import type { AIHistoryTransaction, DuplicateDetectionResult } from './types';

function normalizeSource(value: string | null | undefined): string {
  if (!value) return '';
  return String(value).toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Memeriksa potensi duplikasi transaksi terhadap histori SQLite.
 * Menjaga kesesuaian aturan dengan `check_duplicate` pada `ai_backend/app/detection/rules.py`.
 */
export function checkDuplicateTransaction(
  transaction: {
    transaction_date: string;
    transaction_type: string;
    amount: number;
    source?: string | null;
  },
  history: AIHistoryTransaction[],
): DuplicateDetectionResult {
  const txDate = String(transaction.transaction_date);
  const txType = normalizeTransactionType(transaction.transaction_type);
  const txAmount = Math.round(Number(transaction.amount) * 100) / 100;
  const txSource = normalizeSource(transaction.source);

  for (const existing of history) {
    const existingDate = String(existing.transaction_date);
    const existingType = normalizeTransactionType(existing.transaction_type);
    const existingAmount = Math.round(Number(existing.amount) * 100) / 100;
    const existingSource = normalizeSource(existing.source);

    const sameCore =
      txDate === existingDate &&
      txType === existingType &&
      txAmount === existingAmount;

    const sameSource =
      !txSource || !existingSource || txSource === existingSource;

    if (sameCore && sameSource) {
      return {
        is_duplicate: true,
        matched_transaction: existing,
        reason:
          'Ditemukan transaksi dengan tanggal, jenis, dan nominal sama.',
      };
    }
  }

  return {
    is_duplicate: false,
    matched_transaction: null,
    reason: null,
  };
}
