import type {
  AIHistoryTransaction,
  AnalysisFlag,
  MatchingResult,
  ParsedEvidence,
  TransactionPayload,
} from './types';

function normalizeAmountCents(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return null;
  return Math.round(numeric * 100);
}

function normalizeDatePrefix(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return String(value).slice(0, 10);
}

function normalizeType(value: unknown): 'income' | 'expense' | null {
  const aliases: Record<string, 'income' | 'expense'> = {
    pemasukan: 'income',
    pengeluaran: 'expense',
    income: 'income',
    expense: 'expense',
  };
  return aliases[String(value ?? '').toLowerCase().trim()] ?? null;
}

function normalizeTransactionId(value: unknown): string | null {
  if (!value) return null;
  const cleaned = String(value).replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  return cleaned || null;
}

/**
 * Mencocokkan data transaksi yang dicatat bendahara dengan hasil parsing bukti OCR.
 * Menjaga kesesuaian 1:1 dengan `match_transaction` pada `ai_backend/app/detection/matching.py`.
 */
export function matchTransaction(
  transaction: TransactionPayload,
  evidence: ParsedEvidence,
  history: AIHistoryTransaction[] = [],
  verifyAccountDirection = false,
): MatchingResult {
  const flags: AnalysisFlag[] = [];

  const transactionAmountCents = normalizeAmountCents(transaction.amount);
  const evidenceAmountCents = normalizeAmountCents(evidence.amount);
  const transactionDate = normalizeDatePrefix(transaction.transaction_date);
  const evidenceDate = normalizeDatePrefix(evidence.transaction_date);
  const transactionType = normalizeType(transaction.transaction_type);
  const balanceDirection = evidence.balance_direction;
  const evidenceStatus = evidence.status ?? 'not_shown';
  const evidenceId = normalizeTransactionId(evidence.transaction_id);
  const confidence = evidence.ocr_confidence;

  // 1. Pencocokan nominal
  let amountStatus: 'match' | 'mismatch' | 'not_detected';
  if (evidenceAmountCents === null) {
    amountStatus = 'not_detected';
    flags.push({
      code: 'AMOUNT_NOT_DETECTED',
      severity: 'warning',
      message: 'Nominal pada bukti tidak berhasil dibaca.',
    });
  } else if (transactionAmountCents !== evidenceAmountCents) {
    amountStatus = 'mismatch';
    const difference =
      Math.abs((transactionAmountCents ?? 0) - evidenceAmountCents) / 100;
    flags.push({
      code: 'AMOUNT_MISMATCH',
      severity: 'high',
      message: 'Nominal pada bukti berbeda dengan nominal transaksi.',
      difference,
    });
  } else {
    amountStatus = 'match';
  }

  // 2. Pencocokan tanggal
  let dateStatus: 'match' | 'mismatch' | 'not_detected';
  if (evidenceDate === null) {
    dateStatus = 'not_detected';
    flags.push({
      code: 'DATE_NOT_DETECTED',
      severity: 'warning',
      message: 'Tanggal pada bukti tidak berhasil dibaca.',
    });
  } else if (transactionDate !== evidenceDate) {
    dateStatus = 'mismatch';
    flags.push({
      code: 'DATE_MISMATCH',
      severity: 'medium',
      message:
        'Tanggal bukti berbeda dengan tanggal transaksi yang dicatat.',
    });
  } else {
    dateStatus = 'match';
  }

  // 3. Pencocokan arah transaksi
  const expectedDirection: 'incoming' | 'outgoing' | null =
    transactionType === 'income'
      ? 'incoming'
      : transactionType === 'expense'
        ? 'outgoing'
        : null;

  let directionStatus: 'match' | 'mismatch' | 'not_verified';
  if (
    !verifyAccountDirection ||
    !expectedDirection ||
    (balanceDirection !== 'incoming' && balanceDirection !== 'outgoing')
  ) {
    directionStatus = 'not_verified';
  } else if (expectedDirection === balanceDirection) {
    directionStatus = 'match';
  } else {
    directionStatus = 'mismatch';
    flags.push({
      code: 'DIRECTION_MISMATCH',
      severity: 'high',
      message:
        'Arah transaksi pada bukti tidak sesuai dengan jenis transaksi yang dicatat.',
    });
  }

  // 4. Pemeriksaan status pembayaran
  if (evidenceStatus === 'failed') {
    flags.push({
      code: 'PAYMENT_FAILED',
      severity: 'high',
      message: 'Bukti menunjukkan transaksi gagal.',
    });
  } else if (evidenceStatus === 'pending') {
    flags.push({
      code: 'PAYMENT_PENDING',
      severity: 'medium',
      message: 'Status transaksi masih dalam proses.',
    });
  } else if (evidenceStatus === 'not_shown') {
    flags.push({
      code: 'PAYMENT_STATUS_NOT_SHOWN',
      severity: 'warning',
      message:
        'Status keberhasilan transaksi tidak terlihat pada bukti dan perlu diverifikasi secara manual.',
    });
  }

  // 5. Pemeriksaan ID transaksi ganda
  let duplicateId = false;
  let matchedHistory: AIHistoryTransaction | null = null;

  if (evidenceId) {
    for (const item of history) {
      const existingId = normalizeTransactionId(item.evidence_transaction_id);
      if (existingId && evidenceId === existingId) {
        duplicateId = true;
        matchedHistory = item;
        flags.push({
          code: 'DUPLICATE_EVIDENCE_ID',
          severity: 'high',
          message: 'ID transaksi pada bukti pernah digunakan sebelumnya.',
        });
        break;
      }
    }
  }

  // 6. Pemeriksaan OCR confidence
  const lowConfidence = confidence !== null && Number(confidence) < 60;
  if (lowConfidence) {
    flags.push({
      code: 'LOW_OCR_CONFIDENCE',
      severity: 'warning',
      message: 'Hasil pembacaan OCR memiliki confidence rendah.',
    });
  }

  // 7. Status akhir matching
  const severeCodes = new Set([
    'AMOUNT_MISMATCH',
    'DIRECTION_MISMATCH',
    'PAYMENT_FAILED',
    'DUPLICATE_EVIDENCE_ID',
  ]);

  const hasSevereAnomaly = flags.some((flag) => severeCodes.has(flag.code));

  const hasReviewFlag =
    amountStatus !== 'match' ||
    dateStatus !== 'match' ||
    directionStatus === 'mismatch' ||
    evidenceStatus === 'pending' ||
    evidenceStatus === 'not_shown' ||
    lowConfidence;

  let status: 'normal' | 'needs_review' | 'suspected_anomaly';
  if (hasSevereAnomaly) {
    status = 'suspected_anomaly';
  } else if (hasReviewFlag) {
    status = 'needs_review';
  } else {
    status = 'normal';
  }

  return {
    status,
    checks: {
      amount: amountStatus,
      date: dateStatus,
      direction: directionStatus,
      evidence_status: evidenceStatus,
      duplicate_transaction_id: duplicateId,
    },
    comparison: {
      input_amount:
        transactionAmountCents !== null ? transactionAmountCents / 100 : null,
      evidence_amount:
        evidenceAmountCents !== null ? evidenceAmountCents / 100 : null,
      input_date: transactionDate,
      evidence_date: evidenceDate,
      expected_direction: expectedDirection,
      evidence_direction: balanceDirection,
    },
    matched_history: matchedHistory,
    flags,
  };
}
