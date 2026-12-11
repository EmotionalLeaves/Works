// The booking backend (backend/Code.gs) can't run here, so it is run against stand-ins for
// Google's services and held to what the site relies on: a booking is recorded and both
// people are emailed, a taken time can't be booked twice, pickup windows hold their
// capacity, a cancelled booking frees its time, and junk is refused.
import { makeBackend } from './backend-sim.mjs';

const fails = [];
const check = (what, ok, got) => { if (!ok) fails.push(`${what}${got === undefined ? '' : ` (got ${JSON.stringify(got)})`}`); };
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const B = (over) => ({ type: 'booking', method: 'drop-off', date: day(2), time: '5:00 pm', name: 'Sam', reach: 'sam@example.com', items: ['2 × Knife'], knives: 2, total: 30.03, text: 'Hello', ...over });

const be = makeBackend();
const r1 = be.post(B());
check('a booking is accepted with a reference', r1.ok && /^SW-\d{4}$/.test(r1.ref), r1);
check('the booking is written to the Bookings tab', be.sheets.Bookings && be.sheets.Bookings.rows.length === 2, be.sheets.Bookings && be.sheets.Bookings.rows.length);
check('the owner and the customer are both emailed', be.outbox.length === 2 && be.outbox[0].to === 'owner@example.com' && be.outbox[1].to === 'sam@example.com', be.outbox.map((m) => m.to));
check('the taken time is reported', be.get({ action: 'full' }).full.includes(`drop-off|${day(2)}|5:00 pm`), be.get({ action: 'full' }));
check('the same drop-off time cannot be booked twice', be.post(B({ name: 'Alex' })).error === 'taken');
check('a phone number gets no confirmation email', (be.post(B({ time: '5:30 pm', reach: '402 555 0100' })), be.outbox.length === 3), be.outbox.length);
for (let i = 0; i < 3; i++) be.post(B({ method: 'pickup', time: '9 am to noon', date: day(3) }));
check('a pickup window takes more than one booking', !be.get({ action: 'full' }).full.includes(`pickup|${day(3)}|9 am to noon`));
be.post(B({ method: 'pickup', time: '9 am to noon', date: day(3) }));
check('a pickup window fills at its capacity', be.get({ action: 'full' }).full.includes(`pickup|${day(3)}|9 am to noon`));
check('a full pickup window refuses one more', be.post(B({ method: 'pickup', time: '9 am to noon', date: day(3) })).error === 'taken');
be.sheets.Bookings.rows[1][3] = 'Cancelled';
check('cancelling a booking frees its time', !be.get({ action: 'full' }).full.includes(`drop-off|${day(2)}|5:00 pm`));
check('today and the past cannot be booked', be.post(B({ date: day(0), time: '6:00 pm' })).error === 'taken');
check('mail-in needs no time', be.post(B({ method: 'mail-in', date: '', time: '' })).ok);
check('a booking without a name is refused', be.post(B({ name: '', time: '4:30 pm' })).ok === false);
check('an unknown method is refused', be.post(B({ method: 'teleport' })).ok === false);
check('a broken request is refused', be.post('{not json').ok === false);
const before = be.sheets.Bookings.rows.length;
check('a bot filling the hidden field is quietly dropped', be.post(B({ website: 'spam', time: '4:30 pm' })).ok && be.sheets.Bookings.rows.length === before);
const q = be.post({ type: 'question', subject: 'Question: Dee', text: 'Pizza wheels?', reach: 'dee@example.com' });
check('a question is recorded and emailed', q.ok && be.sheets.Messages.rows.length === 2 && be.outbox.at(-1).replyTo === 'dee@example.com');

if (fails.length) { console.error('The booking backend is wrong:\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('OK: the booking backend records bookings, emails both sides, never double-books a time, and refuses junk');
