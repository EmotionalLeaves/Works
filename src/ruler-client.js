// Blade-length price guide: moving the slider redraws the blade and highlights its price.
(function () {
  /*BLADE_PATH*/
  /*GEOMETRY*/
  document.querySelectorAll('.ruler').forEach(function (fig) {
    var bands = JSON.parse(fig.getAttribute('data-bands'));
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
        var tip = svg.querySelector('.r-tip'), xTip = X0 + len * PX;
        tip.setAttribute('x1', xTip); tip.setAttribute('x2', xTip);
      });
      groups.forEach(function (g) { g.classList.toggle('is-on', Number(g.getAttribute('data-i')) === i); });
      out.innerHTML = '<strong>' + fmt(len) + ' in blade: $' + bands[i].price + '</strong> <span>' + bands[i].examples + '</span>';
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
    fig.classList.add('is-live');
    update();
  });
})();
