import { strFromU8, unzipSync } from 'fflate';

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function getArchiveEntryText(
  archive: Record<string, Uint8Array>,
  targetPath: string,
): string | null {
  const normalizedTarget = targetPath.replace(/^\/+/, '').toLowerCase();
  for (const [entryName, data] of Object.entries(archive)) {
    if (entryName.replace(/^\/+/, '').toLowerCase() === normalizedTarget) {
      return strFromU8(data);
    }
  }
  return null;
}

function getXmlAttr(attrs: string, attrName: string): string | null {
  const escaped = attrName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i');
  const match = pattern.exec(attrs);
  if (!match) return null;
  return decodeXmlEntities(match[2] ?? match[3] ?? '');
}

function extractRunsText(xmlFragment: string): string {
  const withBreaks = xmlFragment
    .replace(/<(?:[a-z0-9_-]+:)?tab(?:\s+[^>]*)?\/>/gi, ' ')
    .replace(/<(?:[a-z0-9_-]+:)?br(?:\s+[^>]*)?\/>/gi, '\n')
    .replace(/<(?:[a-z0-9_-]+:)?cr(?:\s+[^>]*)?\/>/gi, '\n');

  const textParts: string[] = [];
  const textTagPattern =
    /<(?:[a-z0-9_-]+:)?t(?:\s+[^>]*)?>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?t>/gi;

  let match: RegExpExecArray | null;
  while ((match = textTagPattern.exec(withBreaks)) !== null) {
    textParts.push(decodeXmlEntities(match[1]));
  }

  return textParts.join('');
}

function extractBalancedBlocks(xml: string, localTagName: string): string[] {
  const results: string[] = [];
  const tagRegex = new RegExp(
    `<(\/?)(?:[a-z0-9_-]+:)?${localTagName}(?=[\\s>/])([^>]*)>`,
    'gi',
  );

  let depth = 0;
  let blockStart = -1;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(xml)) !== null) {
    const isClosing = match[1] === '/';
    const attrs = match[2] ?? '';
    const isSelfClosing = !isClosing && /\/\s*$/.test(attrs);

    if (!isClosing && !isSelfClosing) {
      if (depth === 0) {
        blockStart = match.index + match[0].length;
      }
      depth += 1;
    } else if (isClosing && depth > 0) {
      depth -= 1;
      if (depth === 0 && blockStart >= 0) {
        results.push(xml.slice(blockStart, match.index));
        blockStart = -1;
      }
    }
  }

  return results;
}

/**
 * Mengekstrak teks paragraf dan tabel dari file `.docx` (OOXML ZIP) secara offline.
 * Format output mengikuti `parse_docx` pada `ai_backend/app/document_parser/parser.py`.
 */
export function extractDocxTextFromBytes(bytes: Uint8Array): string {
  const archive = unzipSync(bytes);
  const documentXml = getArchiveEntryText(archive, 'word/document.xml');
  if (!documentXml) {
    throw new Error('File DOCX tidak memiliki word/document.xml yang valid.');
  }

  const bodyMatch =
    /<(?:[a-z0-9_-]+:)?body(?:\s+[^>]*)?>([\s\S]*)<\/(?:[a-z0-9_-]+:)?body>/i.exec(
      documentXml,
    );
  const bodyXml = bodyMatch ? bodyMatch[1] : documentXml;

  // Hilangkan tabel dari salinan paragraf agar paragraf teratas tidak tercampur dengan isi sel tabel,
  // identik dengan `document.paragraphs` diikuti `document.tables` di python-docx.
  const tables = extractBalancedBlocks(bodyXml, 'tbl');
  const bodyWithoutTables = bodyXml.replace(
    /<(?:[a-z0-9_-]+:)?tbl(?:\s+[^>]*)?>[\s\S]*?<\/(?:[a-z0-9_-]+:)?tbl>/gi,
    '',
  );

  const extracted: string[] = [];

  for (const paragraphXml of extractBalancedBlocks(bodyWithoutTables, 'p')) {
    const text = extractRunsText(paragraphXml).trim();
    if (text) {
      extracted.push(text);
    }
  }

  for (const tableXml of tables) {
    for (const rowXml of extractBalancedBlocks(tableXml, 'tr')) {
      const cellValues: string[] = [];
      for (const cellXml of extractBalancedBlocks(rowXml, 'tc')) {
        const cellParagraphs = extractBalancedBlocks(cellXml, 'p')
          .map((p) => extractRunsText(p).trim())
          .filter(Boolean);
        cellValues.push(cellParagraphs.join('\n').trim());
      }
      extracted.push(cellValues.join(' | '));
    }
  }

  return extracted.join('\n');
}

function parseSharedStrings(archive: Record<string, Uint8Array>): string[] {
  const xml = getArchiveEntryText(archive, 'xl/sharedStrings.xml');
  if (!xml) return [];

  return extractBalancedBlocks(xml, 'si').map((siXml) =>
    extractRunsText(siXml),
  );
}

function resolveWorkbookSheets(
  archive: Record<string, Uint8Array>,
): { title: string; path: string }[] {
  const workbookXml = getArchiveEntryText(archive, 'xl/workbook.xml');
  const relsXml = getArchiveEntryText(archive, 'xl/_rels/workbook.xml.rels');

  const relTargets = new Map<string, string>();
  if (relsXml) {
    const relPattern = /<Relationship\b([^>]*)\/?>/gi;
    let relMatch: RegExpExecArray | null;
    while ((relMatch = relPattern.exec(relsXml)) !== null) {
      const attrs = relMatch[1];
      const id = getXmlAttr(attrs, 'Id');
      const target = getXmlAttr(attrs, 'Target');
      if (id && target) {
        const normalized = target.replace(/^\/+/, '');
        relTargets.set(
          id,
          normalized.startsWith('xl/') ? normalized : `xl/${normalized}`,
        );
      }
    }
  }

  const sheets: { title: string; path: string }[] = [];
  if (workbookXml) {
    const sheetPattern = /<(?:[a-z0-9_-]+:)?sheet\b([^>]*)\/?>/gi;
    let sheetMatch: RegExpExecArray | null;
    let index = 1;
    while ((sheetMatch = sheetPattern.exec(workbookXml)) !== null) {
      const attrs = sheetMatch[1];
      const title = getXmlAttr(attrs, 'name') || `Sheet${index}`;
      const relId =
        getXmlAttr(attrs, 'r:id') ||
        getXmlAttr(attrs, 'id');
      const path =
        (relId ? relTargets.get(relId) : undefined) ||
        `xl/worksheets/sheet${index}.xml`;
      sheets.push({ title, path });
      index += 1;
    }
  }

  if (sheets.length > 0) {
    return sheets;
  }

  // Fallback bila metadata workbook tidak standar
  return Object.keys(archive)
    .filter((name) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(name))
    .sort()
    .map((path, idx) => ({ title: `Sheet${idx + 1}`, path }));
}

function parseExcelCellValue(
  cellType: string | null,
  cellBodyXml: string,
  sharedStrings: string[],
): string | null {
  if (cellType === 'inlineStr') {
    const inlineText = extractRunsText(cellBodyXml).trim();
    return inlineText || null;
  }

  const valueMatch =
    /<(?:[a-z0-9_-]+:)?v(?:\s+[^>]*)?>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?v>/i.exec(
      cellBodyXml,
    );
  if (!valueMatch) return null;

  const rawValue = decodeXmlEntities(valueMatch[1]).trim();
  if (rawValue === '') return null;

  if (cellType === 's') {
    const index = Number.parseInt(rawValue, 10);
    if (Number.isInteger(index) && index >= 0 && index < sharedStrings.length) {
      return sharedStrings[index];
    }
    return rawValue;
  }

  if (cellType === 'b') {
    return rawValue === '1' ? 'TRUE' : 'FALSE';
  }

  return rawValue;
}

/**
 * Mengekstrak teks seluruh sheet dan sel dari file `.xlsx` / `.xlsm` secara offline.
 * Format output mengikuti `parse_excel` pada `ai_backend/app/document_parser/parser.py`.
 */
export function extractExcelTextFromBytes(bytes: Uint8Array): string {
  const archive = unzipSync(bytes);
  const sharedStrings = parseSharedStrings(archive);
  const sheets = resolveWorkbookSheets(archive);

  if (sheets.length === 0) {
    throw new Error('File Excel tidak memiliki worksheet yang dapat dibaca.');
  }

  const extracted: string[] = [];

  for (const sheet of sheets) {
    const sheetXml = getArchiveEntryText(archive, sheet.path);
    if (!sheetXml) continue;

    extracted.push(`[SHEET: ${sheet.title}]`);

    for (const rowXml of extractBalancedBlocks(sheetXml, 'row')) {
      const rowValues: string[] = [];
      const cellPattern =
        /<(?:[a-z0-9_-]+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?c>)/gi;

      let cellMatch: RegExpExecArray | null;
      while ((cellMatch = cellPattern.exec(rowXml)) !== null) {
        const attrs = cellMatch[1] ?? '';
        const body = cellMatch[2] ?? '';
        if (!body) continue;

        const cellType = getXmlAttr(attrs, 't');
        const value = parseExcelCellValue(cellType, body, sharedStrings);
        if (value !== null && value !== '') {
          rowValues.push(value);
        }
      }

      if (rowValues.length > 0) {
        extracted.push(rowValues.join(' | '));
      }
    }
  }

  return extracted.join('\n');
}
