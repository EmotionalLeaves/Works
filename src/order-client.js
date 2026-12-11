// Booking on the Book page: pick knives, a way of handing them over and a time, see the
// total with tax, then book. With a booking endpoint set (the Google Apps Script in
// backend/), the booking is sent and confirmed on the page; without one, the same button
// opens the customer's email app with the booking written out, as before.
(function () {
  var root = document.getElementById('order');
  if (!root) return;
  var d = JSON.parse(root.getAttribute('data-order'));
  var counts = {};
  var resumed = false;
  var sentOn = '';
  var method = 'drop-off';
  var slot = null;          // { date: 'YYYY-MM-DD', time: '5:00 pm' } for drop-off and pickup
  var full = {};            // 'method|date|time' -> true when the backend says it is taken
  var STORE = 'sotera-order-v1';
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved) { counts = saved.counts || {}; method = saved.method || method; sentOn = saved.sent || ''; }
    // Knives already in the list a week later, with no word about where they came from,
    // reads either as a mistake or as an order that was already sent.
    resumed = Object.keys(counts).some(function (k) { return counts[k] > 0; });
  } catch (e) {}

  // A link like book/#mail-in opens the builder with that way of handing knives over picked.
  var fromHash = (location.hash || '').slice(1);
  if (['drop-off', 'pickup', 'mail-in'].indexOf(fromHash) >= 0) method = fromHash;

  // Cents only when there are cents, and a comma in the thousands: a kitchen ordering
  // its whole rotation can run past $1,000 and "$1247.40" reads like a part number.
  var methodWords = { 'drop-off': 'dropping off', pickup: 'weekend pickup', 'mail-in': 'mail-in' };
  var money = function (n) {
    var r = Math.round(n * 100) / 100;
    var t = r.toFixed(r % 1 ? 2 : 0);
    var dot = t.indexOf('.');
    var whole = dot < 0 ? t : t.slice(0, dot);
    return '$' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dot < 0 ? '' : t.slice(dot));
  };
  var rows = root.querySelector('.order-rows');
  var items = d.items.concat(d.addons);

  // The rows are in the HTML already (see orderRows in build.mjs): find each one and wire
  // it up, rather than building it here and shoving the rest of the page down on arrival.
  items.forEach(function (it) {
    var row = rows.querySelector('.order-row[data-id="' + it.id + '"]');
    if (!row) return;
    var step = row.querySelector('.stepper');
    var btns = step.querySelectorAll('button');
    var minus = btns[0], plus = btns[1];
    minus.addEventListener('click', function () { counts[it.id] = Math.max(0, (counts[it.id] || 0) - 1); render(); });
    plus.addEventListener('click', function () { counts[it.id] = Math.min(99, (counts[it.id] || 0) + 1); render(); });
    it.out = step.querySelector('output'); it.row = row; it.minus = minus;
  });

  root.querySelectorAll('input[name="method"]').forEach(function (r) {
    r.checked = r.value === method;
    // Printed, the page keeps the way you chose and drops the other two.
    if (r.parentElement) r.parentElement.classList.toggle('is-chosen', r.checked);
    r.addEventListener('change', function () { method = r.value; shownDay = null; render(); });
  });

  // "knives", or "items" when shears or scissors are in the order.
  function noun(t) {
    var shears = d.items.some(function (it) { return /shears|scissors/i.test(it.name) && counts[it.id]; });
    return shears ? (t.knives === 1 ? ' item' : ' items') : (t.knives === 1 ? ' knife' : ' knives');
  }
  function totals() {
    var knives = 0, work = 0, lines = [], detail = [];
    d.items.forEach(function (it) {
      var n = counts[it.id] || 0;
      if (!n) return;
      knives += n; work += n * it.price;
      lines.push(n + ' \u00d7 ' + it.name + ' (' + money(it.price) + (n > 1 ? ' each)' : ')'));
      detail.push([n + ' \u00d7 ' + it.name, n * it.price]);
    });
    d.addons.forEach(function (it) {
      var n = counts[it.id] || 0;
      if (!n) return;
      work += n * it.price;
      lines.push(n + ' \u00d7 ' + it.name + ' (+' + money(it.price) + (n > 1 ? ' each)' : ')'));
      detail.push([n + ' \u00d7 ' + it.name, n * it.price]);
    });
    var t = { knives: knives, work: work, lines: lines, detail: detail, adjust: [], notes: [], tips: [] };
    if (knives >= d.bundle.knives) {
      t.adjust.push(['Bundle, ' + d.bundle.knives + ' or more knives (' + d.bundle.percent + '% off)', -work * d.bundle.percent / 100]);
    }
    if (method === 'pickup') {
      t.notes.push('Pickup is for ' + d.pickup.area + ' only for now.');
      if (knives >= d.pickup.freeFrom) t.adjust.push(['Weekend pickup and return (free for ' + d.pickup.freeFrom + '+ knives)', 0]);
      else t.adjust.push(['Weekend pickup and return', d.pickup.fee]);
    }
    if (method === 'mail-in') {
      // Priced per box, which the prices page says too. Naming it here keeps a big
      // order from reading as though one box takes the lot.
      t.adjust.push(['Insured return shipping, one box', d.mailIn.shipping]);
      if (knives && knives < d.mailIn.minimum) t.notes.push('Mail-in orders need at least ' + d.mailIn.minimum + ' knives.');
    }
    t.beforeTax = work + t.adjust.reduce(function (a, b) { return a + b[1]; }, 0);
    // Sales tax on the whole, delivery and pickup charges included, as the shop's state
    // counts them part of the sale. Rounded to the cent the way a register would.
    t.tax = d.tax ? Math.round(t.beforeTax * d.tax.rate) / 100 : 0;
    t.total = t.beforeTax + t.tax;
    // Gentle nudges toward the discounts, only when close.
    var toBundle = d.bundle.knives - knives;
    if (knives > 0 && toBundle > 0 && toBundle <= 2) t.tips.push('Add ' + toBundle + ' more ' + (toBundle === 1 ? 'knife' : 'knives') + ' and the sharpening is ' + d.bundle.percent + '% off.');
    var toFree = d.pickup.freeFrom - knives;
    if (method === 'pickup' && knives > 0 && toFree > 0 && toFree <= 3) t.tips.push('Add ' + toFree + ' more ' + (toFree === 1 ? 'knife' : 'knives') + ' and pickup is free.');
    return t;
  }

  var sum = root.querySelector('.order-summary');
  var emailBtn = root.querySelector('[data-act="book"]');
  var copyBtn = root.querySelector('[data-act="copy"]');
  var status = root.querySelector('.order-status');
  var textBtn = root.querySelector('[data-act="text"]');
  var notReady = '';   // why the order can't be sent yet, shown if someone taps anyway
  var methodName = { 'drop-off': 'Drop-off', 'pickup': 'Weekend pickup', 'mail-in': 'Mail-in' };
  methodName['drop-off'] = d.dropOffLabel;

  // Subject line the owner can scan in an inbox: how many, which way, and who.
  var shortMethod = { 'drop-off': 'drop-off', 'pickup': 'weekend pickup', 'mail-in': 'mail-in' };
  function subject(t) {
    var who = field('od-name');
    return 'Booking: ' + t.knives + noun(t) + ', ' + shortMethod[method] + (slot && method !== 'mail-in' ? ', ' + slotWords(slot) : '') + (who ? ' (' + who + ')' : '');
  }
  var field = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  function orderText(t) {
    var out = ['Hello, I’d like to book sharpening:', ''].concat(t.lines.map(function (l) { return '- ' + l; }));
    t.adjust.forEach(function (a) { out.push('- ' + a[0] + ': ' + (a[1] < 0 ? '-' : '') + money(Math.abs(a[1]))); });
    if (d.tax) out.push('- ' + d.tax.name + ' (' + d.tax.rate + '%): ' + money(t.tax));
    out.push('', 'Estimated total: ' + money(t.total), 'How: ' + methodName[method]);
    if (slot && method !== 'mail-in') out.push('When: ' + slotWords(slot));
    out.push('');
    out.push('Name: ' + field('od-name'), 'Phone or email: ' + field('od-reach'));
    // An empty field would arrive as a label and a dangling colon, so leave it out.
    var line = function (label, value) { if (value) out.push(label + ': ' + value); };
    if (method === 'pickup') line('Pickup address (and mailbox, mail room or in person)', field('od-address'));
    if (method === 'mail-in') line('Return address', field('od-address'));
    if (field('od-notes')) out.push('', 'Notes: ' + field('od-notes'));
    return out.join('\n');
  }
  // ---- when: days and times from the settings' hours, starting tomorrow ----
  var DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var keyOf = function (dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); };
  var dateOf = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
  var dayWords = function (k) { var dt = dateOf(k); return DAYN[dt.getDay()] + ', ' + MON[dt.getMonth()] + ' ' + dt.getDate(); };
  function slotWords(sl) { return dayWords(sl.date) + (method === 'pickup' ? ', ' : ' at ') + sl.time; }
  function openDays() {
    var rules = (d.hours && d.hours[method]) || [];
    var ahead = (d.hours && d.hours.daysAhead) || 14;
    var out = [];
    var base = new Date(); base.setHours(12, 0, 0, 0);
    for (var i = 1; i <= ahead; i++) {
      var dt = new Date(base.getTime()); dt.setDate(base.getDate() + i);
      var times = [];
      rules.forEach(function (r) { if (r.days.indexOf(dt.getDay()) >= 0) times = times.concat(r.times); });
      if (times.length) out.push({ key: keyOf(dt), times: times });
    }
    return out;
  }
  var isFull = function (k, tm) { return !!full[method + '|' + k + '|' + tm]; };
  var whenDays = root.querySelector('.when-days');
  var whenTimes = root.querySelector('.when-times');
  var shownDay = null;
  function chip(text, sub, on, off, act) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (on ? ' is-on' : '');
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on ? 'true' : 'false');
    if (off) { b.setAttribute('aria-disabled', 'true'); b.title = 'Taken'; }
    var t = document.createElement('span'); t.textContent = text; b.appendChild(t);
    b.appendChild(document.createTextNode(' '));
    if (sub) { var u = document.createElement('small'); u.textContent = sub; b.appendChild(u); }
    b.addEventListener('click', function () { if (!off) act(); });
    return b;
  }
  function renderWhen() {
    if (!whenDays || method === 'mail-in') return;
    var days = openDays();
    if (slot && !days.some(function (x) { return x.key === slot.date && x.times.indexOf(slot.time) >= 0; })) slot = null;
    if (!shownDay || !days.some(function (x) { return x.key === shownDay; })) shownDay = slot ? slot.date : (days[0] && days[0].key);
    whenDays.textContent = ''; whenTimes.textContent = '';
    days.forEach(function (x) {
      var dt = dateOf(x.key);
      var left = x.times.filter(function (tm) { return !isFull(x.key, tm); }).length;
      whenDays.appendChild(chip(DAYN[dt.getDay()], MON[dt.getMonth()] + ' ' + dt.getDate(), x.key === shownDay, !left, function () { shownDay = x.key; renderWhen(); }));
    });
    var day = days.filter(function (x) { return x.key === shownDay; })[0];
    if (day) day.times.forEach(function (tm) {
      var on = slot && slot.date === day.key && slot.time === tm;
      whenTimes.appendChild(chip(tm, '', on, isFull(day.key, tm), function () { slot = { date: day.key, time: tm }; render(); }));
    });
    if (!days.length) { var p = document.createElement('p'); p.className = 'small'; p.textContent = 'No times are open in the next two weeks. Book anyway and say when suits you in the notes.'; whenDays.appendChild(p); }
  }
  // Ask the backend which times are already taken, so two people can't book the same one.
  if (d.endpoint && window.fetch) {
    fetch(d.endpoint + (d.endpoint.indexOf('?') < 0 ? '?' : '&') + 'action=full').then(function (r) { return r.json(); }).then(function (j) {
      (j.full || []).forEach(function (k) { full[k] = true; });
      render();
    }).catch(function () {});
  }
  root.querySelectorAll('[data-fallback-only]').forEach(function (el) { el.hidden = !!d.endpoint; });

  root.querySelectorAll('.order-details input, .order-details textarea').forEach(function (el) {
    el.addEventListener('input', function () { render(); });
  });

  // aria-disabled only counts when it says "true" — an empty attribute means nothing to a screen reader.
  function setUnavailable(el, on) {
    if (on) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled');
  }

  function render() {
    items.forEach(function (it) {
      var n = counts[it.id] || 0;
      it.out.textContent = n;
      it.row.classList.toggle('is-on', n > 0);
      // At zero there is nothing to take away. Marked rather than disabled, so a
      // keyboard doesn't lose its place the moment the count reaches zero.
      setUnavailable(it.minus, n === 0);
    });
    var t = totals();
    sum.textContent = '';
    if (!t.lines.length) {
      var p = document.createElement('p'); p.className = 'order-empty';
      // No direction words: the knife list is above this box on a phone but beside it on a
      // computer, so 'above' is wrong half the time. Name the section instead.
      p.textContent = 'Add a knife to see your total.';
      sum.appendChild(p);
    } else {
      var dl = document.createElement('dl');
      var add = function (k, v, cls) {
        var dt = document.createElement('dt'); dt.textContent = k;
        var dd = document.createElement('dd'); dd.textContent = v;
        if (cls) { dt.className = cls; dd.className = cls; }
        dl.appendChild(dt); dl.appendChild(dd);
      };
      t.detail.forEach(function (row) { add(row[0], money(row[1])); });
      // The subtotal is the figure a discount or a fee is applied to. With one kind of
      // knife on the list it is that line again, word for word, so it isn't shown.
      if (t.adjust.length && t.detail.length > 1) add(t.knives + noun(t), money(t.work), 'subtotal');
      t.adjust.forEach(function (a) { add(a[0], a[1] === 0 ? 'Free' : (a[1] < 0 ? '−' : '') + money(Math.abs(a[1]))); });
      if (d.tax) add(d.tax.name + ' (' + d.tax.rate + '%)', money(t.tax), 'tax');
      add('Total', money(t.total), 'total');
      sum.appendChild(dl);
      var when = document.createElement('p'); when.className = 'order-when-line';
      when.textContent = method === 'mail-in' ? methodName[method] : (slot ? methodName[method].split(' at ')[0] + ': ' + slotWords(slot) : 'Pick a time under How and when.');
      sum.appendChild(when);
      var tax = document.createElement('p'); tax.className = 'order-tax';
      tax.textContent = 'An estimate: I confirm the price when I see the knives.' + (method === 'mail-in' && d.tax ? ' Outside ' + d.pickup.city + ', tax follows your address and is confirmed with your total.' : '');
      sum.appendChild(tax);
      t.notes.forEach(function (n) { var p = document.createElement('p'); p.className = 'order-warn'; p.textContent = n; sum.appendChild(p); });
      t.tips.forEach(function (n) { var p = document.createElement('p'); p.className = 'order-tip'; p.textContent = n; sum.appendChild(p); });
      if (!field('od-name') || !field('od-reach')) {
        var p2 = document.createElement('p'); p2.className = 'order-tip';
        p2.textContent = 'Add your name and an email or phone under Your details.';
        sum.appendChild(p2);
      }
    }
    root.querySelectorAll('[data-show]').forEach(function (el) {
      el.hidden = el.getAttribute('data-show').split(' ').indexOf(method) < 0;
    });
    root.querySelectorAll('.order-square').forEach(function (el) {
      el.hidden = el.getAttribute('data-for').split(' ').indexOf(method) < 0;
    });
    root.querySelectorAll('.od-why').forEach(function (el) { el.hidden = el.getAttribute('data-for') !== method; });
    // The label says "weekends" for a pickup, so the example beside it should not
    // suggest a Thursday. Only swaps when the site has no availability line of its own.
    // Each way of handing knives over says what it costs for the order in front of you
    // rather than in general — the fee for this order, or free, or the minimum it hasn't
    // reached yet. Every figure comes from the settings, never from a number typed here.
    // The static wording is the right answer at zero knives, so it comes back then.
    // The steppers each announce their own count. The total is the thing that changes on
    // every tap and belongs to none of them, so it is spoken here instead of leaving a
    // listener to go and find it.
    var spoken = root.querySelector('[data-spoken]');
    if (spoken) {
      spoken.textContent = t.knives
        ? t.knives + noun(t) + ', ' + money(t.total) + ' estimated total, ' + methodWords[method]
        : '';
    }

    root.querySelectorAll('input[name="method"]').forEach(function (r) {
      if (r.parentElement) r.parentElement.classList.toggle('is-chosen', r.value === method);
    });

    var fee = root.querySelector('[data-fee="pickup"]');
    if (fee) {
      fee.textContent = !t.knives ? d.pickup.city + ' only. $' + d.pickup.fee + ', free for ' + d.pickup.freeFrom + '+ knives'
        : t.knives >= d.pickup.freeFrom ? d.pickup.city + ' only. Free for this order'
        : d.pickup.city + ' only. $' + d.pickup.fee + ' for this order';
    }
    var mi = root.querySelector('[data-fee="mail-in"]');
    if (mi) {
      mi.textContent = !t.knives ? 'From anywhere in the US'
        : t.knives < d.mailIn.minimum ? 'From anywhere in the US. ' + d.mailIn.minimum + ' knives minimum'
        : 'From anywhere in the US. $' + d.mailIn.shipping + ' return';
    }

    root.querySelectorAll('[data-ph-pickup]').forEach(function (el) {
      el.placeholder = method === 'pickup' ? el.getAttribute('data-ph-pickup') : el.getAttribute('data-ph');
    });
    // An order needs at least one blade (add-ons alone aren't a job), and mail-in needs the minimum.
    var ready = t.knives > 0 && (method !== 'mail-in' || t.knives >= d.mailIn.minimum);
    var why = t.knives === 0
      ? (t.lines.length ? 'Add at least one knife or pair of shears \u2014 extras go with a blade.' : 'Add at least one knife first.')
      : (!ready ? 'Mail-in needs at least ' + d.mailIn.minimum + ' knives.' : '');
    renderWhen();
    setUnavailable(emailBtn, !ready);
    setUnavailable(copyBtn, !ready);
    var timed = method === 'mail-in' || !!slot;
    emailBtn.href = ready && timed && !d.endpoint ? 'mailto:' + d.email + '?subject=' + encodeURIComponent(subject(t)) + '&body=' + encodeURIComponent(orderText(t)) : '#order';
    if (textBtn) {
      setUnavailable(textBtn, !ready);
      textBtn.href = ready ? 'sms:' + d.phone.replace(/[^0-9+]/g, '') + '?body=' + encodeURIComponent(orderText(t)) : '#order';
    }
    notReady = why;
    try { localStorage.setItem(STORE, JSON.stringify({ counts: counts, method: method, sent: sentOn })); } catch (e) {}
  }

  function blocked(e) {
    if (e) e.preventDefault();
    status.textContent = notReady || 'Add at least one knife first.';
  }
  // Required contact details, by hand-over method. Returns the first missing field, or null.
  function missingDetail() {
    var need = [['od-name', 'your name'], ['od-reach', 'an email or phone number']];
    if (method === 'pickup') need.push(['od-address', 'the address to pick up from']);
    if (method === 'mail-in') need.push(['od-address', 'the address to send them back to']);
    for (var i = 0; i < need.length; i++) {
      var el = document.getElementById(need[i][0]);
      if (el && !el.value.trim()) return { el: el, what: need[i][1] };
    }
    return null;
  }
  function detailsMissing(e) {
    var m = missingDetail();
    if (!m) return false;
    if (e) e.preventDefault();
    status.textContent = 'Add ' + m.what + '.';
    m.el.focus();
    return true;
  }
  var sending = false;
  emailBtn.addEventListener('click', function (e) {
    if (emailBtn.hasAttribute('aria-disabled')) { blocked(e); return; }
    if (method !== 'mail-in' && !slot) {
      e.preventDefault();
      status.textContent = 'Pick a ' + (method === 'pickup' ? 'pickup window' : 'drop-off time') + ' first.';
      var first = whenDays && whenDays.querySelector('button:not([aria-disabled])'); if (first) first.focus();
      return;
    }
    if (detailsMissing(e)) return;
    if (!d.endpoint) {
      markSent();
      var later = document.querySelector('[data-after-send]'); if (later) later.hidden = false;
      status.textContent = 'Your email app should open with the booking filled in. Press send there and it’s booked once I reply. If no email app opens, use Copy booking and email ' + d.email + '.';
      return;
    }
    e.preventDefault();
    if (sending) return;
    sending = true;
    status.textContent = 'Booking…';
    var t = totals();
    var trap = document.getElementById('od-website');
    var payload = {
      type: 'booking', method: method, date: slot && method !== 'mail-in' ? slot.date : '', time: slot && method !== 'mail-in' ? slot.time : '',
      name: field('od-name'), reach: field('od-reach'), address: method === 'mail-in' || method === 'pickup' ? field('od-address') : '',
      notes: field('od-notes'), items: t.lines.concat(t.adjust.map(function (a) { return a[0] + ': ' + (a[1] < 0 ? '-' : '') + money(Math.abs(a[1])); })),
      knives: t.knives, total: Math.round(t.total * 100) / 100, tax: t.tax, text: orderText(t), website: trap ? trap.value : ''
    };
    fetch(d.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        sending = false;
        if (j && j.ok) { booked(j.ref, t); return; }
        if (j && j.error === 'taken') {
          full[method + '|' + slot.date + '|' + slot.time] = true; slot = null; render();
          status.textContent = 'Someone booked that time a moment ago. Pick another one.';
          return;
        }
        throw new Error((j && j.error) || 'refused');
      })
      .catch(function () {
        sending = false;
        // The booking must not be lost because the backend didn't answer: hand it to email.
        status.textContent = 'The booking system didn’t answer, so your email app is opening with the booking filled in instead. Press send there.';
        markSent();
        window.location.href = 'mailto:' + d.email + '?subject=' + encodeURIComponent(subject(t)) + '&body=' + encodeURIComponent(orderText(t));
      });
  });
  // Booked: the summary becomes the confirmation, with the reference and what happens next.
  function booked(ref, t) {
    markSent();
    var done = root.querySelector('.order-done');
    var h = document.createElement('h3'); h.textContent = 'Booked.';
    var p1 = document.createElement('p');
    p1.textContent = (method === 'mail-in' ? 'Mail-in, ' : methodName[method].split(' at ')[0] + ', ' + slotWords(slot) + '. ') + t.knives + noun(t) + ', ' + money(t.total) + ' estimated. Reference ' + ref + '.';
    var p2 = document.createElement('p');
    p2.textContent = /@/.test(field('od-reach')) ? 'A confirmation is on its way to ' + field('od-reach') + '.' : 'I’ll confirm by text or call within a day.';
    if (method === 'mail-in') p2.textContent += d.shipTo ? ' Ship to ' + d.shipTo + '.' : ' I’ll send the address to ship to.';
    done.textContent = ''; done.appendChild(h); done.appendChild(p1); done.appendChild(p2);
    done.hidden = false;
    root.querySelector('.order-actions').hidden = true;
    status.textContent = '';
    var later = document.querySelector('[data-after-send]'); if (later) later.hidden = false;
    try { done.focus(); } catch (e) {}
  }
  copyBtn.addEventListener('click', function () {
    if (copyBtn.hasAttribute('aria-disabled')) { blocked(null); return; }
    if (detailsMissing(null)) return;
    var text = orderText(totals());
    markSent();
    var later = document.querySelector('[data-after-send]'); if (later) later.hidden = false;
    var done = function () { status.textContent = 'Booking copied. Paste it into an email to ' + d.email + '.'; };
    // Some browsers — the ones inside other apps, mostly, which is where a scanned QR code
    // often lands — have no clipboard API and sometimes swallow a mailto as well. Telling
    // someone to email the order instead is no use when the order only exists inside this
    // page. Put it in a box they can press and hold.
    var byHand = function (why) {
      var box = root.querySelector('[data-order-text]');
      if (!box) {
        box = document.createElement('textarea');
        box.className = 'order-fallback';
        box.setAttribute('data-order-text', '');
        box.setAttribute('readonly', '');
        box.setAttribute('rows', '10');
        box.setAttribute('aria-label', 'Your booking, to copy by hand');
        status.parentNode.insertBefore(box, status.nextSibling);
      }
      box.value = text;
      box.hidden = false;
      status.textContent = why + ' Your booking is in the box — press and hold to copy it, then email it to ' + d.email + '.';
      try { box.focus(); box.setSelectionRange(0, box.value.length); } catch (e) {}
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { byHand('Copy didn’t work here.'); });
    } else { byHand('This browser has no copy button.'); }
  });
  if (textBtn) {
    textBtn.addEventListener('click', function (e) {
      if (textBtn.hasAttribute('aria-disabled')) { blocked(e); return; }
      if (detailsMissing(e)) return;
      markSent();
    var later = document.querySelector('[data-after-send]'); if (later) later.hidden = false;
      status.textContent = 'Your messages app should open with the booking filled in. If it doesn’t, use Copy booking.';
    });
  }
  // An order that went out is a different thing to come back to than one left half
  // finished: the risk is sending it twice. Remember the day it went, and say so.
  function markSent() {
    sentOn = new Date().toISOString().slice(0, 10);
    try { localStorage.setItem(STORE, JSON.stringify({ counts: counts, method: method, sent: sentOn })); } catch (e) {}
  }

  // Clearing can be undone, in case of a stray tap.
  var resumedNote = root.querySelector('.order-resumed');
  if (resumedNote && resumed) {
    if (sentOn) {
      var when = resumedNote.querySelector('[data-sent-day]');
      var d2 = new Date(sentOn + 'T12:00:00');
      // The page's language, not the browser's — the sentence it sits in is English.
      if (when && !isNaN(d2)) when.textContent = d2.toLocaleDateString(document.documentElement.lang || 'en-US', { month: 'long', day: 'numeric' });
      resumedNote.querySelector('[data-started]').hidden = true;
      resumedNote.querySelector('[data-sent]').hidden = false;
    }
    resumedNote.hidden = false;
    resumedNote.querySelectorAll('[data-act="clear-resumed"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        counts = {}; sentOn = ''; resumedNote.hidden = true; render();
        try { localStorage.removeItem(STORE); } catch (e) {}
      });
    });
  }

  root.querySelector('[data-act="clear"]').addEventListener('click', function () {
    var before = JSON.parse(JSON.stringify(counts));
    if (!Object.keys(before).some(function (k) { return before[k]; })) { status.textContent = 'Nothing to clear yet.'; return; }
    counts = {}; slot = null; render();
    status.textContent = 'Cleared. ';
    var undo = document.createElement('button');
    undo.type = 'button'; undo.className = 'link-btn'; undo.textContent = 'Undo';
    undo.addEventListener('click', function () { counts = before; render(); status.textContent = 'Restored.'; });
    status.appendChild(undo);
  });

  // Phones and tablets: a bar pinned to the bottom shows the running total while the summary is out of view.
  var bar = document.querySelector('.order-bar');
  var barText = bar && bar.querySelector('.ob-text');
  var side = root.querySelector('.order-side');
  var sideVisible = false;
  if (side && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) { sideVisible = entries[0].isIntersecting; updateBar(); }, { threshold: 0.15 });
    io.observe(side);
  }
  function updateBar() {
    if (!bar || !barText) return;
    var t = totals();
    var narrow = window.matchMedia('(max-width: 900px)').matches;
    bar.hidden = !(narrow && t.knives > 0 && !sideVisible);
    document.body.classList.toggle('has-order-bar', !bar.hidden);
    barText.textContent = t.knives + noun(t) + ', ' + money(t.total);
  }
  window.addEventListener('resize', updateBar);
  var baseRender = render;
  render = function () { baseRender(); updateBar(); };

  root.classList.add('is-live');
  render();
})();
