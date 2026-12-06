/*
 * Modo Bíblia Kids — trava e isolamento de dados.
 * Carregado no <head> de TODAS as páginas, antes de qualquer outro script.
 * Enquanto o modo está ligado:
 *  - toda chave "lectio-*" do app é redirecionada para "lectio-kids:*", então a
 *    criança tem progresso, anotações, orações e preferências próprios e não vê
 *    nem altera os do adulto;
 *  - as páginas do adulto (jornadas, orações, atlas) levam de volta a kids.html;
 *  - as jornadas ganham a aparência Kids/Teen e um botão de voltar.
 * A trava é de navegador: apagar os dados do site ou usar aba anônima a contorna.
 */
(function () {
  var PROFILE = 'lectio-kids-v1';
  var DATA_PREFIX = 'lectio-kids:';
  var proto = Storage.prototype;
  var rawGet = proto.getItem, rawSet = proto.setItem, rawRemove = proto.removeItem;

  var profile = function () {
    try { return JSON.parse(rawGet.call(localStorage, PROFILE) || 'null'); } catch (e) { return null; }
  };
  var save = function (p) { rawSet.call(localStorage, PROFILE, JSON.stringify(p)); };

  // Hash simples com sal: evita a senha em texto puro no navegador e no backup.
  var hash = function (text) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var r = 0; r < 500; r++) {
      for (var i = 0; i < text.length; i++) {
        var c = text.charCodeAt(i) + r;
        h1 = Math.imul(h1 ^ c, 2654435761);
        h2 = Math.imul(h2 ^ c, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    }
    return (h2 >>> 0).toString(16) + '-' + (h1 >>> 0).toString(16);
  };

  var styleForAge = function (age) { return age >= 12 ? 'teen' : 'kids'; };

  var removeChildData = function () {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(DATA_PREFIX) === 0) keys.push(k);
    }
    keys.forEach(function (k) { rawRemove.call(localStorage, k); });
  };

  window.LectioKids = {
    // Jornadas com versão infantil em data/kids/<id>.js (id = nome da página).
    BOOKS: ['joao', 'genesis', 'daniel', 'salmos', 'sinoticos', 'atos', 'exodo-deuteronomio', 'josue', 'juizes', '1-samuel', '2-samuel', 'rute-ester-canticos', '1-reis', '2-reis', 'profetas-menores-2', 'levitico', 'numeros', 'jo', 'galatas-efesios', 'filipenses-colossenses', 'index', 'eclesiastes', 'esdras-neemias', 'romanos', 'isaias', 'jeremias-lamentacoes', 'ezequiel', 'oseias', 'joel-amos', 'zacarias-malaquias', '1-corintios', '2-corintios', 'tessalonicenses', 'timoteo', 'tito-filemom-judas', 'hebreus', 'pedro', 'apocalipse'],
    profile: profile,
    // Cria ou edita o perfil. Sem senha nova, mantém a atual.
    saveProfile: function (name, age, password) {
      var old = profile();
      var salt = old && !password ? old.salt : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      save({
        name: name,
        age: age,
        salt: salt,
        hash: password ? hash(salt + password) : old.hash,
        active: false
      });
    },
    check: function (password) {
      var p = profile();
      return !!p && hash(p.salt + password) === p.hash;
    },
    enter: function () {
      var p = profile();
      if (!p) return;
      p.active = true;
      save(p);
      location.href = 'kids.html';
    },
    exit: function (password) {
      if (!this.check(password)) return false;
      var p = profile();
      p.active = false;
      save(p);
      location.replace('jornadas.html');
      return true;
    },
    // O visual vem só da idade: a criança não alcança o Teen, nem o adolescente o Kids.
    style: function () {
      var p = profile();
      return p ? styleForAge(p.age) : 'kids';
    },
    erase: function () {
      removeChildData();
      rawRemove.call(localStorage, PROFILE);
    }
  };

  var current = profile();
  var active = !!(current && current.active);
  var page = location.pathname.split('/').pop() || 'index.html';
  var ADULT = /^(jornadas|oracoes|doutrinas)(\.html)?$/;

  // Outra aba (ou o botão "voltar" do navegador) mudou o modo: recarrega para a trava valer.
  var recheck = function () {
    var p = profile();
    if (!!(p && p.active) !== active) location.reload();
  };
  window.addEventListener('pageshow', recheck);
  window.addEventListener('storage', function (e) { if (e.key === PROFILE) recheck(); });

  if (!active) {
    if (/^(kids|aventura)(\.html)?$/.test(page)) location.replace('jornadas.html');
    return;
  }

  var map = function (store, key) {
    key = String(key);
    if (store === window.localStorage && key.indexOf('lectio-') === 0 && key !== PROFILE && key.indexOf(DATA_PREFIX) !== 0) {
      return DATA_PREFIX + key;
    }
    return key;
  };
  proto.getItem = function (k) { return rawGet.call(this, map(this, k)); };
  proto.setItem = function (k, v) { return rawSet.call(this, map(this, k), v); };
  proto.removeItem = function (k) { return rawRemove.call(this, map(this, k)); };

  var leave = function (to) {
    document.documentElement.style.display = 'none';
    location.replace(to);
  };
  var isKid = styleForAge(current.age) === 'kids';
  var aventura = /^aventura(\.html)?$/.test(page);
  if (ADULT.test(page) || (aventura && !isKid)) return leave('kids.html');
  // Jornadas que já têm versão infantil: o visual Kids nunca abre o texto adulto.
  // Endereço do site sem página (/) vai para a tela inicial do Kids.
  if (!location.pathname.split('/').pop()) return leave('kids.html');
  var kidsBook = page.replace(/\.html$/, '');
  if (isKid && window.LectioKids.BOOKS.indexOf(kidsBook) >= 0) return leave('aventura.html?livro=' + kidsBook);

  document.documentElement.setAttribute('data-kids', isKid ? 'kids' : 'teen');
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'kids.css';
  document.head.appendChild(css);

  window.LectioKids.stepFont = function (by) {
    var api = window.LectioFontSize;
    if (!api) return;
    var ids = api.SIZES.map(function (s) { return s.id; });
    var i = Math.max(0, ids.indexOf(api.get()));
    api.set(ids[Math.min(ids.length - 1, Math.max(0, i + by))]);
  };

  if (/^kids(\.html)?$/.test(page)) return;

  // Barra flutuante nas páginas das jornadas.
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.className = 'kids-float';
    bar.innerHTML =
      '<a class="kids-float-home" href="kids.html">🏠 Voltar</a>' +
      '<button type="button" data-step="-1" aria-label="Diminuir letra">A−</button>' +
      '<button type="button" data-step="1" aria-label="Aumentar letra">A+</button>';
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]');
      if (b) window.LectioKids.stepFont(+b.dataset.step);
    });
    document.body.appendChild(bar);
  });
})();
