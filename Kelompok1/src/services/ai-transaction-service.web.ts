import { Platform } from 'react-native';
import { fetch as expoFetch } from 'expo/fetch';

import {
  getFileDetails,
  normalizeDateForAI,
  readProof,
  type AIAnalysisResponse,
  type AIAnalysisStatus,
  type AIHistoryTransaction,
  type AITransactionInput,
} from './ai/shared';

export { normalizeDateForAI };
export type { AIAnalysisResponse, AIAnalysisStatus, AIHistoryTransaction, AITransactionInput };

const AI_API_BASE_URL = (
  Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_AI_API_URL_WEB
    : process.env.EXPO_PUBLIC_AI_API_URL_NATIVE
)?.replace(/\/+$/, '');

export async function requestTransactionAnalysis(
  input: AITransactionInput,
): Promise<AIAnalysisResponse> {
  if (!AI_API_BASE_URL) {
    throw new Error(
      'Alamat backend AI belum dikonfigurasi untuk platform ini.',
    );
  }

  const evidence = readProof(input.proof);

  if (!evidence.uri) {
    throw new Error('Bukti transaksi tidak ditemukan.');
  }

  const transactionPayload = {
    transaction_id: input.transactionId,
    transaction_date: normalizeDateForAI(input.date),
    transaction_type: input.type === 'Pemasukan' ? 'income' : 'expense',
    amount: input.amount,
    category: input.category?.trim() || 'other',
    source: input.source.trim() || null,
    description: input.description.trim() || null,
  };

  const formData = new FormData();
  formData.append('transaction_json', JSON.stringify(transactionPayload));
  formData.append('history_json', JSON.stringify(input.history));

  const fileResponse = await fetch(evidence.uri);
  if (!fileResponse.ok) {
    throw new Error('Gagal membaca file bukti transaksi.');
  }

  const blob = await fileResponse.blob();
  const fileDetails = getFileDetails(evidence, blob.type);

  console.log('[EXPO WEB UPLOAD DEBUG]', {
    fileName: fileDetails.name,
    mimeType: fileDetails.type,
    blobSize: blob.size,
  });

  formData.append('file', blob, fileDetails.name);

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, 60000);

  try {
    const response = await expoFetch(
      `${AI_API_BASE_URL}/api/v1/transactions/analyze`,
      {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      },
    );

    const rawBody = await response.text();
    let payload: any = null;

    if (rawBody) {
      try {
        payload = JSON.parse(rawBody);
      } catch {
        throw new Error(
          `Respons backend tidak valid (HTTP ${response.status}).`,
        );
      }
    }

    if (!response.ok) {
      throw new Error(payload?.detail || `HTTP Error ${response.status}`);
    }

    if (!payload?.success || !payload?.analysis) {
      throw new Error('Format respons analisis dari backend tidak valid.');
    }

    return payload as AIAnalysisResponse;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('Waktu pemeriksaan AI habis. Periksa koneksi backend.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
