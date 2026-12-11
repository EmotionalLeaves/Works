// Blade-length price guide: moving the slider redraws the blade and highlights its price.
(function () {
  /*BLADE_PATH*/
  /*GEOMETRY*/
  document.querySelectorAll('.ruler').forEach(function (fig) {
    var bands;
    try { bands = JSON.parse(fig.getAttribute('data-bands') || '[]'); } catch (err) { return; }
    if (!bands || !bands.length) return;
    var input = fig.querySelector('input');
    var out = fig.querySelector('output');
    var svgs = fig.querySelectorAll('.r-svg');
    var groups = fig.querySelectorAll('.r-band');
    function fmt(n) { return (n % 1 ? Math.floor(n) + '½' : String(n)); }
    // The slider moves in half inches and the knife changes kind along the way (a paring
    // knife is not a short chef's knife), so the drawing glides between settings instead of
    // jumping: `shown` is the length currently drawn, eased towards the slider's value.
    var shown = null, frame = 0;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function glide(target) {
      if (frame) cancelAnimationFrame(frame);
      if (shown === null || still || !window.requestAnimationFrame) { shown = target; draw(shown); return; }
      var from = shown, t0 = null, ms = Math.min(320, 140 + Math.abs(target - from) * 40);
      var step = function (now) {
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
        shown = from + (target - from) * e;
        draw(shown);
        frame = p < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    }
    function draw(len) {
      svgs.forEach(function (svg) {
        var X0 = Number(svg.getAttribute('data-x0')), PX = Number(svg.getAttribute('data-px'));
        svg.querySelector('.r-blade').setAttribute('d', bladePath(len, X0, PX));
        svg.querySelector('.r-bevel').setAttribute('d', bevelPath(len, X0, PX));
        var ep = edgePath(len, X0, PX);
        svg.querySelector('.r-edge').setAttribute('d', ep);
        svg.querySelector('.r-edgeglow').setAttribute('d', ep);
        // the handle runs level with the spine, so it moves as the blade gets deeper
        var hx = Number(svg.getAttribute('data-hx'));
        var hs = handleShapes(hx, X0, len, PX);
        svg.querySelector('.r-handle').setAttribute('d', hs.handle);
        var rivets = svg.querySelectorAll('.r-rivet'), pins = svg.querySelectorAll('.r-pin');
        for (var ri = 0; ri < rivets.length && ri < hs.rivets.length; ri++) {
          rivets[ri].setAttribute('cx', hs.rivets[ri].cx);
          rivets[ri].setAttribute('cy', hs.rivets[ri].cy);
          rivets[ri].setAttribute('r', hs.r);
          pins[ri].setAttribute('cx', hs.rivets[ri].cx);
          pins[ri].setAttribute('cy', hs.rivets[ri].cy);
          pins[ri].setAttribute('r', Math.round(hs.r * 3) / 10);
        }
        var tip = svg.querySelector('.r-tip'), xTip = X0 + len * PX;
        tip.setAttribute('x1', xTip); tip.setAttribute('x2', xTip); tip.setAttribute('y1', tipY(len, PX));
      });
    }
    // Two ways the drawing moves. While a finger or a mouse is dragging, it follows the
    // pointer exactly, at whatever length that is: nothing to wait for and nothing to catch
    // up, which is the only thing that feels smooth under a thumb. When the value changes
    // any other way (a key, a tap, a screen reader), it glides to the new setting. The
    // price and the readout always speak in half inches, the way the price list does.
    var half = function (v) { return Math.round(v * 2) / 2; };
    function follow(raw) {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      shown = raw; draw(raw); readout(half(raw));
    }
    function update() { var len = half(parseFloat(input.value)); readout(len); glide(len); }
    var lastRead = null;
    function readout(len) {
      if (len === lastRead) return;   // a drag passes through the same half inch many times
      lastRead = len;
      var i = bands.findIndex(function (b) { return len <= b.to; });
      if (i < 0) i = bands.length - 1;
      groups.forEach(function (g) { g.classList.toggle('is-on', Number(g.getAttribute('data-i')) === i); });
      var strong = document.createElement('strong');
      strong.textContent = fmt(len) + ' in blade: $' + bands[i].price;
      var span = document.createElement('span');
      span.textContent = bands[i].examples;
      out.textContent = '';
      out.appendChild(strong); out.appendChild(document.createTextNode(' ')); out.appendChild(span);
      // Without this a screen reader reads the slider as a bare number — "9.5" — and the
      // price, which is the whole point of moving it, is only in the caption beneath.
      input.setAttribute('aria-valuetext', fmt(len) + ' inch blade, $' + bands[i].price + ': ' + bands[i].examples);
      current = i;
    }
    // "Add to my order" puts a knife of this length into the order kept by the Book page.
    var current = 0;
    var add = fig.querySelector('.r-add');
    if (add) add.addEventListener('click', function (e) {
      try {
        var key = 'sotera-order-v1';
        var o = JSON.parse(localStorage.getItem(key) || 'null') || { counts: {}, method: 'drop-off' };
        o.counts = o.counts || {};
        var id = 'blade-' + current;
        o.counts[id] = (o.counts[id] || 0) + 1;
        localStorage.setItem(key, JSON.stringify(o));
      } catch (err) { /* storage unavailable: the Book page still opens */ }
    });
    // The slider itself counts in half inches for a keyboard or a screen reader. Under a
    // pointer it counts in twentieths, so the thumb and the knife move with the finger and
    // not in nine-pixel hops; letting go settles it on the nearest half inch.
    var fine = false, firstMove = false, coarse = input.step || '0.5';
    input.addEventListener('pointerdown', function () { fine = true; firstMove = true; input.step = '0.05'; });
    var release = function () {
      if (!fine) return;
      fine = false;
      var v = half(parseFloat(input.value));
      input.step = coarse; input.value = v;
      update();
    };
    ['pointerup', 'pointercancel', 'change', 'blur'].forEach(function (ev) { input.addEventListener(ev, release); });
    input.addEventListener('input', function () {
      if (!fine) { update(); return; }
      var raw = parseFloat(input.value);
      // a tap on the track is a jump, so glide to it; after that, follow
      if (firstMove) { firstMove = false; readout(half(raw)); glide(raw); } else follow(raw);
    });
    // Touch or drag anywhere on the drawing to set the length directly.
    svgs.forEach(function (svg) {
      var dragging = false;
      var setFrom = function (e) {
        var box = svg.getBoundingClientRect();
        var vbW = svg.viewBox.baseVal.width;
        var X0 = Number(svg.getAttribute('data-x0')), PX = Number(svg.getAttribute('data-px'));
        var units = (e.clientX - box.left) / box.width * vbW;
        var raw = Math.max(Number(input.min), Math.min(Number(input.max), (units - X0) / PX));
        input.value = half(raw);
        if (first) { first = false; readout(half(raw)); glide(raw); } else follow(raw);
      };
      var first = false;
      svg.style.touchAction = 'pan-y';
      svg.style.cursor = 'ew-resize';
      svg.addEventListener('pointerdown', function (e) { dragging = true; first = true; svg.setPointerCapture(e.pointerId); setFrom(e); });
      svg.addEventListener('pointermove', function (e) { if (dragging) setFrom(e); });
      var drop = function () { if (dragging) { dragging = false; update(); } };
      svg.addEventListener('pointerup', drop);
      svg.addEventListener('pointercancel', drop);
    });
    fig.classList.add('is-live');
    update();
  });
})();
