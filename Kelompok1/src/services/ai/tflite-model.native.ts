import { Asset } from 'expo-asset';
import { loadTensorflowModel, type TfliteModel } from 'react-native-fast-tflite';

import {
  buildExpenseLogAmountFeature,
  normalizeTransactionType,
} from './features';
import type { MLPredictionResult, TransactionPayload } from './types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ANOMALY_MODEL_ASSET = require('../../../assets/models/kasormawa_anomaly_model.tflite');

let cachedModelPromise: Promise<TfliteModel> | null = null;

async function getLoadedAnomalyModel(): Promise<TfliteModel> {
  if (!cachedModelPromise) {
    cachedModelPromise = (async () => {
      try {
        const asset = Asset.fromModule(ANOMALY_MODEL_ASSET);
        await asset.downloadAsync();
        const localUri = asset.localUri;

        if (localUri && localUri.startsWith('file://')) {
          return await loadTensorflowModel({ url: localUri }, []);
        }

        return await loadTensorflowModel(ANOMALY_MODEL_ASSET, []);
      } catch (error) {
        cachedModelPromise = null;
        throw error;
      }
    })();
  }

  return cachedModelPromise;
}

/**
 * Memprediksi anomali nominal pengeluaran menggunakan model `.tflite` on-device.
 * Model hanya diterapkan pada transaksi `expense` dan menerima input `log1p(amount)`.
 */
export async function predictAnomalyWithTflite(
  transaction: Pick<TransactionPayload, 'transaction_type' | 'amount'>,
): Promise<MLPredictionResult> {
  const transactionType = normalizeTransactionType(
    transaction.transaction_type ?? 'expense',
  );

  if (transactionType !== 'expense') {
    return {
      available: true,
      applicable: false,
      prediction: null,
      is_anomaly: false,
      decision_score: null,
      message:
        'Isolation Forest baseline hanya diterapkan pada transaksi pengeluaran.',
    };
  }

  const logAmount = buildExpenseLogAmountFeature(transaction);
  if (logAmount === null) {
    return {
      available: false,
      applicable: true,
      prediction: null,
      is_anomaly: null,
      decision_score: null,
      message: 'Data pengeluaran tidak valid.',
    };
  }

  try {
    const model = await getLoadedAnomalyModel();
    const inputTensor = new Float32Array([logAmount]);
    const inputBuffer = inputTensor.buffer.slice(
      inputTensor.byteOffset,
      inputTensor.byteOffset + inputTensor.byteLength,
    );

    const outputs = await model.run([inputBuffer]);
    if (!outputs || outputs.length === 0) {
      throw new Error('Model TFLite tidak mengembalikan tensor output.');
    }

    const scoreView = new Float32Array(outputs[0]);
    const decisionScore = Number(scoreView[0]);
    if (!Number.isFinite(decisionScore)) {
      throw new Error('Skor prediksi TFLite tidak valid.');
    }

    const prediction = decisionScore < 0 ? -1 : 1;
    const isAnomaly = prediction === -1;

    return {
      available: true,
      applicable: true,
      prediction,
      is_anomaly: isAnomaly,
      decision_score: decisionScore,
      message: isAnomaly
        ? 'Pengeluaran terindikasi tidak wajar.'
        : 'Nominal pengeluaran tidak ditandai sebagai outlier.',
    };
  } catch (error) {
    console.error('[TFLite] Gagal menjalankan inferensi anomali:', error);
    return {
      available: false,
      applicable: true,
      prediction: null,
      is_anomaly: null,
      decision_score: null,
      message:
        error instanceof Error
          ? `Model TFLite gagal dijalankan: ${error.message}`
          : 'Model TFLite belum tersedia atau gagal dijalankan.',
    };
  }
}
