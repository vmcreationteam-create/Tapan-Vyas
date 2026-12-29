// Runs google-apps-script.js against stand-ins for Google's services.
import fs from 'node:fs';
import vm from 'node:vm';
import { expect, test } from '@playwright/test';

const code = fs.readFileSync('google-apps-script.js', 'utf8');
const VALID = { name: 'Asha', email: 'asha@example.com', subject: 'Film', message: 'Hello' };

function load() {
  const rows = [];
  const emails = [];
  const cache = new Map();
  const range = { setFontWeight: () => range, setBackground: () => range };
  const sheet = { getLastRow: () => rows.length, appendRow: (row) => rows.push(row), getRange: () => range, setFrozenRows() {} };
  const context = vm.createContext({
    console: { error() {} },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getActiveSheet: () => sheet }) },
    MailApp: { sendEmail: (email) => emails.push(email) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    ContentService: { MimeType: {}, createTextOutput: (text) => ({ text, setMimeType() { return this; } }) },
  });
  vm.runInContext(code, context);
  const post = (body) => JSON.parse(context.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).text).result;
  return { post, rows, emails };
}

test('saves the message and emails only the site owner', () => {
  const { post, rows, emails } = load();
  expect(post(VALID)).toBe('success');
  expect(rows).toHaveLength(2);
  expect(emails).toHaveLength(1);
  expect(emails[0].to).not.toBe(VALID.email);
  expect(emails[0].replyTo).toBe(VALID.email);
});

test('stores formulas as plain text and trims long messages', () => {
  const { post, rows } = load();
  post({ ...VALID, name: '=IMPORTXML("https://example.com")', message: '='.repeat(9000) });
  const [, ...cells] = rows[1];
  for (const cell of cells) expect(cell.startsWith("'")).toBe(true);
  expect(cells[3]).toHaveLength(5001);
});

test('rejects bad input, ignores bots and limits how many get through', () => {
  const { post, rows, emails } = load();
  expect(post('not json')).toBe('error');
  expect(post({ ...VALID, email: 'a@b.com,c@d.com' })).toBe('error');
  expect(post({ ...VALID, message: '  ' })).toBe('error');
  expect(post({ ...VALID, leave_blank: 'x' })).toBe('success');
  expect(rows).toHaveLength(0);

  const results = Array.from({ length: 25 }, () => post(VALID));
  expect(results.filter((r) => r === 'success')).toHaveLength(20);
  expect(emails).toHaveLength(20);
});
