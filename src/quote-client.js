// The kitchen estimator on the For kitchens page: count your knives, see what one round
// costs at the published rates, and carry that count into the quote form.
(function () {
  var root = document.getElementById('est');
  if (!root) return;
  var d = JSON.parse(root.getAttribute('data-est'));
  var out = root.querySelector('.est-out');
  var often = document.getElementById('q-often');
  var knivesField = document.getElementById('q-knives');

  var money = function (n) {
    var r = Math.round(n * 100) / 100;
    var t = r.toFixed(r % 1 ? 2 : 0);
    var dot = t.indexOf('.');
    var whole = dot < 0 ? t : t.slice(0, dot);
    return '$' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dot < 0 ? '' : t.slice(dot));
  };

  // "Every two weeks" is 26 rounds a year, not 24: a month is not four weeks. Using
  // 52/12 keeps a weekly and a fortnightly kitchen from both looking cheaper than they are.
  var PER_MONTH = { 'Every week': 52 / 12, 'Every two weeks': 26 / 12, 'Every month': 1 };

  function render() {
    var knives = 0, gross = 0;
    d.rows.forEach(function (r) {
      var el = root.querySelector('input[data-id="' + r.id + '"]');
      var n = Math.max(0, Math.min(999, parseInt(el.value, 10) || 0));
      // A box reading -5 beside a figure worked out from 0 is the page disagreeing with
      // itself. Put the number it actually used back in the box.
      if (el.value !== '' && String(n) !== el.value) el.value = String(n);
      knives += n; gross += n * r.price;
    });
    var form = knivesField && knivesField.form;
    if (!knives) {
      out.textContent = 'Add a few knives to see a figure.';
      if (form) form.removeAttribute('data-extra');
      return;
    }
    var off = knives >= d.bundle.knives ? gross * d.bundle.percent / 100 : 0;
    var pickup = knives >= d.pickupFreeFrom ? 0 : d.pickupFee;
    var round = gross - off + pickup;
    var work = [knives + (knives === 1 ? ' knife' : ' knives')];
    if (off) work.push(money(off) + ' off at ' + d.bundle.knives + '+');
    work.push(pickup ? money(pickup) + ' pickup' : 'pickup free at ' + d.pickupFreeFrom + '+');
    var per = often && PER_MONTH[often.value];
    if (per) work.push('about ' + money(Math.round(round * per)) + ' a month');
    out.textContent = '';
    var fig = document.createElement('strong'); fig.className = 'est-figure';
    fig.textContent = money(round) + ' a round';
    var sub = document.createElement('span'); sub.className = 'est-work';
    sub.textContent = work.join(' \u00b7 ');
    out.appendChild(fig); out.appendChild(sub);
    if (knivesField && !knivesField.dataset.touched) knivesField.value = String(knives);
    // The count and the figure go into the quote email. Without them the chef builds an
    // estimate, sends the form, and the email says only "about 12 knives".
    if (form) {
      var counted = [];
      d.rows.forEach(function (r) {
        var n = parseInt(root.querySelector('input[data-id="' + r.id + '"]').value, 10) || 0;
        if (n) counted.push(n + ' \u00d7 ' + r.label);
      });
      form.setAttribute('data-extra', 'Counted on the site:\n- ' + counted.join('\n- ') + '\nSite estimate: ' + money(round) + ' a round (' + work.slice(1).join(', ') + ')');
    }
  }

  root.querySelectorAll('input[data-id]').forEach(function (el) {
    el.addEventListener('input', render);
  });
  if (often) often.addEventListener('change', render);
  if (knivesField) knivesField.addEventListener('input', function () { knivesField.dataset.touched = '1'; });
  render();
})();
