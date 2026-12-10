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
    function update() {
      var len = parseFloat(input.value);
      var i = bands.findIndex(function (b) { return len <= b.to; });
      if (i < 0) i = bands.length - 1;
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
    input.addEventListener('input', update);
    // Touch or drag anywhere on the drawing to set the length directly.
    svgs.forEach(function (svg) {
      var dragging = false;
      var setFrom = function (e) {
        var box = svg.getBoundingClientRect();
        var vbW = svg.viewBox.baseVal.width;
        var X0 = Number(svg.getAttribute('data-x0')), PX = Number(svg.getAttribute('data-px'));
        var units = (e.clientX - box.left) / box.width * vbW;
        var len = Math.round(((units - X0) / PX) * 2) / 2;
        len = Math.max(Number(input.min), Math.min(Number(input.max), len));
        if (String(len) !== input.value) { input.value = len; update(); }
      };
      svg.style.touchAction = 'pan-y';
      svg.style.cursor = 'ew-resize';
      svg.addEventListener('pointerdown', function (e) { dragging = true; svg.setPointerCapture(e.pointerId); setFrom(e); });
      svg.addEventListener('pointermove', function (e) { if (dragging) setFrom(e); });
      svg.addEventListener('pointerup', function () { dragging = false; });
      svg.addEventListener('pointercancel', function () { dragging = false; });
    });
    fig.classList.add('is-live');
    update();
  });
})();
