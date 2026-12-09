// Tela inicial do modo Bíblia Kids (kids.html): letra, jornadas e orações.
// Todo acesso a "lectio-*" aqui já é redirecionado para os dados da criança (kids-guard.js).
(function () {
  var Kids = window.LectioKids;
  var profile = Kids.profile();
  if (!profile || !profile.active) return;

  // [página, título, chave de progresso, dias, emoji]
  var JOURNEYS = [
    ['genesis.html', 'Gênesis', 'lectio-genesis-v1', 50, '🌍'],
    ['sinoticos.html', 'Jesus em Mateus, Marcos e Lucas', 'lectio-sinoticos-v1', 70, '✝️'],
    ['joao.html', 'João + 1, 2, 3 João', 'lectio-joao-v1', 27, '❤️'],
    ['daniel.html', 'Daniel', 'lectio-daniel-v1', 12, '🦁'],
    ['salmos.html', 'Salmos', 'lectio-salmos-v1', window.SALMOS_LAYOUT.total, '🎵'],
    ['index.html', 'Provérbios + Tiago', 'lectio-v2', 41, '🦉'],
    ['1-samuel.html', '1 Samuel', 'lectio-1-samuel-v1', 31, '🪨'],
    ['atos.html', 'Atos dos Apóstolos', 'lectio-atos-v1', 28, '🔥'],
    ['exodo-deuteronomio.html', 'Êxodo + Deuteronômio', 'lectio-exodo-deuteronomio-v1', 74, '🌊'],
    ['josue.html', 'Josué', 'lectio-josue-v1', 24, '🎺'],
    ['juizes.html', 'Juízes', 'lectio-juizes-v1', 21, '🛡️'],
    ['rute-ester-canticos.html', 'Rute + Ester + Cânticos', 'lectio-rute-ester-canticos-v1', 22, '👑'],
    ['2-samuel.html', '2 Samuel', 'lectio-2-samuel-v1', 24, '🏰'],
    ['1-reis.html', '1 Reis + Crônicas', 'lectio-1-reis-v1', 64, '🏛️'],
    ['2-reis.html', '2 Reis + 2 Crônicas', 'lectio-2-reis-v1', 41, '🐎'],
    ['esdras-neemias.html', 'Esdras + Neemias', 'lectio-esdras-neemias-v1', 23, '🧱'],
    ['jo.html', 'Jó', 'lectio-jo-v1', 42, '🌪️'],
    ['eclesiastes.html', 'Eclesiastes', 'lectio-eclesiastes-v1', 12, '⏳'],
    ['isaias.html', 'Isaías', 'lectio-isaias-v1', 66, '🕯️'],
    ['jeremias-lamentacoes.html', 'Jeremias + Lamentações', 'lectio-jeremias-lamentacoes-v1', 57, '🏺'],
    ['ezequiel.html', 'Ezequiel', 'lectio-ezequiel-v1', 48, '🎡'],
    ['oseias.html', 'Oseias', 'lectio-oseias-v1', 14, '🤝'],
    ['joel-amos.html', 'Joel + Amós', 'lectio-joel-amos-v1', 12, '🌾'],
    ['profetas-menores-2.html', 'De Obadias a Ageu', 'lectio-profetas-menores-2-v1', 23, '🐳'],
    ['zacarias-malaquias.html', 'Zacarias + Malaquias', 'lectio-zacarias-malaquias-v1', 18, '🌟'],
    ['levitico.html', 'Levítico', 'lectio-levitico-v1', 27, '⛺'],
    ['numeros.html', 'Números', 'lectio-numeros-v1', 36, '🏜️'],
    ['romanos.html', 'Romanos', 'lectio-romanos-v1', 18, '📜'],
    ['1-corintios.html', '1 Coríntios', 'lectio-1-corintios-v1', 14, '🧩'],
    ['2-corintios.html', '2 Coríntios', 'lectio-2-corintios-v1', 13, '💌'],
    ['galatas-efesios.html', 'Gálatas + Efésios', 'lectio-galatas-efesios-v1', 12, '🍇'],
    ['filipenses-colossenses.html', 'Filipenses + Colossenses', 'lectio-filipenses-colossenses-v1', 8, '😄'],
    ['tessalonicenses.html', '1 e 2 Tessalonicenses', 'lectio-tessalonicenses-v1', 13, '🌤️'],
    ['timoteo.html', '1 e 2 Timóteo', 'lectio-timoteo-v1', 11, '🎒'],
    ['tito-filemom-judas.html', 'Tito + Filemom + Judas', 'lectio-tito-filemom-judas-v1', 6, '✉️'],
    ['hebreus.html', 'Hebreus', 'lectio-hebreus-v1', 13, '⚓'],
    ['pedro.html', '1 e 2 Pedro', 'lectio-pedro-v1', 14, '🎣'],
    ['apocalipse.html', 'Apocalipse', 'lectio-apocalipse-v1', 14, '🌈']
  ];
  // No visual Kids, as jornadas com texto infantil substituem as originais.
  var AVENTURAS = {
    'joao.html': ['aventura.html?livro=joao', 'João: Jesus, meu amigo', 'lectio-joao-kids-v1', 27, '❤️', true],
    'genesis.html': ['aventura.html?livro=genesis', 'Gênesis: No começo de tudo', 'lectio-genesis-kids-v1', 30, '🌍', true],
    'daniel.html': ['aventura.html?livro=daniel', 'Daniel: Coragem com Deus', 'lectio-daniel-kids-v1', 12, '🦁', true],
    'salmos.html': ['aventura.html?livro=salmos', 'Salmos: Cantando com Deus', 'lectio-salmos-kids-v1', 30, '🎵', true],
    'sinoticos.html': ['aventura.html?livro=sinoticos', 'Jesus: A vida do meu Salvador', 'lectio-sinoticos-kids-v1', 40, '✝️', true],
    'atos.html': ['aventura.html?livro=atos', 'Atos: A igreja cheia do Espírito', 'lectio-atos-kids-v1', 26, '🔥', true],
    'exodo-deuteronomio.html': ['aventura.html?livro=exodo-deuteronomio', 'Moisés: Deus liberta o seu povo', 'lectio-exodo-deuteronomio-kids-v1', 29, '🌊', true],
    'josue.html': ['aventura.html?livro=josue', 'Josué: Forte e corajoso', 'lectio-josue-kids-v1', 12, '🎺', true],
    'juizes.html': ['aventura.html?livro=juizes', 'Juízes: Heróis que Deus levantou', 'lectio-juizes-kids-v1', 12, '🛡️', true],
    '1-samuel.html': ['aventura.html?livro=1-samuel', '1 Samuel: Deus vê o coração', 'lectio-1-samuel-kids-v1', 17, '🪨', true],
    '2-samuel.html': ['aventura.html?livro=2-samuel', '2 Samuel: O rei Davi', 'lectio-2-samuel-kids-v1', 12, '🏰', true],
    'rute-ester-canticos.html': ['aventura.html?livro=rute-ester-canticos', 'Rute, Ester e a canção do amor', 'lectio-rute-ester-canticos-kids-v1', 12, '👑', true],
    '1-reis.html': ['aventura.html?livro=1-reis', 'Salomão e Elias: Reis e profetas', 'lectio-1-reis-kids-v1', 14, '🏛️', true],
    '2-reis.html': ['aventura.html?livro=2-reis', 'Eliseu e os reis: Deus nunca desiste', 'lectio-2-reis-kids-v1', 14, '🐎', true],
    'profetas-menores-2.html': ['aventura.html?livro=profetas-menores-2', 'Jonas e os profetas: Deus perdoa', 'lectio-profetas-menores-2-kids-v1', 12, '🐳', true],
    'levitico.html': ['aventura.html?livro=levitico', 'Levítico: Um Deus santo e perto', 'lectio-levitico-kids-v1', 8, '⛺', true],
    'numeros.html': ['aventura.html?livro=numeros', 'Números: A viagem pelo deserto', 'lectio-numeros-kids-v1', 12, '🏜️', true],
    'jo.html': ['aventura.html?livro=jo', 'Jó: Confiar quando dói', 'lectio-jo-kids-v1', 10, '🌪️', true],
    'galatas-efesios.html': ['aventura.html?livro=galatas-efesios', 'Gálatas e Efésios: Livres e amados', 'lectio-galatas-efesios-kids-v1', 11, '🍇', true],
    'filipenses-colossenses.html': ['aventura.html?livro=filipenses-colossenses', 'Filipenses e Colossenses: Alegria em Jesus', 'lectio-filipenses-colossenses-kids-v1', 8, '😄', true],
    'index.html': ['aventura.html?livro=index', "Provérbios e Tiago: Sabedoria para cada dia", 'lectio-index-kids-v1', 13, '🦉', true],
    'eclesiastes.html': ['aventura.html?livro=eclesiastes', "Eclesiastes: O que vale a pena?", 'lectio-eclesiastes-kids-v1', 6, '⏳', true],
    'esdras-neemias.html': ['aventura.html?livro=esdras-neemias', "Esdras e Neemias: Reconstruindo com Deus", 'lectio-esdras-neemias-kids-v1', 10, '🧱', true],
    'romanos.html': ['aventura.html?livro=romanos', "Romanos: A boa notícia de Jesus", 'lectio-romanos-kids-v1', 10, '📜', true],
    'isaias.html': ['aventura.html?livro=isaias', "Isaías: O Salvador prometido", 'lectio-isaias-kids-v1', 12, '🕯️', true],
    'jeremias-lamentacoes.html': ['aventura.html?livro=jeremias-lamentacoes', "Jeremias: O profeta que chorava", 'lectio-jeremias-lamentacoes-kids-v1', 9, '🏺', true],
    'ezequiel.html': ['aventura.html?livro=ezequiel', "Ezequiel: Coração novo e ossos que vivem", 'lectio-ezequiel-kids-v1', 8, '🎡', true],
    'oseias.html': ['aventura.html?livro=oseias', "Oseias: O amor que não desiste", 'lectio-oseias-kids-v1', 5, '🤝', true],
    'joel-amos.html': ['aventura.html?livro=joel-amos', "Joel e Amós: Voltem para Deus", 'lectio-joel-amos-kids-v1', 6, '🌾', true],
    'zacarias-malaquias.html': ['aventura.html?livro=zacarias-malaquias', "Zacarias e Malaquias: O Rei está chegando", 'lectio-zacarias-malaquias-kids-v1', 7, '🌟', true],
    '1-corintios.html': ['aventura.html?livro=1-corintios', "1 Coríntios: O caminho do amor", 'lectio-1-corintios-kids-v1', 7, '🧩', true],
    '2-corintios.html': ['aventura.html?livro=2-corintios', "2 Coríntios: Força na fraqueza", 'lectio-2-corintios-kids-v1', 6, '💌', true],
    'tessalonicenses.html': ['aventura.html?livro=tessalonicenses', "Tessalonicenses: Jesus vai voltar", 'lectio-tessalonicenses-kids-v1', 5, '🌤️', true],
    'timoteo.html': ['aventura.html?livro=timoteo', "Timóteo: Exemplo desde jovem", 'lectio-timoteo-kids-v1', 6, '🎒', true],
    'tito-filemom-judas.html': ['aventura.html?livro=tito-filemom-judas', "Tito, Filemom e Judas: Cartas curtinhas", 'lectio-tito-filemom-judas-kids-v1', 4, '✉️', true],
    'hebreus.html': ['aventura.html?livro=hebreus', "Hebreus: Jesus é melhor", 'lectio-hebreus-kids-v1', 8, '⚓', true],
    'pedro.html': ['aventura.html?livro=pedro', "Pedro: Esperança viva", 'lectio-pedro-kids-v1', 6, '🎣', true],
    'apocalipse.html': ['aventura.html?livro=apocalipse', "Apocalipse: Jesus vence!", 'lectio-apocalipse-kids-v1', 8, '🌈', true]
  };
  if (Kids.style() === 'kids') JOURNEYS = JOURNEYS.map(function (j) { return AVENTURAS[j[0]] || j; });
  var FEATURED = {
    kids: ['aventura.html?livro=sinoticos', 'aventura.html?livro=genesis', 'aventura.html?livro=daniel', 'aventura.html?livro=salmos'],
    teen: ['joao.html', 'index.html', '1-samuel.html', 'atos.html']
  };

  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var readJson = function (key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  };
  var escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  all('.kids-name').forEach(function (el) { el.textContent = profile.name; });

  // ---------- jornadas ----------
  var readCount = function (j) { return Object.keys(readJson(j[2], {}).read || {}).length; };

  var card = function (j) {
    var index = JOURNEYS.indexOf(j);
    var percent = Math.min(100, Math.round(readCount(j) / j[3] * 100));
    return '<a class="kids-card tone-' + (index % 6) + '" href="' + j[0] + '">' +
      window.kidsBookImages(j[0].indexOf('livro=') >= 0 ? j[0].split('livro=')[1] + '.html' : j[0], 'kids-card-art') +
      '<span class="kids-card-title">' + j[1] + '</span>' +
      (j[5] ? '<span class="kids-card-new">✨ feita para você</span>' : '') +
      '<span class="kids-card-meta">' + j[3] + ' dias · ' + (percent === 100 ? '🏆 completa' : percent + '%') + '</span>' +
      '<span class="kids-bar"><span style="width:' + percent + '%"></span></span></a>';
  };

  // Jornadas do Novo Testamento (pela página do livro); as demais ficam no Antigo.
  // Provérbios + Tiago (index.html) fica no Antigo, pelo primeiro livro.
  var NEW_TESTAMENT = ['sinoticos.html', 'joao.html', 'atos.html', 'romanos.html', '1-corintios.html',
    '2-corintios.html', 'galatas-efesios.html', 'filipenses-colossenses.html', 'tessalonicenses.html',
    'timoteo.html', 'tito-filemom-judas.html', 'hebreus.html', 'pedro.html', 'apocalipse.html'];
  var bookPage = function (j) {
    return j[0].indexOf('livro=') >= 0 ? j[0].split('livro=')[1] + '.html' : j[0];
  };
  var isNew = function (j) { return NEW_TESTAMENT.indexOf(bookPage(j)) >= 0; };
  // Ordem alfabética pelo título; "1 Samuel" e "1 e 2 Pedro" entram pela letra do nome,
  // e 1 vem antes de 2 quando o nome é o mesmo.
  var titleParts = function (j) {
    var m = j[1].match(/^(\d+)?(?:\s*e\s*\d+)?\s*(.*)$/);
    return { num: Number(m[1] || 0), name: m[2].split(/[\s:,+]/)[0], rest: m[2] };
  };
  var byTitle = function (a, b) {
    var pa = titleParts(a), pb = titleParts(b);
    var opts = { sensitivity: 'base' };
    return pa.name.localeCompare(pb.name, 'pt', opts) || pa.num - pb.num || pa.rest.localeCompare(pb.rest, 'pt', opts);
  };

  var renderJourneys = function (style) {
    $('featuredGrid').innerHTML = FEATURED[style].map(function (href) {
      return card(JOURNEYS.filter(function (j) { return j[0] === href; })[0]);
    }).join('');
    $('otGrid').innerHTML = JOURNEYS.filter(function (j) { return !isNew(j); }).sort(byTitle).map(card).join('');
    $('ntGrid').innerHTML = JOURNEYS.filter(isNew).sort(byTitle).map(card).join('');
  };

  var renderStats = function () {
    var days = 0, started = 0;
    JOURNEYS.forEach(function (j) {
      var n = readCount(j);
      days += n;
      if (n) started++;
    });
    $('statDays').textContent = days;
    $('statStarted').textContent = started;
    $('statAnswered').textContent = prayers.filter(function (p) { return p.answered; }).length;
  };

  // ---------- orações ----------
  var PRAY_KEY = 'lectio-oracoes-v1';
  var prayers = readJson(PRAY_KEY, []);

  var renderPrayers = function () {
    var sorted = prayers.slice().sort(function (a, b) {
      return (a.answered ? 1 : 0) - (b.answered ? 1 : 0) || new Date(b.createdAt) - new Date(a.createdAt);
    });
    $('prayList').innerHTML = sorted.length ? sorted.map(function (p, i) {
      return '<article class="kids-prayer tone-' + (i % 6) + (p.answered ? ' is-answered' : '') + '">' +
        '<p>' + escapeHtml(p.text) + '</p>' +
        '<small>' + new Date(p.createdAt).toLocaleDateString('pt-BR') + (p.answered ? ' · Deus respondeu! 🎉' : '') + '</small>' +
        '<div><button type="button" data-act="check" data-id="' + p.id + '">' + (p.answered ? '↩️ Reabrir' : '✅ Respondida') + '</button>' +
        '<button type="button" data-act="delete" data-id="' + p.id + '">🗑️ Apagar</button></div></article>';
    }).join('') : '<p class="kids-empty">Nenhuma oração ainda. Escreva a primeira! 🙏</p>';
    renderStats();
  };
  var savePrayers = function () {
    try { localStorage.setItem(PRAY_KEY, JSON.stringify(prayers)); } catch (e) {}
    renderPrayers();
  };

  $('prayForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('prayInput').value.trim();
    if (!text) return;
    prayers.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), text: text, createdAt: new Date().toISOString(), answered: false, answeredAt: null });
    $('prayInput').value = '';
    savePrayers();
  });

  $('prayList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var item = prayers.filter(function (p) { return p.id === b.dataset.id; })[0];
    if (!item) return;
    if (b.dataset.act === 'check') {
      item.answered = !item.answered;
      item.answeredAt = item.answered ? new Date().toISOString() : null;
      savePrayers();
      return;
    }
    window.lectioConfirm({ title: 'Apagar oração', message: 'Quer mesmo apagar esta oração?', confirmLabel: 'Apagar', cancelLabel: 'Não' })
      .then(function (ok) {
        if (!ok) return;
        prayers = prayers.filter(function (p) { return p !== item; });
        savePrayers();
      });
  });

  // ---------- abas e letra ----------
  all('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      all('[data-tab]').forEach(function (other) {
        other.setAttribute('aria-selected', String(other === b));
        $('tab-' + other.dataset.tab).hidden = other !== b;
      });
    });
  });

  var showSize = function () {
    $('kidsSize').textContent = Math.round(window.LectioFontSize.scaleFor(window.LectioFontSize.get()) * 100) + '%';
  };
  all('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () { Kids.stepFont(+b.dataset.step); });
  });
  document.addEventListener('lectio-font-size', showSize);

  // ---------- bichinhos que falam ----------
  var bubbleTimer;
  var say = function (el) {
    var bubble = $('kidsBubble');
    bubble.textContent = el.dataset.say;
    bubble.hidden = false;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.hidden = true; }, 4000);
  };
  all('.kids-tap').forEach(function (el) {
    el.addEventListener('click', function () { say(el); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); say(el); }
    });
  });

  // ---------- saída com senha ----------
  var closeExit = function () { $('exitOverlay').hidden = true; };
  $('kidsExit').addEventListener('click', function () {
    $('exitPass').value = '';
    $('exitError').hidden = true;
    $('exitOverlay').hidden = false;
    $('exitPass').focus();
  });
  $('exitCancel').addEventListener('click', closeExit);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeExit(); });
  $('exitForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!Kids.exit($('exitPass').value)) {
      $('exitError').hidden = false;
      $('exitPass').select();
    }
  });

  renderJourneys(Kids.style());
  showSize();
  renderPrayers();
  // Ao voltar de uma jornada (cache do navegador), atualiza o progresso.
  window.addEventListener('pageshow', function () {
    renderJourneys(Kids.style());
    renderStats();
  });
})();
