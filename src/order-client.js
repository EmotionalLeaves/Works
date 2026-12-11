// Order builder on the Book page: pick knives and a hand-over method, see the total, then email or copy it.
(function () {
  var root = document.getElementById('order');
  if (!root) return;
  var d = JSON.parse(root.getAttribute('data-order'));
  var counts = {};
  var resumed = false;
  var sentOn = '';
  var method = 'drop-off';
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
    r.addEventListener('change', function () { method = r.value; render(); });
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
    t.total = work + t.adjust.reduce(function (a, b) { return a + b[1]; }, 0);
    // Gentle nudges toward the discounts, only when close.
    var toBundle = d.bundle.knives - knives;
    if (knives > 0 && toBundle > 0 && toBundle <= 2) t.tips.push('Add ' + toBundle + ' more ' + (toBundle === 1 ? 'knife' : 'knives') + ' and the sharpening is ' + d.bundle.percent + '% off.');
    var toFree = d.pickup.freeFrom - knives;
    if (method === 'pickup' && knives > 0 && toFree > 0 && toFree <= 3) t.tips.push('Add ' + toFree + ' more ' + (toFree === 1 ? 'knife' : 'knives') + ' and pickup is free.');
    return t;
  }

  var sum = root.querySelector('.order-summary');
  var emailBtn = root.querySelector('[data-act="email"]');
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
    return 'Sharpening order: ' + t.knives + noun(t) + ', ' + shortMethod[method] + (who ? ' (' + who + ')' : '');
  }
  var field = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  function orderText(t) {
    var out = ['Hello, I’d like to book this order:', ''].concat(t.lines.map(function (l) { return '- ' + l; }));
    t.adjust.forEach(function (a) { out.push('- ' + a[0] + ': ' + (a[1] < 0 ? '-' : '') + money(Math.abs(a[1]))); });
    out.push('', 'Estimated total: ' + money(t.total) + ' plus sales tax', 'How: ' + methodName[method], '');
    out.push('Name: ' + field('od-name'), 'Phone or email: ' + field('od-reach'));
    // An empty field would arrive as a label and a dangling colon, so leave it out.
    var line = function (label, value) { if (value) out.push(label + ': ' + value); };
    if (method === 'pickup') line('Pickup address (and mailbox, mail room or in person)', field('od-address'));
    if (method === 'mail-in') line('Return address', field('od-address'));
    if (method !== 'mail-in') line((method === 'pickup' ? 'Weekend times' : 'Times') + ' that suit me', field('od-times'));
    if (field('od-notes')) out.push('', 'Notes: ' + field('od-notes'));
    return out.join('\n');
  }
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
      p.textContent = 'Pick your knives to see your total.';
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
      add('Estimated total', money(t.total), 'total');
      sum.appendChild(dl);
      var tax = document.createElement('p'); tax.className = 'order-tax'; tax.textContent = 'Plus sales tax. This is an estimate; I confirm the price after I see the knives.';
      sum.appendChild(tax);
      t.notes.forEach(function (n) { var p = document.createElement('p'); p.className = 'order-warn'; p.textContent = n; sum.appendChild(p); });
      t.tips.forEach(function (n) { var p = document.createElement('p'); p.className = 'order-tip'; p.textContent = n; sum.appendChild(p); });
      if (!field('od-name') || !field('od-reach')) {
        var p2 = document.createElement('p'); p2.className = 'order-tip';
        p2.textContent = 'Add your name and a phone or email under Your details so I can reply.';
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
    setUnavailable(emailBtn, !ready);
    setUnavailable(copyBtn, !ready);
    emailBtn.href = ready ? 'mailto:' + d.email + '?subject=' + encodeURIComponent(subject(t)) + '&body=' + encodeURIComponent(orderText(t)) : '#order';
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
    var need = [['od-name', 'your name'], ['od-reach', 'a phone number or email']];
    if (method === 'pickup') need.push(['od-address', 'the address to collect from']);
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
    status.textContent = 'Add ' + m.what + ' so I can reply.';
    m.el.focus();
    return true;
  }
  emailBtn.addEventListener('click', function (e) {
    if (emailBtn.hasAttribute('aria-disabled')) { blocked(e); return; }
    if (detailsMissing(e)) return;
    markSent();
    var later = document.querySelector('[data-after-send]'); if (later) later.hidden = false;
    status.textContent = 'Your email app should open with the order filled in. If it doesn’t, use Copy order and email ' + d.email + '.';
  });
  copyBtn.addEventListener('click', function () {
    if (copyBtn.hasAttribute('aria-disabled')) { blocked(null); return; }
    if (detailsMissing(null)) return;
    var text = orderText(totals());
    markSent();
    var later = document.querySelector('[data-after-send]'); if (later) later.hidden = false;
    var done = function () { status.textContent = 'Order copied. Paste it into an email to ' + d.email + ' or a text.'; };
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
        box.setAttribute('aria-label', 'Your order, to copy by hand');
        status.parentNode.insertBefore(box, status.nextSibling);
      }
      box.value = text;
      box.hidden = false;
      status.textContent = why + ' Your order is in the box — press and hold to copy it, then email it to ' + d.email + '.';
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
      status.textContent = 'Your messages app should open with the order filled in. If it doesn’t, use Copy order.';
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
    if (!Object.keys(before).some(function (k) { return before[k]; })) { status.textContent = 'The order is already empty.'; return; }
    counts = {}; render();
    status.textContent = 'Order cleared. ';
    var undo = document.createElement('button');
    undo.type = 'button'; undo.className = 'link-btn'; undo.textContent = 'Undo';
    undo.addEventListener('click', function () { counts = before; render(); status.textContent = 'Order restored.'; });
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
    barText.textContent = t.knives + noun(t) + ' \u00b7 ' + money(t.total);
  }
  window.addEventListener('resize', updateBar);
  var baseRender = render;
  render = function () { baseRender(); updateBar(); };

  root.classList.add('is-live');
  render();
})();
