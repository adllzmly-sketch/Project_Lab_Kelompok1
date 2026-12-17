import { requireOptionalNativeModule } from 'expo-modules-core';

export type MlkitOcrResult = {
  text: string;
  rawText: string;
  confidence: number | null;
  blockCount: number;
  lineCount: number;
};

export type PdfExtractionResult = {
  text: string;
  confidence: number | null;
  pageCount: number;
  processedPages: number;
  ocrUsed: boolean;
};

type KasormawaMlkitOcrNativeModule = {
  recognizeTextAsync: (imageUri: string) => Promise<MlkitOcrResult>;
  extractPdfTextAsync: (pdfUri: string) => Promise<PdfExtractionResult>;
  readUriBytesBase64Async: (uri: string) => Promise<string>;
};

const NativeModule =
  requireOptionalNativeModule<KasormawaMlkitOcrNativeModule>('KasormawaMlkitOcr');

function requireNativeModule(): KasormawaMlkitOcrNativeModule {
  if (!NativeModule) {
    throw new Error(
      'Modul native OCR (KasormawaMlkitOcr) tidak tersedia. Jalankan menggunakan Expo Development Build / APK Android (bukan Expo Go).',
    );
  }
  return NativeModule;
}

export async function recognizeTextOnDevice(
  imageUri: string,
): Promise<MlkitOcrResult> {
  return requireNativeModule().recognizeTextAsync(imageUri);
}

export async function extractPdfTextOnDevice(
  pdfUri: string,
): Promise<PdfExtractionResult> {
  return requireNativeModule().extractPdfTextAsync(pdfUri);
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  if (typeof globalThis.atob === 'function') {
    const binary = globalThis.atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < alphabet.length; i += 1) {
    lookup[alphabet.charCodeAt(i)] = i;
  }

  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const outputLength = Math.floor((clean.length * 3) / 4) - padding;
  const bytes = new Uint8Array(Math.max(0, outputLength));

  let outIdx = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = lookup[clean.charCodeAt(i)] ?? 0;
    const c1 = lookup[clean.charCodeAt(i + 1)] ?? 0;
    const c2 = lookup[clean.charCodeAt(i + 2)] ?? 0;
    const c3 = lookup[clean.charCodeAt(i + 3)] ?? 0;

    if (outIdx < bytes.length) bytes[outIdx++] = (c0 << 2) | (c1 >> 4);
    if (outIdx < bytes.length) bytes[outIdx++] = ((c1 & 15) << 4) | (c2 >> 2);
    if (outIdx < bytes.length) bytes[outIdx++] = ((c2 & 3) << 6) | c3;
  }

  return bytes;
}

export async function readUriBytesOnDevice(uri: string): Promise<Uint8Array> {
  const base64 = await requireNativeModule().readUriBytesBase64Async(uri);
  return decodeBase64ToBytes(base64);
}

export function isOnDeviceOcrAvailable(): boolean {
  return NativeModule !== null;
}
