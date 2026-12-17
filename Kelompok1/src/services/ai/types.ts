export type AIHistoryTransaction = {
  transaction_date: string;
  transaction_type: 'income' | 'expense';
  amount: number;
  category: string;
  source: string | null;
  evidence_transaction_id: string | null;
};

export type AITransactionInput = {
  transactionId: string;
  date: string;
  type: 'Pemasukan' | 'Pengeluaran';
  amount: number;
  category?: string;
  source: string;
  description: string;
  proof: string;
  history: AIHistoryTransaction[];
};

export type AIAnalysisStatus =
  | 'normal'
  | 'needs_review'
  | 'suspected_anomaly'
  | 'analysis_failed';

export type TransactionPayload = {
  transaction_id: string | null;
  transaction_date: string;
  transaction_type: 'income' | 'expense';
  amount: number;
  category: string;
  source: string | null;
  description: string | null;
};

export type DocumentExtractionResult = {
  text: string;
  ocr_used: boolean;
  ocr_confidence: number | null;
  file_type: 'image' | 'pdf' | 'docx' | 'excel';
};

export type ParsedEvidence = {
  platform: string;
  activity: string;
  status: 'completed' | 'pending' | 'failed' | 'not_shown';
  transaction_date: string | null;
  transaction_time: string | null;
  amount: number | null;
  sender: string | null;
  recipient: string | null;
  merchant: string | null;
  payment_method: string | null;
  transaction_id: string | null;
  balance_direction: 'incoming' | 'outgoing' | 'undetermined';
  ocr_confidence: number | null;
  needs_review: boolean;
  warnings: string[];
};

export type AnalysisFlag = {
  code: string;
  severity: 'high' | 'medium' | 'warning';
  message: string;
  difference?: number;
};

export type MatchingResult = {
  status: 'normal' | 'needs_review' | 'suspected_anomaly';
  checks: {
    amount: 'match' | 'mismatch' | 'not_detected';
    date: 'match' | 'mismatch' | 'not_detected';
    direction: 'match' | 'mismatch' | 'not_verified';
    evidence_status: string;
    duplicate_transaction_id: boolean;
  };
  comparison: {
    input_amount: number | null;
    evidence_amount: number | null;
    input_date: string | null;
    evidence_date: string | null;
    expected_direction: 'incoming' | 'outgoing' | null;
    evidence_direction: string | null;
  };
  matched_history: AIHistoryTransaction | null;
  flags: AnalysisFlag[];
};

export type DuplicateDetectionResult = {
  is_duplicate: boolean;
  matched_transaction: AIHistoryTransaction | null;
  reason: string | null;
};

export type MLPredictionResult = {
  available: boolean;
  applicable: boolean;
  prediction: number | null;
  is_anomaly: boolean | null;
  decision_score: number | null;
  message: string;
};

export type AIAnalysisPayload = {
  transaction_id: string | null;
  status: AIAnalysisStatus | string;
  transaction: TransactionPayload;
  evidence: ParsedEvidence;
  matching: MatchingResult;
  duplicate_detection: DuplicateDetectionResult;
  machine_learning: MLPredictionResult;
  flags: AnalysisFlag[];
  [key: string]: unknown;
};

export type AIAnalysisResponse = {
  success: boolean;
  analysis: AIAnalysisPayload;
};
