// Une os blocos de 1 Coríntios e atribui a numeração da jornada.
(function () {
  // Numera cada parte pela posição (1, 2, 3...) para casar com data/teologico/*,
  // cujos itens usam day = posição dentro do mesmo arquivo de origem.
  function numbered(arr) {
    return (arr || []).map(function (d, i) { return Object.assign({}, d, { day: i + 1 }); });
  }

  function build(mode) {
    const first = window.LectioMode.resolveDays(numbered(window.CORINTIOS_1), window.CORINTIOS_1_CARTA, mode, window.CORINTIOS_1_TEOLOGICO);
    const second = window.LectioMode.resolveDays(numbered(window.CORINTIOS_2), window.CORINTIOS_2_CARTA, mode, window.CORINTIOS_2_TEOLOGICO);
    return [...first, ...second].map((entry, index) => ({ ...entry, day: index + 1 }));
  }
  window.buildCorintios1 = build;
  window.CORINTIOS = build('classico');
})();
