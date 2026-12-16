
import { Platform } from 'react-native';
import { File as ExpoFile } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';

const AI_API_BASE_URL = (
  Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_AI_API_URL_WEB
    : process.env.EXPO_PUBLIC_AI_API_URL_NATIVE
)?.replace(/\/+$/, '');

export type AIHistoryTransaction = {
  transaction_date: string;
  transaction_type: 'income' | 'expense';
  amount: number;
  category: string;
  source: string | null;
  evidence_transaction_id: string | null;
};

type AITransactionInput = {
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

export type AIAnalysisResponse = {
  success: boolean;
  analysis: {
    status: AIAnalysisStatus | string;
    [key: string]: unknown;
  };
};

type StoredProof = {
  kind?: string;
  uri?: string;
  name?: string;
  mimeType?: string;
};

/**
 * Mengubah tanggal frontend menjadi format YYYY-MM-DD.
 * Mendukung tanggal ISO, format DD/MM/YYYY, dan nama bulan Indonesia.
 */
export function normalizeDateForAI(value: string): string {
  const input = value.trim();

  const isoMatch = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  const numericMatch = input.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

  if (numericMatch) {
    const [, day, month, year] = numericMatch;

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  const months: Record<string, string> = {
    januari: '01',
    jan: '01',
    februari: '02',
    feb: '02',
    maret: '03',
    mar: '03',
    april: '04',
    apr: '04',
    mei: '05',
    juni: '06',
    jun: '06',
    juli: '07',
    jul: '07',
    agustus: '08',
    agu: '08',
    agt: '08',
    september: '09',
    sep: '09',
    oktober: '10',
    okt: '10',
    november: '11',
    nov: '11',
    desember: '12',
    des: '12',
  };

  const monthNameMatch = input
    .toLowerCase()
    .replace(',', '')
    .match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);

  if (monthNameMatch) {
    const [, day, monthName, year] = monthNameMatch;
    const month = months[monthName];

    if (month) {
      return `${year}-${month}-${day.padStart(2, '0')}`;
    }
  }

  throw new Error(`Format tanggal tidak dikenali: ${value}`);
}

function readProof(value: string): {
  uri: string;
  name?: string;
  mimeType?: string;
} {
  try {
    const stored = JSON.parse(value) as StoredProof;

    if (stored.uri) {
      return {
        uri: stored.uri,
        name: stored.name,
        mimeType: stored.mimeType,
      };
    }
  } catch {
    // Bukti foto yang sudah ada disimpan sebagai URI biasa.
  }

  return { uri: value };
}


function getFileDetails(
  proof: {
    uri: string;
    name?: string;
    mimeType?: string;
  },
  actualMimeType?: string,
) {
  const cleanUri = proof.uri.split('?')[0];

  const mimeType = (
    actualMimeType ||
    proof.mimeType ||
    ''
  ).toLowerCase().split(';')[0].trim();

  const mimeExtensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  const uriExtension = cleanUri.match(
    /\.(jpg|jpeg|png|webp)$/i
  )?.[1]?.toLowerCase();

  const extension =
    mimeExtensions[mimeType] ||
    uriExtension ||
    'jpg';

  const resolvedMimeType =
    mimeType ||
    (extension === 'png'
      ? 'image/png'
      : extension === 'webp'
        ? 'image/webp'
        : 'image/jpeg');

  return {
    name: `bukti-transaksi.${extension}`,
    type: resolvedMimeType,
  };
}


export async function requestTransactionAnalysis(
  input: AITransactionInput,
): Promise<AIAnalysisResponse> {

    if (!AI_API_BASE_URL) {
        throw new Error(
            'Alamat backend AI belum dikonfigurasi untuk platform ini.'
        );
    }

  const evidence = readProof(input.proof);

  if (!evidence.uri) {
    throw new Error('Bukti transaksi tidak ditemukan.');
  }

  const transactionPayload = {
    transaction_id: input.transactionId,
    transaction_date: normalizeDateForAI(input.date),
    transaction_type:
      input.type === 'Pemasukan' ? 'income' : 'expense',
    amount: input.amount,
    category: input.category?.trim() || 'other',
    source: input.source.trim() || null,
    description: input.description.trim() || null,
  };

  const formData = new FormData();

  formData.append(
    'transaction_json',
    JSON.stringify(transactionPayload),
  );

  formData.append(
    'history_json',
    JSON.stringify(input.history),
  );

if (Platform.OS === 'web') {
  const fileResponse = await fetch(evidence.uri);

  if (!fileResponse.ok) {
    throw new Error('Gagal membaca file bukti transaksi.');
  }

  const blob = await fileResponse.blob();

  const fileDetails = getFileDetails(
    evidence,
    blob.type,
  );

  console.log('[EXPO UPLOAD DEBUG]', {
    fileName: fileDetails.name,
    mimeType: fileDetails.type,
    blobSize: blob.size,
  });

  formData.append(
    'file',
    blob,
    fileDetails.name,
  );

} else {
  const fileDetails = getFileDetails(evidence);
  const nativeFile = new ExpoFile(evidence.uri);

  if (!nativeFile.exists) {
    throw new Error(
      'File bukti transaksi tidak ditemukan atau tidak dapat diakses di perangkat.'
    );
  }

  // ExpoFile.name bersifat read-only dari URI; bungkus jika URI tidak punya ekstensi gambar valid.
  const hasAllowedExtension = /\.(jpg|jpeg|png|webp)$/i.test(nativeFile.name);
  const uploadPart = hasAllowedExtension
    ? nativeFile
    : ({
        name: fileDetails.name,
        type: fileDetails.type,
        bytes: () => nativeFile.bytes(),
      } as unknown as Blob);

  console.log('[EXPO NATIVE UPLOAD DEBUG]', {
    fileName: hasAllowedExtension ? nativeFile.name : fileDetails.name,
    mimeType: nativeFile.type || fileDetails.type,
    fileSize: nativeFile.size,
  });

  formData.append('file', uploadPart, fileDetails.name);
}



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
      throw new Error(
        payload?.detail || `HTTP Error ${response.status}`,
      );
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
