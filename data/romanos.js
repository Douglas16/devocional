// Configuração dos dados de Romanos: une os dois blocos e numera a jornada.
(function () {
  // Numera cada parte pela posição (1, 2, 3...) para casar com data/teologico/*,
  // cujos itens usam day = posição dentro do mesmo arquivo de origem.
  function numbered(arr) {
    return (arr || []).map(function (d, i) { return Object.assign({}, d, { day: i + 1 }); });
  }

  function build(mode) {
    const first = window.LectioMode.resolveDays(numbered(window.ROMANOS_1), window.ROMANOS_1_CARTA, mode, window.ROMANOS_1_TEOLOGICO);
    const second = window.LectioMode.resolveDays(numbered(window.ROMANOS_2), window.ROMANOS_2_CARTA, mode, window.ROMANOS_2_TEOLOGICO);
    return [...first, ...second].map((entry, index) => ({ ...entry, day: index + 1 }));
  }
  window.buildRomanos = build;
  window.ROMANOS = build('classico');
})();
