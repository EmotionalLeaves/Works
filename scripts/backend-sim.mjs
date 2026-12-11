// Runs backend/Code.gs in Node against stand-ins for Google's services: an in-memory sheet,
// a mail outbox and a lock. Used by check-backend.mjs, and by check-flow.mjs to answer the
// site's booking calls in a real browser, so the whole round trip is tested without Google.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const code = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'backend', 'Code.gs'), 'utf8');

export function makeBackend() {
  const sheets = {}, outbox = [];
  const pad = (n) => String(n).padStart(2, '0');
  const sheet = (name) => ({
    rows: [],
    appendRow(r) { this.rows.push(r); },
    setFrozenRows() {},
    getDataRange() { const rows = this.rows; return { getValues: () => rows.map((r) => r.slice()) }; },
  });
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = sheet(n)) }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ text: t, setMimeType() { return this; } }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' }), getScriptTimeZone: () => 'America/Chicago' },
    Utilities: { formatDate: (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    MailApp: { sendEmail: (m) => outbox.push(m) },
    Math, JSON, String, Number, Date, Object, Array,
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  const get = (q) => JSON.parse(ctx.doGet({ parameter: q }).text);
  const post = (body) => JSON.parse(ctx.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).text);
  return { get, post, sheets, outbox, ctx };
}
