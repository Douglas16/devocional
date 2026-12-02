(function () {
  // Numera cada parte pela posição (1, 2, 3...) para casar com data/teologico/*,
  // cujos itens usam day = posição dentro do mesmo arquivo de origem.
  function numbered(arr) {
    return (arr || []).map(function (d, i) { return Object.assign({}, d, { day: i + 1 }); });
  }

  function build(mode) {
    const first = window.LectioMode.resolveDays(numbered(window.TIMOTEO_1), window.TIMOTEO_1_CARTA, mode, window.TIMOTEO_1_TEOLOGICO);
    const second = window.LectioMode.resolveDays(numbered(window.TIMOTEO_2), window.TIMOTEO_2_CARTA, mode, window.TIMOTEO_2_TEOLOGICO);
    return [...first, ...second].map((entry, index) => ({ ...entry, day: index + 1 }));
  }
  window.buildTimoteo = build;
  window.TIMOTEO = build('classico');
})();
