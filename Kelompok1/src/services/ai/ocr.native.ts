import { File as ExpoFile } from 'expo-file-system';

import {
  extractPdfTextOnDevice,
  readUriBytesOnDevice,
  recognizeTextOnDevice,
} from '../../../modules/kasormawa-mlkit-ocr';
import {
  extractDocxTextFromBytes,
  extractExcelTextFromBytes,
} from './office-parser';
import { detectProofKind, type SupportedProofKind } from './shared';
import type { DocumentExtractionResult } from './types';

function assertSupportedProofDocument(proof: {
  uri: string;
  name?: string;
  mimeType?: string;
}): SupportedProofKind {
  if (!proof.uri) {
    throw new Error('Bukti transaksi tidak ditemukan.');
  }

  const kind = detectProofKind(proof);
  if (!kind) {
    throw new Error(
      'Format dokumen tidak didukung. Gunakan JPG, JPEG, PNG, WEBP, PDF, DOCX, XLSX, atau XLSM.',
    );
  }

  if (!proof.uri.startsWith('content://')) {
    const localFile = new ExpoFile(proof.uri);
    if (!localFile.exists) {
      throw new Error(
        'File bukti transaksi tidak ditemukan atau tidak dapat diakses di perangkat.',
      );
    }
  }

  return kind;
}

async function readLocalProofBytes(uri: string): Promise<Uint8Array> {
  if (!uri.startsWith('content://')) {
    const localFile = new ExpoFile(uri);
    if (!localFile.exists) {
      throw new Error(
        'File bukti transaksi tidak ditemukan atau tidak dapat diakses di perangkat.',
      );
    }
    return await localFile.bytes();
  }

  return await readUriBytesOnDevice(uri);
}

/**
 * Mengekstrak teks bukti transaksi secara on-device (100% offline):
 * - Gambar (.jpg/.jpeg/.png/.webp): Google ML Kit Text Recognition
 * - PDF (.pdf): Android PdfRenderer + Google ML Kit Text Recognition per halaman
 * - DOCX (.docx): Ekstraksi XML paragraf dan tabel secara lokal
 * - Excel (.xlsx/.xlsm): Ekstraksi XML sheet dan sel secara lokal
 */
export async function extractDocumentOnDevice(proof: {
  uri: string;
  name?: string;
  mimeType?: string;
}): Promise<DocumentExtractionResult> {
  const kind = assertSupportedProofDocument(proof);

  if (kind === 'image') {
    const ocrResult = await recognizeTextOnDevice(proof.uri);
    return {
      text: ocrResult.text ?? '',
      ocr_used: true,
      ocr_confidence:
        typeof ocrResult.confidence === 'number' &&
        Number.isFinite(ocrResult.confidence)
          ? ocrResult.confidence
          : null,
      file_type: 'image',
    };
  }

  if (kind === 'pdf') {
    const pdfResult = await extractPdfTextOnDevice(proof.uri);
    return {
      text: pdfResult.text ?? '',
      ocr_used: true,
      ocr_confidence:
        typeof pdfResult.confidence === 'number' &&
        Number.isFinite(pdfResult.confidence)
          ? pdfResult.confidence
          : null,
      file_type: 'pdf',
    };
  }

  const bytes = await readLocalProofBytes(proof.uri);
  if (bytes.byteLength === 0) {
    throw new Error('File bukti transaksi kosong.');
  }

  if (kind === 'docx') {
    return {
      text: extractDocxTextFromBytes(bytes),
      ocr_used: false,
      ocr_confidence: null,
      file_type: 'docx',
    };
  }

  return {
    text: extractExcelTextFromBytes(bytes),
    ocr_used: false,
    ocr_confidence: null,
    file_type: 'excel',
  };
}
