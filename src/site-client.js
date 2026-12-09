// Small helpers used on every page: copy buttons (an email address, an order) that say what happened.
(function () {
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var label = btn.textContent;
      var say = function (msg) { btn.textContent = msg; setTimeout(function () { btn.textContent = label; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { say('Copied'); }, function () { say('Press and hold to copy'); });
      } else { say('Press and hold to copy'); }
    });
  });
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
    var site = location.origin && location.origin !== 'null' ? location.origin : 'https://soteraworksllc.com';
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sotera Works//Reminder//EN',
      'BEGIN:VEVENT', 'UID:' + stamp + '-reminder@soteraworksllc.com', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + day, 'DTEND;VALUE=DATE:' + dayEnd,
      'SUMMARY:Get your knives sharpened', 'DESCRIPTION:Book at ' + site + '/book/',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'knife-sharpening-reminder.ics';
    document.body.appendChild(a); a.click(); a.remove();
    btn.textContent = 'Reminder created';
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
  document.querySelectorAll('form[data-mailto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [];
      f.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (el.value && el.labels && el.labels[0]) lines.push(el.labels[0].textContent + ': ' + el.value);
      });
      var to = f.getAttribute('data-mailto');
      var first = f.querySelector('input');
      var subject = (f.getAttribute('data-subject') || 'Message') + (first && first.value ? ': ' + first.value : '');
      var text = lines.join('\n');
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      var st = f.querySelector('.quote-status');
      if (st) st.textContent = 'Your email app should open with this filled in. If it doesn\'t, copy the details and send them to ' + to + '.';
      var copy = f.querySelector('.quote-copy');
      if (copy) {
        copy.hidden = false;
        copy.onclick = function () {
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { copy.textContent = 'Copied'; }, function () { copy.textContent = 'Copy didn\'t work here'; });
        };
      }
    });
  });
})();
