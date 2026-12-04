/*
 * Configuração única do "tipo de devocional" (modo de conteúdo).
 * Toda página que tem uma versão alternativa em data/carta/*.js usa
 * window.LectioMode — não duplicar a lista de modos nem a leitura/escrita
 * do localStorage em nenhum outro lugar.
 */
(function () {
  var KEY = 'lectio-devotional-mode-v1';

  var MODES = [
    { id: 'classico', label: 'Clássico', desc: 'Contexto histórico, palavra original e perguntas de estudo' },
    { id: 'carta', label: 'Carta ao Coração', desc: 'Tom pastoral e intimista, em forma de carta — mesma base bíblica' },
    { id: 'teologico', label: 'Teológico', desc: 'As doutrinas de cada passagem — Deus, Cristo, Espírito Santo, salvação, últimas coisas', optional: true }
  ];

  // Temas doutrinários do modo Teológico (campo topic de cada item em data/teologico/*).
  var DOCTRINES = {
    deus: { label: 'Deus', area: 'Teologia Própria' },
    cristo: { label: 'Jesus Cristo', area: 'Cristologia' },
    espirito: { label: 'Espírito Santo', area: 'Pneumatologia' },
    escrituras: { label: 'Escrituras', area: 'Bibliologia' },
    anjos: { label: 'Anjos e demônios', area: 'Angelologia' },
    homem: { label: 'Ser humano', area: 'Antropologia' },
    pecado: { label: 'Pecado', area: 'Hamartiologia' },
    salvacao: { label: 'Salvação', area: 'Soteriologia' },
    condenacao: { label: 'Juízo e condenação', area: 'Doutrina do juízo' },
    igreja: { label: 'Igreja', area: 'Eclesiologia' },
    escatologia: { label: 'Últimas coisas', area: 'Escatologia' },
    apologetica: { label: 'Apologética', area: 'Defesa da fé' }
  };

  function get() {
    var link = window.LectioDeepLink;
    if (link && link.mode) return link.mode;
    try { return localStorage.getItem(KEY) || 'classico'; } catch (e) { return 'classico'; }
  }

  function set(mode) {
    if (window.LectioDeepLink) window.LectioDeepLink.mode = null;
    try { localStorage.setItem(KEY, mode); } catch (e) {}
    document.dispatchEvent(new CustomEvent('lectio-mode', { detail: mode }));
  }

  // Combina um array clássico com seu par em data/carta/*, dia a dia
  // (por posição, já que o campo day pode ainda não ter sido atribuído).
  // Quando não existe versão alternativa para um dia específico, mantém o clássico.
  // teoArr (data/teologico/*) traz só os campos que mudam, mais doctrines; casa pelo
  // campo day e herda do clássico o resto (leitura, palavra original...).
  function resolveDays(classicArr, cartaArr, mode, teoArr) {
    if (mode === 'teologico') {
      if (!teoArr || !teoArr.length) return classicArr;
      return classicArr.map(function (d) {
        var alt = teoArr.find(function (t) { return t.day === d.day; });
        return alt ? Object.assign({}, d, alt, { day: d.day }) : d;
      });
    }
    if (mode !== 'carta' || !cartaArr || !cartaArr.length) return classicArr;
    return classicArr.map(function (d, i) {
      var alt = cartaArr[i];
      return alt ? Object.assign({}, alt, { day: d.day }) : d;
    });
  }

  window.LectioMode = { KEY: KEY, MODES: MODES, DOCTRINES: DOCTRINES, get: get, set: set, resolveDays: resolveDays };
})();
