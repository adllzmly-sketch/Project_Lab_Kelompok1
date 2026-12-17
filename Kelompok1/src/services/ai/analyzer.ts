import { checkDuplicateTransaction } from './duplicate';
import { matchTransaction } from './matching';
import { parseTransactionText } from './parser';
import type {
  AIAnalysisPayload,
  AIHistoryTransaction,
  DocumentExtractionResult,
  MLPredictionResult,
  TransactionPayload,
} from './types';

export type AnomalyPredictor = (
  transaction: TransactionPayload,
) => Promise<MLPredictionResult> | MLPredictionResult;

/**
 * Menggabungkan OCR parser, rule-based matching, duplicate detection, dan prediksi ML.
 * Menjaga kesesuaian struktur dan logika dengan `ai_backend/app/services/analyzer.py`.
 */
export async function analyzeTransactionOffline(
  transaction: TransactionPayload,
  documentResult: DocumentExtractionResult,
  history: AIHistoryTransaction[],
  predictAnomaly: AnomalyPredictor,
): Promise<AIAnalysisPayload> {
  const evidence = parseTransactionText(
    documentResult.text,
    documentResult.ocr_confidence ?? null,
  );

  const matchingResult = matchTransaction(transaction, evidence, history);
  const duplicateResult = checkDuplicateTransaction(transaction, history);
  const mlResult = await predictAnomaly(transaction);

  const flags = [...matchingResult.flags];
  let status: AIAnalysisPayload['status'] = matchingResult.status;

  if (duplicateResult.is_duplicate) {
    flags.push({
      code: 'POSSIBLE_DUPLICATE_TRANSACTION',
      severity: 'medium',
      message:
        'Ditemukan transaksi dengan karakteristik yang sama pada histori. Perlu verifikasi manual.',
    });

    if (status === 'normal') {
      status = 'needs_review';
    }
  }

  if (evidence.needs_review) {
    if (status === 'normal') {
      status = 'needs_review';
    }

    for (const warning of evidence.warnings) {
      flags.push({
        code: 'DOCUMENT_REVIEW',
        severity: 'warning',
        message: warning,
      });
    }
  }

  if (mlResult.available && mlResult.is_anomaly) {
    flags.push({
      code: 'ML_ANOMALY',
      severity: 'medium',
      message:
        'Isolation Forest mendeteksi transaksi yang berbeda dari pola historis.',
    });

    if (status === 'normal') {
      status = 'needs_review';
    }
  }

  return {
    transaction_id: transaction.transaction_id,
    status,
    transaction,
    evidence,
    matching: matchingResult,
    duplicate_detection: duplicateResult,
    machine_learning: mlResult,
    flags,
  };
}
