(function () {
  var figure = document.querySelector('.diagram');
  var caption = document.getElementById('leak-caption');
  var gateLabel = document.querySelector('.gate-label');
  var tabs = document.querySelectorAll('.toggle button');
  var copy = {
    before: {
      caption: "The API looks the invoice up by id only. Company A receives company B's row.",
      gate: 'tenant check: none'
    },
    after: {
      caption: "The lookup now also requires the caller's tenant. A request for another company's invoice returns nothing.",
      gate: 'tenant check: tenant = A'
    }
  };
  if (!figure) return;
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var state = tab.getAttribute('data-state');
      figure.setAttribute('data-state', state);
      caption.textContent = copy[state].caption;
      gateLabel.textContent = copy[state].gate;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
    });
  });
})();
