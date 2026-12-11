/**
 * Sotera Works booking backend: a Google Apps Script web app. Free, runs on your Google
 * account, and keeps every booking, question and quote request in a Google Sheet.
 *
 * Setup (once, about ten minutes, easiest on a computer or in "desktop site" mode):
 *   1. Make a new Google Sheet. Call it "Sotera Works bookings".
 *   2. In it: Extensions > Apps Script. Delete what's there, paste this whole file, save.
 *   3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone.
 *      Deploy, allow the permissions it asks for, and copy the web app URL.
 *   4. Put that URL in data/site.json as "bookingEndpoint" and commit.
 * The full walk-through is in OWNER-GUIDE.md under "Turning on booking".
 *
 * What it does:
 *   GET  ?action=full  -> the drop-off times and pickup windows already taken, so the site
 *                         greys them out and two people can't book the same one.
 *   POST (JSON)        -> a booking, a question or a quote request. Bookings are checked
 *                         against what's taken, written to the "Bookings" tab, and emailed to
 *                         you; the customer gets a confirmation if they gave an email.
 * To cancel a booking, change its Status cell to "Cancelled": the time opens up again.
 */

var OWNER_EMAIL = '';            // leave empty to use the Google account that deployed this
var BUSINESS = 'Sotera Works';
var PICKUP_PER_WINDOW = 4;       // how many pickups fit in one weekend window
var HEAD = ['Received', 'Reference', 'Type', 'Status', 'Method', 'Date', 'Time', 'Name', 'Email or phone', 'Address', 'Knives', 'Total', 'Items', 'Notes'];

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(name === 'Bookings' ? HEAD : ['Received', 'Type', 'Email or phone', 'Subject', 'Message']); sh.setFrozenRows(1); }
  return sh;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function owner_() { return OWNER_EMAIL || Session.getEffectiveUser().getEmail(); }
function todayKey_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
function cellKey_(v) { return v instanceof Date ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(v); }

// Every taken slot from today on, as "method|date|time".
function fullSlots_() {
  var rows = sheet_('Bookings').getDataRange().getValues().slice(1);
  var today = todayKey_(), count = {};
  rows.forEach(function (r) {
    if (r[2] !== 'booking' || String(r[3]).toLowerCase() === 'cancelled' || !r[5]) return;
    var day = cellKey_(r[5]);
    if (day < today) return;
    var k = r[4] + '|' + day + '|' + r[6];
    count[k] = (count[k] || 0) + 1;
  });
  return Object.keys(count).filter(function (k) {
    return k.indexOf('pickup|') === 0 ? count[k] >= PICKUP_PER_WINDOW : count[k] >= 1;
  });
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'full') return json_({ ok: true, full: fullSlots_() });
  return json_({ ok: true, service: BUSINESS + ' bookings' });
}

function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').slice(0, n || 500); }

function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }
  if (b.website) return json_({ ok: true, ref: 'SW-0000' });      // a bot filled the hidden field
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (b.type === 'booking') return booking_(b);
    if (b.type === 'question' || b.type === 'quote') return message_(b);
    return json_({ ok: false, error: 'unknown type' });
  } finally { lock.releaseLock(); }
}

function booking_(b) {
  var method = clean_(b.method, 20);
  if (['drop-off', 'pickup', 'mail-in'].indexOf(method) < 0) return json_({ ok: false, error: 'bad method' });
  if (!clean_(b.name, 100) || !clean_(b.reach, 200)) return json_({ ok: false, error: 'missing details' });
  if (method !== 'mail-in') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !b.time) return json_({ ok: false, error: 'missing time' });
    if (b.date <= todayKey_()) return json_({ ok: false, error: 'taken' });
    if (fullSlots_().indexOf(method + '|' + b.date + '|' + b.time) >= 0) return json_({ ok: false, error: 'taken' });
  }
  var ref = 'SW-' + String(Math.floor(1000 + Math.random() * 9000));
  var items = (b.items || []).map(function (x) { return clean_(x, 200); }).join('\n');
  sheet_('Bookings').appendRow([new Date(), ref, 'booking', 'Booked', method, method === 'mail-in' ? '' : b.date, method === 'mail-in' ? '' : clean_(b.time, 40),
    clean_(b.name, 100), clean_(b.reach, 200), clean_(b.address, 300), Number(b.knives) || 0, Number(b.total) || 0, items, clean_(b.notes, 2000)]);
  var subject = 'Booking ' + ref + ': ' + clean_(b.name, 100) + ', ' + method + (b.date ? ', ' + b.date + ' ' + b.time : '');
  MailApp.sendEmail({ to: owner_(), subject: subject, body: clean_(b.text, 8000), replyTo: /@/.test(b.reach) ? clean_(b.reach, 200) : owner_() });
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(b.reach).trim())) {
    MailApp.sendEmail({ to: String(b.reach).trim(), subject: 'Booked: knife sharpening with ' + BUSINESS + ' (' + ref + ')',
      body: 'Thanks, ' + clean_(b.name, 100) + '. This is booked.\n\n' + clean_(b.text, 8000) + '\n\nReference ' + ref + '. Reply to this email to change or cancel.',
      replyTo: owner_() });
  }
  return json_({ ok: true, ref: ref });
}

function message_(b) {
  sheet_('Messages').appendRow([new Date(), b.type, clean_(b.reach, 200), clean_(b.subject, 200), clean_(b.text, 8000)]);
  MailApp.sendEmail({ to: owner_(), subject: clean_(b.subject, 200) || 'Message from the site', body: clean_(b.text, 8000),
    replyTo: /@/.test(b.reach) ? clean_(b.reach, 200) : owner_() });
  return json_({ ok: true });
}
