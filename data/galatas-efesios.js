(function () {
  // Numera cada parte pela posição (1, 2, 3...) para casar com data/teologico/*,
  // cujos itens usam day = posição dentro do mesmo arquivo de origem.
  function numbered(arr) {
    return (arr || []).map(function (d, i) { return Object.assign({}, d, { day: i + 1 }); });
  }

  function build(mode) {
    const first = window.LectioMode.resolveDays(numbered(window.GALATAS_EFESIOS_1), window.GALATAS_EFESIOS_1_CARTA, mode, window.GALATAS_EFESIOS_1_TEOLOGICO);
    const second = window.LectioMode.resolveDays(numbered(window.GALATAS_EFESIOS_2), window.GALATAS_EFESIOS_2_CARTA, mode, window.GALATAS_EFESIOS_2_TEOLOGICO);
    return [...first, ...second].map((entry, index) => ({ ...entry, day: index + 1 }));
  }
  window.buildGalatasEfesios = build;
  window.GALATAS_EFESIOS = build('classico');
})();
