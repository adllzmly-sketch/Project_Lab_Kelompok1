import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outDirName = '.tmp_ai_test_build';
const outDir = path.join(projectRoot, outDirName);

fs.rmSync(outDir, { recursive: true, force: true });

execFileSync(
  process.execPath,
  [
    path.join(projectRoot, 'node_modules', 'typescript', 'bin', 'tsc'),
    '--ignoreConfig',
    '--rootDir',
    'src',
    '--target',
    'ES2022',
    '--module',
    'commonjs',
    '--esModuleInterop',
    '--skipLibCheck',
    '--outDir',
    outDirName,
    'src/services/ai/types.ts',
    'src/services/ai/features.ts',
    'src/services/ai/duplicate.ts',
    'src/services/ai/parser.ts',
    'src/services/ai/matching.ts',
    'src/services/ai/analyzer.ts',
    'src/services/ai/office-parser.ts',
    'src/services/ai/shared.ts',
  ],
  { cwd: projectRoot, stdio: 'inherit' },
);

const { createRequire } = await import('node:module');
const require = createRequire(import.meta.url);

const { analyzeTransactionOffline } = require(path.join(outDir, 'services/ai/analyzer.js'));
const { checkDuplicateTransaction } = require(path.join(outDir, 'services/ai/duplicate.js'));
const { buildExpenseLogAmountFeature, normalizeTransactionType } = require(
  path.join(outDir, 'services/ai/features.js'),
);
const { matchTransaction } = require(path.join(outDir, 'services/ai/matching.js'));
const { extractDocxTextFromBytes, extractExcelTextFromBytes } = require(
  path.join(outDir, 'services/ai/office-parser.js'),
);
const { extractAmount, extractDate, parseTransactionText } = require(
  path.join(outDir, 'services/ai/parser.js'),
);
const { detectProofKind, getFileDetails, normalizeDateForAI } = require(
  path.join(outDir, 'services/ai/shared.js'),
);

test.after(() => {
  fs.rmSync(outDir, { recursive: true, force: true });
});

test('normalizeDateForAI supports ISO, DD/MM/YYYY, and Indonesian month names', () => {
  assert.equal(normalizeDateForAI('2026-04-18'), '2026-04-18');
  assert.equal(normalizeDateForAI('18/04/2026'), '2026-04-18');
  assert.equal(normalizeDateForAI('18-04-2026'), '2026-04-18');
  assert.equal(normalizeDateForAI('21 Oktober 2026'), '2026-10-21');
  assert.equal(normalizeDateForAI('5 Agu 2026'), '2026-08-05');
});

test('buildExpenseLogAmountFeature applies log1p only for valid expense transactions', () => {
  assert.equal(normalizeTransactionType('Pengeluaran'), 'expense');
  assert.equal(normalizeTransactionType('Pemasukan'), 'income');

  const logVal = buildExpenseLogAmountFeature({
    transaction_type: 'expense',
    amount: 150000,
  });
  assert.ok(logVal !== null);
  assert.ok(Math.abs(logVal - Math.log1p(150000)) < 1e-12);

  assert.equal(
    buildExpenseLogAmountFeature({ transaction_type: 'income', amount: 150000 }),
    null,
  );
  assert.equal(
    buildExpenseLogAmountFeature({ transaction_type: 'expense', amount: 0 }),
    null,
  );
});

test('parser extracts SeaBank QRIS receipt fields accurately', () => {
  const sampleText = [
    'SeaBank',
    'Transaksi Berhasil',
    'QRIS',
    'Ke Toko ATK Simulasi A',
    'Total Rp 73.500',
    'Waktu Transaksi 18/04/2026 14:25:10',
    'ID Transaksi 2026041843505378189141369',
  ].join('\n');

  const evidence = parseTransactionText(sampleText, 84.91);
  assert.equal(evidence.platform, 'SeaBank');
  assert.equal(evidence.activity, 'qris_payment');
  assert.equal(evidence.status, 'completed');
  assert.equal(evidence.amount, 73500);
  assert.equal(evidence.transaction_date, '2026-04-18');
  assert.equal(evidence.transaction_time, '14:25:10');
  assert.equal(evidence.recipient, 'Toko ATK Simulasi A');
  assert.equal(evidence.transaction_id, '2026041843505378189141369');
  assert.equal(evidence.balance_direction, 'outgoing');
  assert.equal(evidence.needs_review, false);
});

test('parser extracts Pertamina SPBU receipt and Indonesian date', () => {
  const sampleText = [
    'PERTAMINA',
    'SPBU 34.12345',
    'Tanggal: 21 Oktober 2026',
    'Total Harga Rp 150.000',
  ].join('\n');

  assert.equal(extractAmount(sampleText), 150000);
  assert.equal(extractDate(sampleText), '2026-10-21');

  const evidence = parseTransactionText(sampleText, 78.5);
  assert.equal(evidence.platform, 'Pertamina');
  assert.equal(evidence.activity, 'purchase');
  assert.equal(evidence.merchant, 'SPBU 34.12345');
  assert.equal(evidence.status, 'not_shown');
  assert.equal(evidence.balance_direction, 'outgoing');
});

test('parser rejects invalid calendar dates and handles unreadable OCR text gracefully', () => {
  assert.equal(extractDate('Tanggal: 31/02/2026'), null);

  const emptyEvidence = parseTransactionText('', null);
  assert.equal(emptyEvidence.amount, null);
  assert.equal(emptyEvidence.transaction_date, null);
  assert.equal(emptyEvidence.needs_review, true);
  assert.ok(emptyEvidence.warnings.includes('Nominal tidak berhasil diekstrak.'));
  assert.ok(emptyEvidence.warnings.includes('Tanggal tidak berhasil diekstrak.'));
});

test('matching detects AMOUNT_MISMATCH, DATE_MISMATCH, DUPLICATE_EVIDENCE_ID, and LOW_OCR_CONFIDENCE', () => {
  const tx = {
    transaction_id: 'TRX001',
    transaction_date: '2026-04-18',
    transaction_type: 'expense',
    amount: 100000,
    category: 'consumption',
    source: 'Toko Makan',
    description: 'Konsumsi rapat',
  };

  const evidence = parseTransactionText(
    [
      'SeaBank',
      'Transaksi Berhasil',
      'QRIS',
      'Total Rp 73.500',
      '18/04/2026',
      'ID Transaksi 2026041843505378189141369',
    ].join('\n'),
    52.0,
  );

  const history = [
    {
      transaction_date: '2026-04-10',
      transaction_type: 'expense',
      amount: 73500,
      category: 'consumption',
      source: 'Toko Makan',
      evidence_transaction_id: '2026041843505378189141369',
    },
  ];

  const matching = matchTransaction(tx, evidence, history);
  assert.equal(matching.status, 'suspected_anomaly');
  assert.equal(matching.checks.amount, 'mismatch');
  assert.equal(matching.checks.date, 'match');
  assert.equal(matching.checks.duplicate_transaction_id, true);

  const codes = matching.flags.map((f) => f.code);
  assert.ok(codes.includes('AMOUNT_MISMATCH'));
  assert.ok(codes.includes('DUPLICATE_EVIDENCE_ID'));
  assert.ok(codes.includes('LOW_OCR_CONFIDENCE'));

  const mismatchFlag = matching.flags.find((f) => f.code === 'AMOUNT_MISMATCH');
  assert.equal(mismatchFlag?.difference, 26500);
});

test('duplicate detection identifies matching historical transaction', () => {
  const history = [
    {
      transaction_date: '2026-10-20',
      transaction_type: 'expense',
      amount: 750000,
      category: 'equipment',
      source: 'Operasional',
      evidence_transaction_id: null,
    },
  ];

  const dup = checkDuplicateTransaction(
    {
      transaction_date: '2026-10-20',
      transaction_type: 'expense',
      amount: 750000,
      source: '  operasional  ',
    },
    history,
  );
  assert.equal(dup.is_duplicate, true);

  const notDup = checkDuplicateTransaction(
    {
      transaction_date: '2026-10-21',
      transaction_type: 'expense',
      amount: 750000,
      source: 'Operasional',
    },
    history,
  );
  assert.equal(notDup.is_duplicate, false);
});

test('analyzeTransactionOffline merges OCR, matching, duplicate, and ML flags consistently', async () => {
  const tx = {
    transaction_id: 'TRX-OFFLINE-1',
    transaction_date: '2026-11-16',
    transaction_type: 'expense',
    amount: 4500000,
    category: 'consumption',
    source: 'Toko Makan C',
    description: 'Pengeluaran besar',
  };

  const result = await analyzeTransactionOffline(
    tx,
    {
      text: [
        'SeaBank',
        'Transaksi Berhasil',
        'QRIS',
        'Total Rp 4.500.000',
        '16/11/2026',
        'ID Transaksi TRX999888777',
      ].join('\n'),
      ocr_used: true,
      ocr_confidence: 91.5,
      file_type: 'image',
    },
    [],
    async () => ({
      available: true,
      applicable: true,
      prediction: -1,
      is_anomaly: true,
      decision_score: -0.049285,
      message: 'Pengeluaran terindikasi tidak wajar.',
    }),
  );

  assert.equal(result.transaction_id, 'TRX-OFFLINE-1');
  assert.equal(result.status, 'needs_review');
  assert.equal(result.machine_learning.is_anomaly, true);
  assert.ok(result.flags.some((f) => f.code === 'ML_ANOMALY'));
});

test('detectProofKind and getFileDetails recognize image, PDF, DOCX, XLSX, and XLSM formats', () => {
  assert.equal(detectProofKind({ uri: 'file:///a/bukti.jpg' }), 'image');
  assert.equal(detectProofKind({ uri: 'file:///a/bukti.webp' }), 'image');
  assert.equal(detectProofKind({ uri: 'file:///a/struk.pdf' }), 'pdf');
  assert.equal(
    detectProofKind({ uri: 'content://doc/1', mimeType: 'application/pdf' }),
    'pdf',
  );
  assert.equal(detectProofKind({ uri: 'file:///a/nota.docx' }), 'docx');
  assert.equal(detectProofKind({ uri: 'file:///a/rekap.xlsx' }), 'excel');
  assert.equal(detectProofKind({ uri: 'file:///a/rekap.xlsm' }), 'excel');
  assert.equal(detectProofKind({ uri: 'file:///a/file.txt' }), null);

  assert.deepEqual(
    getFileDetails({
      uri: 'content://doc/1',
      name: 'invoice.pdf',
      mimeType: 'application/pdf',
    }),
    { name: 'bukti-transaksi.pdf', type: 'application/pdf' },
  );
  assert.deepEqual(
    getFileDetails({ uri: 'file:///a/laporan.xlsx' }),
    {
      name: 'bukti-transaksi.xlsx',
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  );
});

test('extractDocxTextFromBytes and extractExcelTextFromBytes parse real DOCX and XLSX files offline', () => {
  const venvPython = path.join(
    projectRoot,
    'ai_backend',
    '.venv',
    'Scripts',
    'python.exe',
  );
  if (!fs.existsSync(venvPython)) {
    throw new Error(`Python venv tidak ditemukan untuk membuat fixture DOCX/XLSX: ${venvPython}`);
  }

  const fixtureDir = path.join(outDir, 'fixtures');
  fs.mkdirSync(fixtureDir, { recursive: true });
  const docxPath = path.join(fixtureDir, 'bukti.docx');
  const xlsxPath = path.join(fixtureDir, 'bukti.xlsx');

  const pyScript = [
    'import sys',
    'from docx import Document',
    'from openpyxl import Workbook',
    'doc = Document()',
    'doc.add_paragraph("SeaBank")',
    'doc.add_paragraph("Transaksi Berhasil")',
    'doc.add_paragraph("QRIS")',
    'table = doc.add_table(rows=2, cols=2)',
    'table.rows[0].cells[0].text = "Tanggal"',
    'table.rows[0].cells[1].text = "18/04/2026"',
    'table.rows[1].cells[0].text = "Total"',
    'table.rows[1].cells[1].text = "Rp 150.000"',
    'doc.save(sys.argv[1])',
    'wb = Workbook()',
    'ws = wb.active',
    'ws.title = "BuktiKas"',
    'ws.append(["SeaBank", "Transaksi Berhasil"])',
    'ws.append(["QRIS", "18/04/2026"])',
    'ws.append(["Total", 250000])',
    'wb.save(sys.argv[2])',
  ].join('\n');

  execFileSync(venvPython, ['-c', pyScript, docxPath, xlsxPath], {
    cwd: projectRoot,
    stdio: 'inherit',
  });

  const docxText = extractDocxTextFromBytes(fs.readFileSync(docxPath));
  assert.ok(docxText.includes('SeaBank'));
  assert.ok(docxText.includes('Tanggal | 18/04/2026'));
  assert.ok(docxText.includes('Total | Rp 150.000'));

  const docxEvidence = parseTransactionText(docxText, null);
  assert.equal(docxEvidence.platform, 'SeaBank');
  assert.equal(docxEvidence.amount, 150000);
  assert.equal(docxEvidence.transaction_date, '2026-04-18');
  assert.equal(docxEvidence.status, 'completed');

  const xlsxText = extractExcelTextFromBytes(fs.readFileSync(xlsxPath));
  assert.ok(xlsxText.includes('[SHEET: BuktiKas]'));
  assert.ok(xlsxText.includes('Total | 250000'));

  const xlsxEvidence = parseTransactionText(xlsxText, null);
  assert.equal(xlsxEvidence.platform, 'SeaBank');
  assert.equal(xlsxEvidence.amount, 250000);
  assert.equal(xlsxEvidence.transaction_date, '2026-04-18');
});
