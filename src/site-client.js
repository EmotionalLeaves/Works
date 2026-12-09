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
