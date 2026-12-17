import { Platform } from 'react-native';
import { File as ExpoFile } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';

import { analyzeTransactionOffline } from './ai/analyzer';
import { extractDocumentOnDevice } from './ai/ocr.native';
import { predictAnomalyWithTflite } from './ai/tflite-model.native';
import {
  getFileDetails,
  normalizeDateForAI,
  readProof,
  type AIAnalysisResponse,
  type AIAnalysisStatus,
  type AIHistoryTransaction,
  type AITransactionInput,
  type TransactionPayload,
} from './ai/shared';

export { normalizeDateForAI };
export type { AIAnalysisResponse, AIAnalysisStatus, AIHistoryTransaction, AITransactionInput };

const AI_API_BASE_URL = process.env.EXPO_PUBLIC_AI_API_URL_NATIVE?.replace(
  /\/+$/,
  '',
);

async function requestTransactionAnalysisViaServer(
  input: AITransactionInput,
  transactionPayload: TransactionPayload,
  evidence: { uri: string; name?: string; mimeType?: string },
): Promise<AIAnalysisResponse> {
  if (!AI_API_BASE_URL) {
    throw new Error(
      'Alamat backend AI belum dikonfigurasi untuk platform ini.',
    );
  }

  const formData = new FormData();
  formData.append('transaction_json', JSON.stringify(transactionPayload));
  formData.append('history_json', JSON.stringify(input.history));

  const fileDetails = getFileDetails(evidence);
  const nativeFile = new ExpoFile(evidence.uri);

  if (!nativeFile.exists) {
    throw new Error(
      'File bukti transaksi tidak ditemukan atau tidak dapat diakses di perangkat.',
    );
  }

  const hasAllowedExtension = /\.(jpg|jpeg|png|webp|pdf|docx|xlsx|xlsm)$/i.test(
    nativeFile.name,
  );
  const uploadPart = hasAllowedExtension
    ? nativeFile
    : ({
        name: fileDetails.name,
        type: fileDetails.type,
        bytes: () => nativeFile.bytes(),
      } as unknown as Blob);

  formData.append('file', uploadPart, fileDetails.name);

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

/**
 * Layanan analisis transaksi untuk platform native.
 * Pada Android (`Platform.OS === 'android'`), seluruh proses berjalan 100% on-device (offline):
 * ML Kit OCR terbundel -> Parser -> Rule-Based Matching -> Duplicate Detection -> Model TFLite.
 * Tidak mengirim permintaan ke FastAPI atau server eksternal.
 */
export async function requestTransactionAnalysis(
  input: AITransactionInput,
): Promise<AIAnalysisResponse> {
  const evidence = readProof(input.proof);

  if (!evidence.uri) {
    throw new Error('Bukti transaksi tidak ditemukan.');
  }

  const transactionPayload: TransactionPayload = {
    transaction_id: input.transactionId,
    transaction_date: normalizeDateForAI(input.date),
    transaction_type: input.type === 'Pemasukan' ? 'income' : 'expense',
    amount: input.amount,
    category: input.category?.trim() || 'other',
    source: input.source.trim() || null,
    description: input.description.trim() || null,
  };

  if (Platform.OS === 'android') {
    const documentResult = await extractDocumentOnDevice(evidence);
    const analysis = await analyzeTransactionOffline(
      transactionPayload,
      documentResult,
      input.history,
      predictAnomalyWithTflite,
    );

    return {
      success: true,
      analysis,
    };
  }

  // Fallback untuk platform non-Android (misal iOS bila diperlukan).
  return requestTransactionAnalysisViaServer(input, transactionPayload, evidence);
}
