// Atlas das Doutrinas (doutrinas.html): área -> livro -> capítulo -> leitura.
// Dados em doctrine-index.js (scripts/build-doctrine-index.mjs).
// Rotas no hash: #area | #area/livro | #area/livro/capitulo
(function () {
  var view = document.getElementById('atlasView');
  var crumbs = document.getElementById('atlasCrumbs');
  var BOOKS = window.LECTIO_BOOKS;
  var AREAS = window.LectioMode.DOCTRINES;
  var INDEX = window.LECTIO_DOCTRINE_INDEX;
  var FIRST_NT = BOOKS.map(function (b) { return b.n; }).indexOf('Mateus');

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var plural = function (n, um, varios) { return n + ' ' + (n === 1 ? um : varios); };

  // por área: total e contagem por livro e capítulo. Linha: [livro, cap, jornada, dia, posição, título, versos]
  var stats = {};
  Object.keys(AREAS).forEach(function (id) {
    var s = { rows: INDEX.topics[id] || [], books: {} };
    s.rows.forEach(function (r) {
      var b = s.books[r[0]] || (s.books[r[0]] = { total: 0, chapters: {} });
      b.total++;
      (b.chapters[r[1]] || (b.chapters[r[1]] = [])).push(r);
    });
    stats[id] = s;
  });

  // Faixa dos 66 livros: uma barra por livro, altura proporcional à presença da área.
  var spectrum = function (id, big) {
    var s = stats[id], max = 1;
    Object.keys(s.books).forEach(function (k) { max = Math.max(max, s.books[k].total); });
    var bars = BOOKS.map(function (book, i) {
      var n = s.books[i] ? s.books[i].total : 0;
      var h = n ? Math.max(12, Math.round(Math.sqrt(n / max) * 100)) : 0;
      var cls = 'atlas-bar' + (n ? '' : ' is-empty') + (i === FIRST_NT ? ' is-nt-start' : '');
      var style = 'style="--h:' + h + '%"';
      if (big && n) return '<a class="' + cls + '" ' + style + ' href="#' + id + '/' + i + '" title="' + esc(book.n) + ' · ' + n + '" aria-label="' + esc(book.n) + ', ' + n + '"></a>';
      return '<span class="' + cls + '" ' + style + (big ? ' title="' + esc(book.n) + '"' : '') + '></span>';
    }).join('');
    return '<div class="atlas-spectrum' + (big ? ' is-big' : '') + '"' + (big ? '' : ' aria-hidden="true"') + '>' + bars + '</div>' +
      (big ? '<div class="atlas-axis mono"><span>Gênesis</span><span>Mateus → Apocalipse</span></div>' : '');
  };

  var head = function (kicker, title, sub) {
    return '<div class="journeys-kicker">' + esc(kicker) + '</div><h1 class="journeys-title">' + esc(title) + '</h1>' +
      (sub ? '<p class="journeys-intro atlas-sub">' + esc(sub) + '</p>' : '');
  };

  var renderHome = function () {
    return head('Lectio · Teológico', 'Atlas das doutrinas', 'Escolha uma área. A faixa de cada uma mostra onde ela aparece, de Gênesis a Apocalipse.') +
      '<div class="atlas-areas">' + Object.keys(AREAS).map(function (id) {
        var a = AREAS[id], s = stats[id];
        return '<a class="atlas-area" href="#' + id + '"><span class="atlas-area-name serif">' + esc(a.label) + '</span>' +
          '<span class="atlas-area-meta mono">' + esc(a.area) + '</span>' +
          '<span class="atlas-area-count serif">' + s.rows.length + '</span>' + spectrum(id, false) + '</a>';
      }).join('') + '</div>';
  };

  var renderArea = function (id) {
    var a = AREAS[id], s = stats[id];
    var keys = Object.keys(s.books).map(Number).sort(function (x, y) { return x - y; });
    var group = function (title, list) {
      if (!list.length) return '';
      return '<h2 class="atlas-h2 mono">' + title + '</h2><div class="atlas-books">' + list.map(function (i) {
        return '<a class="atlas-book" href="#' + id + '/' + i + '"><span class="serif">' + esc(BOOKS[i].n) + '</span><span class="atlas-num mono">' + s.books[i].total + '</span></a>';
      }).join('') + '</div>';
    };
    return head(a.area, a.label, plural(s.rows.length, 'doutrina', 'doutrinas') + ' em ' + plural(keys.length, 'livro', 'livros') + '. Toque numa barra ou num livro.') +
      spectrum(id, true) +
      group('Antigo Testamento', keys.filter(function (i) { return i < FIRST_NT; })) +
      group('Novo Testamento', keys.filter(function (i) { return i >= FIRST_NT; }));
  };

  var entry = function (r) {
    var j = INDEX.journeys[r[2]];
    return '<a class="atlas-entry" href="' + esc(j[0]) + '?dia=' + r[3] + '&modo=teologico&dt=' + r[4] + '">' +
      '<span class="atlas-entry-ref mono">' + esc(r[6]) + '</span>' +
      '<span class="atlas-entry-title serif">' + esc(r[5]) + '</span>' +
      '<span class="atlas-entry-meta mono">' + esc(j[1]) + ' · dia ' + r[3] + '</span></a>';
  };

  var renderBook = function (id, b, chapter) {
    var data = stats[id].books[b];
    var list = Object.keys(data.chapters).map(Number).sort(function (x, y) { return x - y; });
    var max = Math.max.apply(null, list.map(function (c) { return data.chapters[c].length; }));
    var cells = '';
    for (var c = 1; c <= BOOKS[b].c; c++) {
      var n = data.chapters[c] ? data.chapters[c].length : 0;
      if (!n) { cells += '<span class="atlas-cap is-off">' + c + '</span>'; continue; }
      var heat = Math.round(12 + (n / max) * 38);
      cells += '<a class="atlas-cap' + (c === chapter ? ' is-active' : '') + '" style="--heat:' + heat + '%" href="#' + id + '/' + b + '/' + c + '" title="' + plural(n, 'doutrina', 'doutrinas') + '"' + (c === chapter ? ' aria-current="true"' : '') + '>' + c + '</a>';
    }
    var shown = chapter ? [chapter] : list;
    var body = shown.map(function (c) {
      return '<section class="atlas-chapter"><h2 class="atlas-h2 mono">' + esc(BOOKS[b].n) + ' ' + c + '</h2>' + data.chapters[c].map(entry).join('') + '</section>';
    }).join('');
    return head(AREAS[id].label, BOOKS[b].n, plural(data.total, 'doutrina', 'doutrinas') + ' em ' + plural(list.length, 'capítulo', 'capítulos') + '.') +
      '<div class="atlas-caps">' + cells + '</div>' +
      (chapter ? '<a class="atlas-all mono" href="#' + id + '/' + b + '">Ver todos os capítulos</a>' : '') + body;
  };

  var route = function () {
    var p = location.hash.slice(1).split('/');
    var id = AREAS[p[0]] ? p[0] : null;
    var b = id && p[1] !== undefined && stats[id].books[+p[1]] ? +p[1] : null;
    var c = b !== null && stats[id].books[b].chapters[+p[2]] ? +p[2] : 0;
    var trail = ['<a href="jornadas.html">Jornadas</a>'];
    trail.push(id ? '<a href="#">Atlas</a>' : '<span>Atlas</span>');
    if (id) trail.push(b !== null ? '<a href="#' + id + '">' + esc(AREAS[id].label) + '</a>' : '<span>' + esc(AREAS[id].label) + '</span>');
    if (b !== null) trail.push(c ? '<a href="#' + id + '/' + b + '">' + esc(BOOKS[b].n) + '</a>' : '<span>' + esc(BOOKS[b].n) + '</span>');
    if (c) trail.push('<span>Capítulo ' + c + '</span>');
    crumbs.innerHTML = trail.join('<i aria-hidden="true">/</i>');
    view.innerHTML = !id ? renderHome() : b === null ? renderArea(id) : renderBook(id, b, c);
    document.title = 'Lectio — ' + (id ? AREAS[id].label : 'Atlas das Doutrinas');
  };

  // Ao trocar de capítulo dentro do mesmo livro, mantém a rolagem; nas demais trocas volta ao topo.
  var last = location.hash.split('/').slice(0, 2).join('/');
  window.addEventListener('hashchange', function () {
    var now = location.hash.split('/').slice(0, 2).join('/');
    route();
    if (now !== last) window.scrollTo(0, 0);
    last = now;
  });
  route();
})();
