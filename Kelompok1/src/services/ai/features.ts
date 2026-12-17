/**
 * Ekstraksi fitur baseline Machine Learning untuk transaksi pengeluaran.
 * Menjaga kesesuaian 1:1 dengan `ai_backend/app/detection/features.py`.
 */

export function normalizeTransactionType(value: unknown): string {
  const normalized = String(value ?? '').trim().toLowerCase();
  const aliases: Record<string, string> = {
    pengeluaran: 'expense',
    pemasukan: 'income',
  };
  return aliases[normalized] ?? normalized;
}

/**
 * Menghasilkan fitur `log_amount = ln(1 + amount)` untuk transaksi pengeluaran valid.
 * Mengembalikan `null` jika transaksi bukan pengeluaran atau nominal tidak valid.
 */
export function buildExpenseLogAmountFeature(transaction: {
  transaction_type?: unknown;
  amount?: unknown;
}): number | null {
  const transactionType = normalizeTransactionType(
    transaction.transaction_type ?? 'expense',
  );

  if (transactionType !== 'expense') {
    return null;
  }

  const amount = Number(transaction.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  return Math.log1p(amount);
}
