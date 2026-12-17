/**
 * Utilitas bersama dan kontrak layanan AI transaksi (dipakai oleh platform web & native).
 */
export type {
  AIAnalysisPayload,
  AIAnalysisResponse,
  AIAnalysisStatus,
  AIHistoryTransaction,
  AITransactionInput,
  AnalysisFlag,
  DuplicateDetectionResult,
  MLPredictionResult,
  MatchingResult,
  ParsedEvidence,
  TransactionPayload,
} from './types';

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

export function readProof(value: string): {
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

export type SupportedProofKind = 'image' | 'pdf' | 'docx' | 'excel';

export function detectProofKind(proof: {
  uri: string;
  name?: string;
  mimeType?: string;
}): SupportedProofKind | null {
  const mime = (proof.mimeType ?? '').toLowerCase().split(';')[0].trim();

  const mimeToKind: Record<string, SupportedProofKind> = {
    'image/jpeg': 'image',
    'image/jpg': 'image',
    'image/png': 'image',
    'image/webp': 'image',
    'application/pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      'docx',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      'excel',
    'application/vnd.ms-excel.sheet.macroenabled.12': 'excel',
  };

  if (mime && mimeToKind[mime]) {
    return mimeToKind[mime];
  }

  const candidate = `${proof.name ?? ''} ${proof.uri.split('?')[0]}`;
  const extMatch = candidate.match(/\.(jpg|jpeg|png|webp|pdf|docx|xlsx|xlsm)(?:\s|$)/i);
  const ext = extMatch?.[1]?.toLowerCase();

  if (ext === 'jpg' || ext === 'jpeg' || ext === 'png' || ext === 'webp') {
    return 'image';
  }
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if (ext === 'xlsx' || ext === 'xlsm') return 'excel';

  return null;
}

export function getFileDetails(
  proof: {
    uri: string;
    name?: string;
    mimeType?: string;
  },
  actualMimeType?: string,
) {
  const cleanUri = (proof.name || proof.uri).split('?')[0];

  const mimeType = (actualMimeType || proof.mimeType || '')
    .toLowerCase()
    .split(';')[0]
    .trim();

  const mimeExtensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      'docx',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      'xlsx',
    'application/vnd.ms-excel.sheet.macroenabled.12': 'xlsm',
  };

  const uriExtension = cleanUri
    .match(/\.(jpg|jpeg|png|webp|pdf|docx|xlsx|xlsm)$/i)?.[1]
    ?.toLowerCase();

  const extension = mimeExtensions[mimeType] || uriExtension || 'jpg';

  const extensionToMime: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    pdf: 'application/pdf',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    xlsm: 'application/vnd.ms-excel.sheet.macroEnabled.12',
  };

  const resolvedMimeType =
    mimeType || extensionToMime[extension] || 'image/jpeg';

  return {
    name: `bukti-transaksi.${extension}`,
    type: resolvedMimeType,
  };
}
