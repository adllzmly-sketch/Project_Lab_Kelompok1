import type { ParsedEvidence } from './types';

const DATE_PATTERN = /\b\d{1,4}[./-]\d{1,2}[./-]\d{1,4}\b/g;

const MONTH_NAMES: Record<string, number> = {
  jan: 1,
  januari: 1,
  feb: 2,
  februari: 2,
  mar: 3,
  maret: 3,
  apr: 4,
  april: 4,
  mei: 5,
  jun: 6,
  juni: 6,
  jul: 7,
  juli: 7,
  agu: 8,
  agt: 8,
  agustus: 8,
  sep: 9,
  september: 9,
  okt: 10,
  oktober: 10,
  nov: 11,
  november: 11,
  des: 12,
  desember: 12,
};

function normalizeText(value: string | null | undefined): string {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanEntity(value: string): string {
  let cleaned = value.replace(/[^\w\s.&'-]/g, ' ');
  cleaned = cleaned.trim().replace(/^\s*\d+\s+/, '');
  cleaned = cleaned.replace(/^(?:rs|r5)\s+(?=pt\b)/i, '');
  return cleaned.replace(/\s+/g, ' ').replace(/^[ >]+|[ >]+$/g, '');
}

function normalizeNumericAmount(value: string): number | null {
  const digits = value.replace(/\D/g, '');
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function extractAmount(text: string): number | null {
  if (!text) return null;

  const amountLabels =
    /\b(grand\s*total|total\s*bayar|total\s*harga|jumlah\s*transfer|jumlah|total|nominal\s*transfer|nominal)\b/i;

  const currencyPattern = /\b(?:rp|kp)\s*[.:,]?\s*([0-9][0-9.,\s]*)/i;
  const numberPattern = /(?<!\d)(\d[\d., ]{2,}\d|\d{4,})(?!\d)/;

  const lines = text.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const labelMatch = amountLabels.exec(line);
    if (!labelMatch) continue;

    let remaining = line.slice(labelMatch.index + labelMatch[0].length);
    if (!/\d/.test(remaining) && index + 1 < lines.length) {
      remaining += ` ${lines[index + 1]}`;
    }

    const currencyMatch = currencyPattern.exec(remaining);
    let rawAmount: string | null = null;
    if (currencyMatch) {
      rawAmount = currencyMatch[1];
    } else {
      const numberMatch = numberPattern.exec(remaining);
      if (!numberMatch) continue;
      rawAmount = numberMatch[1];
    }

    const amount = normalizeNumericAmount(rawAmount);
    if (amount !== null && amount >= 1000) {
      return amount;
    }
  }

  return null;
}

function formatValidatedIsoDate(
  year: number,
  month: number,
  day: number,
): string | null {
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function tryParseNumericDate(value: string): string | null {
  // Urutan format persis mengikuti rules.py:
  // %d/%m/%Y, %d-%m-%Y, %d.%m.%Y, %Y-%m-%d, %Y/%m/%d
  const dmySlash = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmySlash) {
    return formatValidatedIsoDate(
      Number(dmySlash[3]),
      Number(dmySlash[2]),
      Number(dmySlash[1]),
    );
  }

  const dmyDash = value.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (dmyDash) {
    return formatValidatedIsoDate(
      Number(dmyDash[3]),
      Number(dmyDash[2]),
      Number(dmyDash[1]),
    );
  }

  const dmyDot = value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (dmyDot) {
    return formatValidatedIsoDate(
      Number(dmyDot[3]),
      Number(dmyDot[2]),
      Number(dmyDot[1]),
    );
  }

  const ymdDash = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (ymdDash) {
    return formatValidatedIsoDate(
      Number(ymdDash[1]),
      Number(ymdDash[2]),
      Number(ymdDash[3]),
    );
  }

  const ymdSlash = value.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (ymdSlash) {
    return formatValidatedIsoDate(
      Number(ymdSlash[1]),
      Number(ymdSlash[2]),
      Number(ymdSlash[3]),
    );
  }

  return null;
}

export function extractDate(text: string): string | null {
  if (!text) return null;

  DATE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = DATE_PATTERN.exec(text)) !== null) {
    const parsed = tryParseNumericDate(match[0]);
    if (parsed) return parsed;
  }

  const monthMatch = text.match(
    /\b(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|agu|agt|sep|okt|nov|des)\.?\s+(\d{4})\b/i,
  );

  if (monthMatch) {
    const day = Number.parseInt(monthMatch[1], 10);
    const month = MONTH_NAMES[monthMatch[2].toLowerCase()];
    const year = Number.parseInt(monthMatch[3], 10);
    if (month) {
      return formatValidatedIsoDate(year, month, day);
    }
  }

  return null;
}

export function extractFields(text: string): {
  amount: number | null;
  date: string | null;
} {
  return {
    amount: extractAmount(text),
    date: extractDate(text),
  };
}

function detectPlatform(text: string): string {
  const lower = normalizeText(text);
  if (lower.includes('seabank') || lower.includes('sea bank')) return 'SeaBank';
  if (lower.includes('gopay') || lower.includes('go pay')) return 'GoPay';
  if (/\bdana\b/.test(lower) || lower.includes('dana')) return 'DANA';
  if (lower.includes('pertamina') || lower.includes('spbu')) return 'Pertamina';
  if (lower.includes('ovo')) return 'OVO';
  if (lower.includes('shopeepay')) return 'ShopeePay';
  if (lower.includes('bca')) return 'BCA';
  if (lower.includes('bri')) return 'BRI';
  if (lower.includes('bni')) return 'BNI';
  if (lower.includes('mandiri')) return 'Mandiri';
  if (lower.includes('qris')) return 'QRIS';
  return 'unknown';
}

function detectStatus(
  text: string,
): 'completed' | 'pending' | 'failed' | 'not_shown' {
  const lower = normalizeText(text);

  if (
    /transaksi berhasil|\bselesai\b|\bberhasil\b|\bsuccess\b|\bcompleted\b/.test(
      lower,
    )
  ) {
    return 'completed';
  }

  if (/\bpending\b|\bdiproses\b/.test(lower)) {
    return 'pending';
  }

  if (/\bgagal\b|\bfailed\b/.test(lower)) {
    return 'failed';
  }

  return 'not_shown';
}

function detectActivity(text: string): string {
  const lower = normalizeText(text);

  if (lower.includes('top up') || lower.includes('topup')) return 'top_up';
  if (lower.includes('kirim uang')) return 'money_transfer_out';
  if (
    lower.includes('jumlah transfer') &&
    /\bdari\b/.test(lower) &&
    /\bke\b/.test(lower)
  ) {
    return 'bank_transfer';
  }
  if (/\b(qris|oris)\b/.test(lower)) return 'qris_payment';
  if (
    lower.includes('total harga') &&
    (lower.includes('pertamina') || lower.includes('spbu'))
  ) {
    return 'purchase';
  }

  return 'unknown';
}

function extractTime(text: string): string | null {
  const lines = text.split(/\r?\n/);

  let preferred = lines.filter((line) => /waktu/i.test(line));
  if (preferred.length === 0) {
    preferred = lines.filter(
      (line) =>
        /\d{1,2}\s+[A-Za-z]{3,}\s+\d{4}/.test(line) ||
        /\d{1,2}\/\d{1,2}\/\d{4}/.test(line),
    );
  }

  const timePattern = /(?<!\d)([01]?\d|2[0-3])\s*:\s*([0-5]\d)(?:\s*:\s*([0-5]\d))?(?!\d)/;

  for (const line of preferred) {
    const match = timePattern.exec(line);
    if (!match) continue;
    const hour = Number.parseInt(match[1], 10);
    const minute = Number.parseInt(match[2], 10);
    const second = match[3];
    let result = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    if (second !== undefined) {
      result += `:${String(Number.parseInt(second, 10)).padStart(2, '0')}`;
    }
    return result;
  }

  return null;
}

function extractParties(text: string, activity: string) {
  let sender: string | null = null;
  let recipient: string | null = null;
  let senderAccount: string | null = null;
  let recipientAccount: string | null = null;
  let currentParty: 'sender' | 'recipient' | null = null;

  const lines = text.split(/\r?\n/);

  for (const line of lines) {
    const fromMatch = /^\s*[\W_]*Dari\b\s*(.*)/i.exec(line);
    if (fromMatch) {
      sender = cleanEntity(fromMatch[1]);
      currentParty = 'sender';
      continue;
    }

    const toMatch = /^\s*[\W_]*Ke\b\s*(.*)/i.exec(line);
    if (toMatch) {
      recipient = cleanEntity(toMatch[1]);
      currentParty = 'recipient';
      continue;
    }

    const accountMatch = /(?:SeaBank|DANA)\s*:\s*(\d{8,})/i.exec(line);
    if (accountMatch) {
      const account = accountMatch[1];
      if (currentParty === 'sender') senderAccount = account;
      else if (currentParty === 'recipient') recipientAccount = account;
    }
  }

  if (activity === 'money_transfer_out' && recipient === null) {
    for (const line of lines) {
      const match = /\bKirim\s+Uang\b.*?\bke\s+(.+)/i.exec(line);
      if (match) {
        recipient = cleanEntity(match[1]);
        break;
      }
    }
  }

  return {
    sender,
    recipient,
    sender_account: senderAccount,
    recipient_account: recipientAccount,
  };
}

function extractPaymentMethod(text: string): string | null {
  for (const line of text.split(/\r?\n/)) {
    const viaMatch = /\bVia\s+(.+)/i.exec(line);
    if (viaMatch) return cleanEntity(viaMatch[1]);

    const methodMatch = /Metode Pembayaran\s+(.+)/i.exec(line);
    if (methodMatch) return cleanEntity(methodMatch[1]);
  }
  return null;
}

function extractMerchant(text: string): string | null {
  const lines = text.split(/\r?\n/);

  for (const line of lines) {
    const spbuMatch = /\bSPBU\s+(.+)/i.exec(line);
    if (spbuMatch) {
      return `SPBU ${cleanEntity(spbuMatch[1])}`;
    }

    const ptMatch = /\bKe\b.*?\b(PT\.?\s*.+)/i.exec(line);
    if (ptMatch) {
      return cleanEntity(ptMatch[1]);
    }
  }

  // Fallback untuk label merchant umum pada struk ritel/QRIS
  for (const line of lines) {
    const labeledMerchant = /\b(?:Merchant|Nama\s+Merchant|Toko|Outlet)\b\s*:?\s*(.+)/i.exec(line);
    if (labeledMerchant) {
      const value = cleanEntity(labeledMerchant[1]);
      if (value) return value;
    }
  }

  return null;
}

function extractTransactionId(text: string): string | null {
  const lines = text.split(/\r?\n/);
  const labelPattern =
    /\b(?:ID\s+Transaksi|No\s*[.,:]?\s*Trans(?:aksi)?)\b\s*:?\s*/i;
  const stopPattern =
    /\b(?:ID\s+Order|Order\s+ID|No\.?\s*Referensi|Waktu|Tanggal|Jumlah|Total|Metode|Nama\s+Acquirer)\b/i;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const match = labelPattern.exec(line);
    if (!match) continue;

    const collected = [line.slice(match.index + match[0].length)];

    for (const nextLine of lines.slice(index + 1, index + 4)) {
      if (stopPattern.test(nextLine)) break;
      collected.push(nextLine);
    }

    const rawValue = collected.join(' ');
    const candidates = (rawValue.match(/[A-Za-z0-9]+/g) ?? []).filter(
      (value) => value.length >= 5,
    );

    if (candidates.length > 0) {
      return candidates.join('');
    }
  }

  return null;
}

function detectBalanceDirection(
  activity: string,
  parties: ReturnType<typeof extractParties>,
  ownerName: string | null = null,
  ownerAccount: string | null = null,
): 'incoming' | 'outgoing' | 'undetermined' {
  if (activity === 'top_up') return 'incoming';
  if (activity === 'money_transfer_out') return 'outgoing';
  if (activity === 'qris_payment' || activity === 'purchase') return 'outgoing';

  if (activity === 'bank_transfer') {
    const ownerNameNormalized = normalizeText(ownerName);
    const normalizedOwnerAccount = String(ownerAccount ?? '').replace(/\D/g, '');
    const senderName = normalizeText(parties.sender);
    const recipientName = normalizeText(parties.recipient);

    let senderMatch = Boolean(ownerNameNormalized) && ownerNameNormalized === senderName;
    let recipientMatch = Boolean(ownerNameNormalized) && ownerNameNormalized === recipientName;

    const senderAccountMatch =
      Boolean(normalizedOwnerAccount) &&
      normalizedOwnerAccount === parties.sender_account;
    const recipientAccountMatch =
      Boolean(normalizedOwnerAccount) &&
      normalizedOwnerAccount === parties.recipient_account;

    senderMatch = senderMatch || senderAccountMatch;
    recipientMatch = recipientMatch || recipientAccountMatch;

    if (recipientMatch && !senderMatch) return 'incoming';
    if (senderMatch && !recipientMatch) return 'outgoing';
    return 'undetermined';
  }

  return 'undetermined';
}

/**
 * Mengurai teks hasil OCR menjadi informasi bukti transaksi terstruktur.
 * Menjaga kesesuaian 1:1 dengan `parse_transaction_text` di `transaction_parser.py`.
 */
export function parseTransactionText(
  text: string,
  ocrConfidence: number | null = null,
  ownerName: string | null = null,
  ownerAccount: string | null = null,
): ParsedEvidence {
  const fields = extractFields(text);
  const platform = detectPlatform(text);
  const activity = detectActivity(text);
  const status = detectStatus(text);
  const parties = extractParties(text, activity);
  const balanceDirection = detectBalanceDirection(
    activity,
    parties,
    ownerName,
    ownerAccount,
  );

  const confidence =
    ocrConfidence !== null && Number.isFinite(ocrConfidence)
      ? Math.round(ocrConfidence * 100) / 100
      : null;

  const warnings: string[] = [];

  if (fields.amount === null) {
    warnings.push('Nominal tidak berhasil diekstrak.');
  }

  if (fields.date === null) {
    warnings.push('Tanggal tidak berhasil diekstrak.');
  }

  if (status === 'not_shown') {
    warnings.push('Status transaksi tidak terlihat.');
  }

  if (balanceDirection === 'undetermined') {
    warnings.push('Arah saldo belum dapat ditentukan otomatis.');
  }

  if (confidence !== null && confidence < 60) {
    warnings.push('Confidence OCR rendah. Perlu pemeriksaan manual.');
  }

  const needsReview =
    fields.amount === null ||
    fields.date === null ||
    balanceDirection === 'undetermined' ||
    (confidence !== null && confidence < 60);

  return {
    platform,
    activity,
    status,
    transaction_date: fields.date,
    transaction_time: extractTime(text),
    amount: fields.amount,
    sender: parties.sender,
    recipient: parties.recipient,
    merchant: extractMerchant(text),
    payment_method: extractPaymentMethod(text),
    transaction_id: extractTransactionId(text),
    balance_direction: balanceDirection,
    ocr_confidence: confidence,
    needs_review: needsReview,
    warnings,
  };
}
