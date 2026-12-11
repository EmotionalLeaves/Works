/*SITE_URL*/
// Small helpers used on every page: copy buttons (an email address, an order) that say what happened.
// A button that relabels itself is clear enough to look at and unreliable to listen to: a
// screen reader isn't obliged to re-read the control you are already standing on. Whatever
// those buttons say also goes here, to a status line that is announced and never seen.
var announce = (function () {
  var heard = null;
  return function (msg) {
    if (!heard) {
      heard = document.createElement('p');
      heard.className = 'spoken';
      heard.setAttribute('role', 'status');
      heard.setAttribute('aria-live', 'polite');
      document.body.appendChild(heard);
    }
    heard.textContent = '';
    setTimeout(function () { heard.textContent = msg; }, 50);
  };
})();

(function () {
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var label = btn.textContent;
      var say = function (msg) { btn.textContent = msg; announce(msg); setTimeout(function () { btn.textContent = label; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { say('Copied'); }, function () { say('Press and hold to copy'); });
      } else { say('Press and hold to copy'); }
    });
  });
})();

// "Ready by" estimate: turns the turnaround into a real date from today, so people know when to expect their knives.
(function () {
  var el = document.querySelector('time[data-readyby]');
  if (!el) return;
  var days = parseInt(el.getAttribute('data-readyby'), 10);
  if (!days) return;
  try {
    var d = new Date();
    d.setDate(d.getDate() + days);
    // The shop works around weekday kitchen shifts, so a weekend finish rolls to the Monday.
    if (d.getDay() === 6) d.setDate(d.getDate() + 2);
    else if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    // Format the date in the page's language, not the browser's: the sentence around it is
    // English, and "sharp again by 12月14日月曜日" is nobody's idea of a readable promise.
    var lang = document.documentElement.lang || 'en-US';
    el.textContent = 'by ' + d.toLocaleDateString(lang, { weekday: 'long', month: 'long', day: 'numeric' });
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    el.setAttribute('datetime', d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
  } catch (e) {}
})();

// "Remind me in 3 months": builds a one-event calendar file on the phone; nothing is sent anywhere.
(function () {
  if (!window.Blob || !window.URL) return;
  document.querySelectorAll('[data-remind]').forEach(function (btn) {
  var wrap = btn.closest('.remind');
  if (wrap && !wrap.hasAttribute('data-after-send')) wrap.hidden = false;
  btn.addEventListener('click', function () {
    var days = Number(btn.getAttribute('data-remind'));
    var d = new Date(); d.setDate(d.getDate() + days);
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var day = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var next = new Date(d); next.setDate(next.getDate() + 1);
    var dayEnd = next.getFullYear() + pad(next.getMonth() + 1) + pad(next.getDate());
    var now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    // A calendar entry is read outside the browser, long after this page is closed,
    // so it always carries the real site address — not location.origin, which is
    // "file://" for the offline copy and a preview host on a preview.
    var site = SITE_URL;
    // The entry is read three months on, in a calendar, with nothing around it: it has to say
    // whose reminder it is. Commas, semicolons and backslashes are separators in this format.
    var icsText = function (t) { return String(t).replace(/[\\;,]/g, function (c) { return '\\' + c; }); };
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//' + icsText(SITE_NAME) + '//Reminder//EN',
      'BEGIN:VEVENT', 'UID:' + stamp + '-reminder@' + site.replace(/^https?:\/\//, ''), 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + day, 'DTEND;VALUE=DATE:' + dayEnd,
      'SUMMARY:Knives due for sharpening (' + icsText(SITE_NAME) + ')', 'DESCRIPTION:Book at ' + site + '/book/',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    // Say the date either way. A browser inside another app may quietly refuse the
    // download, and the button used to claim "Reminder created" without knowing whether
    // anything had been created — a promise it had no way to keep. The date is the part
    // that is useful even when the file never arrives.
    var lang = document.documentElement.lang || 'en-US';
    var when = d.toLocaleDateString(lang, { month: 'long', day: 'numeric' });
    // There is already a line beside the button saying what it does; once it has been
    // pressed, what it did is the more useful thing for it to say.
    var note = btn.parentNode.querySelector('.small') || (function () {
      var p = document.createElement('span');
      p.className = 'small';
      btn.parentNode.insertBefore(p, btn.nextSibling);
      return p;
    })();
    try {
      var a = document.createElement('a');
      var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.href = url;
      a.download = 'knife-sharpening-reminder.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      btn.textContent = 'Reminder file saved';
      note.textContent = 'Open it to put ' + when + ' in your calendar.';
      announce('Reminder file saved for ' + when);
    } catch (err) {
      btn.textContent = 'Couldn\u2019t make the file here';
      note.textContent = 'Set yourself a reminder for ' + when + ' instead.';
      announce('Couldn\u2019t make a calendar file. Set a reminder for ' + when + '.');
    }
  });
  });
})();

// Phone menu: Escape or a tap outside closes it, and focus returns to the Menu button.
(function () {
  var menu = document.querySelector('.menu');
  if (!menu) return;
  var close = function () { if (menu.open) { menu.open = false; menu.querySelector('summary').focus(); } };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
})();

// Forms that write an email (restaurant quotes, questions): fill in the email app, with a Copy fallback.
(function () {
  // These controls only do anything with scripting, so the markup ships them hidden and a
  // plain sentence stands in. Turn them on here and take the sentence away.
  document.querySelectorAll('.copy-btn[hidden]').forEach(function (b) { b.hidden = false; });
  document.querySelectorAll('form[data-mailto]').forEach(function (f) {
    f.querySelectorAll('.js-only').forEach(function (e) { e.hidden = false; });
    f.querySelectorAll('.no-js').forEach(function (e) { e.hidden = true; });
  });
  document.querySelectorAll('form[data-mailto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [];
      f.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (!el.value || el.disabled) return;
        if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
        if (!el.labels || !el.labels[0]) return;
        // A label that already ends in a question mark would read "How often?: Weekly".
        // "Your name" is right on the form and wrong in the email, where the person reading
        // it is the one being written to.
        var label = el.getAttribute('data-email-label') || el.labels[0].textContent.replace(/\s+/g, ' ').trim().replace(/[?:\s]+$/, '');
        lines.push(label + ': ' + el.value);
      });
      var to = f.getAttribute('data-mailto');
      var first = f.querySelector('input');
      var subject = (f.getAttribute('data-subject') || 'Message') + (first && first.value ? ': ' + first.value : '');
      // The person filling this in sees the draft in their mail app before they send it, and
      // a bare list of labelled fields reads like a form dump rather than a message from them.
      var intro = f.getAttribute('data-intro');
      // Anything else the page worked out with the person, such as the kitchen estimate
      // they built beside the quote form, goes under their answers.
      var extra = f.getAttribute('data-extra');
      var text = (intro ? intro + '\n\n' : '') + lines.join('\n') + (extra ? '\n\n' + extra : '');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      var st = f.querySelector('.quote-status');
      if (st) st.textContent = 'Your email app should open with this filled in. If it doesn’t, copy the details and send them to ' + to + '.';
      var copy = f.querySelector('.quote-copy');
      if (copy) {
        copy.hidden = false;
        // A browser inside another app often has no clipboard at all, which left this button
        // doing nothing whatever, with the message it had composed reachable from nowhere.
        var byHand = function (why) {
          var box = f.querySelector('[data-quote-text]');
          if (!box) {
            box = document.createElement('textarea');
            box.className = 'order-fallback';
            box.setAttribute('data-quote-text', '');
            box.setAttribute('readonly', '');
            box.setAttribute('rows', '9');
            box.setAttribute('aria-label', 'Your message, to copy by hand');
            copy.parentNode.insertBefore(box, copy.nextSibling);
          }
          box.value = text;
          box.hidden = false;
          copy.textContent = why;
          if (st) st.textContent = why + ' It is in the box — press and hold to copy it, then send it to ' + to + '.';
          announce(why);
          try { box.focus(); box.setSelectionRange(0, box.value.length); } catch (e) {}
        };
        copy.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () { copy.textContent = 'Copied'; announce('Copied'); }, function () { byHand('Copy didn’t work here.'); });
          } else { byHand('This browser has no copy button.'); }
        };
      }
    });
  });
})();

// Printing the questions page gave a list of questions and no answers: a closed <details>
// keeps its content out of the printed page, and no stylesheet can bring it back. Open
// them for the print and put them back afterwards. The menu is excluded — the print
// stylesheet hides the header anyway, and an open menu in a PDF is just noise.
(function () {
  var wasOpen = [];
  var all = function () { return document.querySelectorAll('details:not(.menu)'); };
  addEventListener('beforeprint', function () {
    wasOpen = [];
    all().forEach(function (d) { wasOpen.push(d.open); d.open = true; });
  });
  addEventListener('afterprint', function () {
    all().forEach(function (d, i) { if (wasOpen[i] === false) d.open = false; });
  });
})();
