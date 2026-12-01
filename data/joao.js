// Lectio — Estudo do Evangelho + Cartas de João (NVI)
// Sequência: 20 dias do Evangelho + 7 dias das cartas = 27 dias
(function() {
  // Numera cada parte pela posição (1, 2, 3...) para casar com data/teologico/*,
  // cujos itens usam day = posição dentro do mesmo arquivo de origem.
  function numbered(arr) {
    return (arr || []).map(function (d, i) { return Object.assign({}, d, { day: i + 1 }); });
  }

  function build(mode) {
    const EV1 = window.LectioMode.resolveDays(numbered(window.JOAO_EVANGELHO_1), window.JOAO_EVANGELHO_1_CARTA, mode, window.JOAO_EVANGELHO_1_TEOLOGICO);
    const EV2 = window.LectioMode.resolveDays(numbered(window.JOAO_EVANGELHO_2), window.JOAO_EVANGELHO_2_CARTA, mode, window.JOAO_EVANGELHO_2_TEOLOGICO);
    const CARTAS = window.LectioMode.resolveDays(numbered(window.JOAO_CARTAS), window.JOAO_CARTAS_CARTA, mode, window.JOAO_CARTAS_TEOLOGICO);
    const sequence = [];
    let dayNum = 1;
    [...EV1, ...EV2, ...CARTAS].forEach(entry => sequence.push({ ...entry, day: dayNum++ }));
    return sequence;
  }
  window.buildJoao = build;
  window.JOAO = build('classico');
})();
