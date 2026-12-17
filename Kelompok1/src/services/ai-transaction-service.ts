/**
 * Entrypoint default TypeScript & fallback untuk layanan analisis AI transaksi.
 * Metro akan otomatis memilih `ai-transaction-service.native.ts` pada Android/iOS
 * dan `ai-transaction-service.web.ts` pada Web.
 */
export {
  normalizeDateForAI,
  requestTransactionAnalysis,
  type AIAnalysisResponse,
  type AIAnalysisStatus,
  type AIHistoryTransaction,
  type AITransactionInput,
} from './ai-transaction-service.web';
