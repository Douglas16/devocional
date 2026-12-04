// Leitor em voz alta das jornadas, com as vozes do próprio aparelho (Web Speech API, sem custo).
// Lê o que está na tela do dia, então vale para qualquer modo de devocional.
(function () {
  // Não roda nos iframes ocultos que a página de jornadas usa para as estatísticas.
  if (window.top !== window) return;
  var synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return;

  var KEY = 'lectio-leitor-v1';
  var PARTS = [
    ['versiculo', 'Versículo do dia', false],
    ['palavra', 'Palavra original', false],
    ['contexto', 'Contexto / comentário', true],
    ['passagem', 'Passagem', true],
    ['doutrinas', 'Doutrinas', true],
    ['referencias', 'Referências das doutrinas', false],
    ['meditacao', 'Meditação / síntese', true],
    ['perguntas', 'Perguntas', true],
    ['aplicacao', 'Aplicação', true],
    ['oracao', 'Oração', true]
  ];
  var RATES = [0.8, 0.9, 1, 1.15, 1.3, 1.5];

  var prefs = { parts: {}, gender: 'f', voice: '', rate: 1 };
  PARTS.forEach(function (p) { prefs.parts[p[0]] = p[2]; });
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    Object.assign(prefs.parts, saved.parts || {});
    ['gender', 'voice', 'rate'].forEach(function (k) { if (saved[k] !== undefined) prefs[k] = saved[k]; });
  } catch (e) {}
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} };

  // ---------- vozes ----------
  // O navegador não informa o gênero: deduzimos pelo nome.
  var FEMALE = /female|feminin|francisca|maria|luciana|thalita|leticia|letícia|vitoria|vitória|camila|helena|joana|fernanda|raquel|brenda|elza|giovanna|leila|manuela|yara|catarina|google português/i;
  var MALE = /\bmale|masculin|antonio|antônio|daniel|felipe|julio|júlio|fabio|fábio|donato|humberto|nicolau|valerio|valério|duarte|cristiano|ricardo/i;
  var genderOf = function (v) { return FEMALE.test(v.name) ? 'f' : MALE.test(v.name) ? 'm' : ''; };
  var isBR = function (v) { return /pt[-_]br/i.test(v.lang); };
  var quality = function (v) {
    var id = v.name + ' ' + v.voiceURI;
    if (/espeak|speech-?dispatcher|compact|eloquence/i.test(id)) return 0;
    if (/natural|neural|premium|enhanced|aprimorad|siri/i.test(id)) return 3;
    if (/online|google|network/i.test(id) || v.localService === false) return 2;
    return 1;
  };
  var voices = function () {
    return synth.getVoices().filter(function (v) { return /^pt/i.test(v.lang); }).sort(function (a, b) {
      return (isBR(b) - isBR(a)) || (quality(b) - quality(a)) || a.name.localeCompare(b.name);
    });
  };
  var pickVoice = function () {
    var list = voices();
    var chosen = list.filter(function (v) { return v.voiceURI === prefs.voice; })[0];
    if (chosen) return { voice: chosen, pitch: 1 };
    var match = list.filter(function (v) { return genderOf(v) === prefs.gender; })[0];
    if (match) return { voice: match, pitch: 1 };
    // sem voz do gênero pedido: usa a primeira em português e ajusta o tom
    return { voice: list[0] || null, pitch: prefs.gender === 'm' ? 0.9 : 1.05, fallback: true };
  };

  // ---------- texto ----------
  var clean = function (s) {
    return String(s || '').replace(/\(NVI\)/g, '').replace(/·/g, ',').replace(/\s+/g, ' ').trim();
  };
  // Frases curtas: alguns navegadores cortam falas longas.
  var chunks = function (text) {
    var out = [];
    (clean(text).match(/[^.!?;]+[.!?;]*["”’)]*\s*/g) || []).forEach(function (s) {
      s = s.trim();
      while (s.length > 180) {
        var cut = s.lastIndexOf(',', 180);
        if (cut < 60) cut = s.lastIndexOf(' ', 180);
        if (cut < 1) cut = 180;
        out.push(s.slice(0, cut + 1).trim());
        s = s.slice(cut + 1).trim();
      }
      if (/[0-9a-zà-ú]/i.test(s)) out.push(s);
    });
    return out;
  };
  var textOf = function (el, drop) {
    if (!el) return '';
    var c = el.cloneNode(true);
    if (drop) c.querySelectorAll(drop).forEach(function (n) { n.remove(); });
    return c.textContent;
  };

  var buildQueue = function () {
    var root = document.querySelector('.reader');
    var queue = [];
    if (!root) return queue;
    var add = function (text, el, label) { chunks(text).forEach(function (t) { queue.push({ text: t, el: el, label: label }); }); };
    var $ = function (s) { return root.querySelector(s); };
    var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var block = {
      versiculo: function (l) { var e = $('.verse-anchor'); if (!e) return; add(textOf($('.verse-anchor-text')), e, l); add(textOf($('.verse-anchor-ref')), e, l); },
      palavra: function (l) { var e = $('.word-body'); if (!e) return; add(textOf($('.word-meaning')) + '.', e, l); add(textOf($('.word-note')), e, l); },
      contexto: function (l) { var e = $('.context-text'); if (!e) return; add('Contexto.', e, l); add(e.textContent, e, l); },
      passagem: function (l) {
        var ref = $('.passage-ref'); if (!ref) return;
        add('Leitura. ' + ref.textContent + '.', ref, l);
        all('.passage-verses .verse').forEach(function (v) { add(textOf(v, '.verse-num, .verse-highlight-hint'), v, l); });
      },
      doutrinas: function (l) {
        all('.doctrine-card').forEach(function (card) {
          add(textOf(card.querySelector('.doctrine-title')) + '.', card, l);
          add(textOf(card.querySelector('.doctrine-text')), card, l);
          if (!prefs.parts.referencias) return;
          Array.prototype.forEach.call(card.querySelectorAll('.doctrine-refs li'), function (li) {
            add(textOf(li.querySelector('.doctrine-ref-ref')) + '. ' + textOf(li.querySelector('.doctrine-ref-text')), card, l);
          });
        });
      },
      meditacao: function (l) { all('.meditation-text p').forEach(function (p) { add(p.textContent, p, l); }); },
      perguntas: function (l) { all('.questions-list li').forEach(function (q, i) { add('Pergunta ' + (i + 1) + '. ' + q.textContent, q, l); }); },
      aplicacao: function (l) { var e = $('.application-box'); if (!e) return; add('Aplicação.', e, l); add(e.textContent, e, l); },
      oracao: function (l) { var e = $('.prayer-text'); if (!e) return; add('Oração.', e, l); add(e.textContent, e, l); }
    };
    // segue a ordem em que as partes aparecem na tela
    var order = ['versiculo', 'palavra', 'contexto', 'passagem', 'doutrinas', 'meditacao', 'perguntas', 'aplicacao', 'oracao'];
    order.forEach(function (id) {
      if (!prefs.parts[id]) return;
      block[id](PARTS.filter(function (p) { return p[0] === id; })[0][1]);
    });
    return queue;
  };

  // ---------- reprodução ----------
  var queue = [], pos = 0, playing = false, token = 0, current = null, marked = null, lock = null, dayKey = '';
  var dayNow = function () { var d = document.querySelector('.reader .day-label'); var t = document.querySelector('.reader .passage-ref'); return (d ? d.textContent : '') + '|' + (t ? t.textContent : ''); };
  var mark = function (el) {
    if (marked === el) return;
    if (marked) marked.classList.remove('leitor-lendo');
    marked = el;
    if (el) { el.classList.add('leitor-lendo'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  };
  var keepAwake = function (on) {
    if (!on) { if (lock) lock.release().catch(function () {}); lock = null; return; }
    if (navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) {
      lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; });
    }).catch(function () {});
  };
  var halt = function () { token++; synth.cancel(); };
  var stop = function (message) { halt(); playing = false; queue = []; pos = 0; mark(null); keepAwake(false); update(message); };
  var speak = function () {
    if (!playing) return;
    if (dayNow() !== dayKey) return stop('');
    if (pos >= queue.length) return stop('Leitura concluída.');
    var item = queue[pos], mine = ++token, pv = pickVoice();
    var u = new SpeechSynthesisUtterance(item.text);
    u.lang = pv.voice ? pv.voice.lang : 'pt-BR';
    if (pv.voice) u.voice = pv.voice;
    u.rate = prefs.rate; u.pitch = pv.pitch;
    u.onend = function () { if (mine !== token) return; pos++; speak(); };
    u.onerror = function (e) { if (mine !== token) return; playing = false; keepAwake(false); update('Não consegui falar (' + (e.error || 'erro') + '). Tente outra voz.'); };
    current = u; // mantém referência: sem isso o Chrome às vezes não dispara onend
    mark(item.el);
    update(item.label + ' · ' + (pos + 1) + '/' + queue.length);
    synth.speak(u);
  };
  var play = function () {
    halt();
    if (!queue.length || dayNow() !== dayKey) { queue = buildQueue(); pos = 0; dayKey = dayNow(); }
    if (!queue.length) return update('Marque pelo menos uma parte que exista neste dia.');
    playing = true; keepAwake(true); speak();
  };
  var pause = function () { halt(); playing = false; keepAwake(false); update('Pausado.'); };
  var jump = function (dir) {
    if (!queue.length) return;
    var i = pos, label = queue[pos].label;
    if (dir > 0) { while (i < queue.length && queue[i].label === label) i++; }
    else { while (i > 0 && queue[i - 1].label === label) i--; if (i === pos && i > 0) { label = queue[i - 1].label; while (i > 0 && queue[i - 1].label === label) i--; } }
    halt(); pos = Math.min(i, queue.length); if (playing) speak(); else if (queue[pos]) { mark(queue[pos].el); update(queue[pos].label + ' · pausado'); }
  };
  // Mudou voz, velocidade ou partes: aplica sem perder o lugar quando possível.
  var refresh = function (rebuild) {
    save();
    if (rebuild) { if (playing) { halt(); playing = false; } queue = []; pos = 0; mark(null); keepAwake(false); update(''); return; }
    if (playing) { halt(); speak(); }
  };

  // Preferências alteradas em outra aba valem aqui também.
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY || !e.newValue) return;
    try { prefs = Object.assign(prefs, JSON.parse(e.newValue)); } catch (err) { return; }
    Array.prototype.forEach.call(document.querySelectorAll('.leitor [data-part]'), function (c) { c.checked = !!prefs.parts[c.dataset.part]; });
    var rate = document.querySelector('.leitor [data-f="rate"]'); if (rate) rate.value = String(prefs.rate);
    renderVoices();
  });

  // ---------- interface ----------
  var root = document.createElement('div');
  root.className = 'leitor';
  root.hidden = true;
  root.innerHTML =
    '<div class="leitor-panel" role="dialog" aria-label="Ouvir o devocional" hidden>' +
      '<div class="leitor-head"><strong class="serif">Ouvir</strong><button type="button" class="leitor-x" data-a="close" aria-label="Fechar">×</button></div>' +
      '<div class="leitor-label mono">O que ler</div><div class="leitor-parts">' +
        PARTS.map(function (p) { return '<label><input type="checkbox" data-part="' + p[0] + '"' + (prefs.parts[p[0]] ? ' checked' : '') + '><span>' + p[1] + '</span></label>'; }).join('') +
      '</div>' +
      '<div class="leitor-label mono">Voz</div><div class="leitor-gender">' +
        '<button type="button" data-g="f">Feminina</button><button type="button" data-g="m">Masculina</button></div>' +
      '<select class="leitor-select" data-f="voice" aria-label="Voz do aparelho"></select>' +
      '<div class="leitor-row"><label class="mono">Velocidade <select class="leitor-select" data-f="rate">' +
        RATES.map(function (r) { return '<option value="' + r + '">' + r + '×</option>'; }).join('') +
      '</select></label><button type="button" class="leitor-link" data-a="test">Testar voz</button></div>' +
      '<p class="leitor-note"></p>' +
      '<div class="leitor-controls"><button type="button" data-a="prev" aria-label="Parte anterior">⏮</button>' +
        '<button type="button" class="leitor-play" data-a="play">▶ Ouvir</button>' +
        '<button type="button" data-a="next" aria-label="Próxima parte">⏭</button>' +
        '<button type="button" data-a="stop" aria-label="Parar">■</button></div>' +
      '<p class="leitor-status mono" aria-live="polite"></p>' +
    '</div>' +
    '<button type="button" class="leitor-fab" data-a="open" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15v3a2 2 0 0 1-2 2h-2v-7h2a2 2 0 0 1 2 2zM3 15v3a2 2 0 0 0 2 2h2v-7H5a2 2 0 0 0-2 2z"/></svg><span>Ouvir</span></button>';
  document.body.appendChild(root);
  var settingsOnly = !!document.getElementById('jfilter');
  if (settingsOnly) {
    root.querySelector('.leitor-controls').hidden = true;
    root.querySelector('.leitor-fab span').textContent = 'Voz';
    root.querySelector('.leitor-head strong').textContent = 'Voz e leitura';
    root.querySelector('.leitor-status').textContent = 'Vale para todas as jornadas.';
  }

  var el = function (s) { return root.querySelector(s); };
  var panel = el('.leitor-panel'), fab = el('.leitor-fab'), select = el('[data-f="voice"]');
  var update = function (message) {
    el('.leitor-play').textContent = playing ? '❚❚ Pausar' : queue.length && pos ? '▶ Continuar' : '▶ Ouvir';
    fab.classList.toggle('is-playing', playing);
    if (message !== undefined) el('.leitor-status').textContent = message;
  };
  var renderVoices = function () {
    var list = voices();
    select.innerHTML = '<option value="">Automática</option>' + list.map(function (v) {
      var g = genderOf(v);
      var o = document.createElement('option');
      o.value = v.voiceURI; o.textContent = v.name + ' (' + v.lang + ')' + (g ? ' · ' + (g === 'f' ? 'feminina' : 'masculina') : '');
      return o.outerHTML;
    }).join('');
    select.value = prefs.voice;
    if (select.value !== prefs.voice) select.value = '';
    Array.prototype.forEach.call(root.querySelectorAll('[data-g]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === prefs.gender)); });
    var pv = pickVoice();
    el('.leitor-note').textContent = !list.length
      ? 'Nenhuma voz em português encontrada neste aparelho. Instale uma nas configurações de voz do sistema.'
      : pv.fallback ? 'Não identifiquei voz ' + (prefs.gender === 'f' ? 'feminina' : 'masculina') + ' neste aparelho. Usando ' + pv.voice.name + ' com o tom ajustado. Se houver outra na lista, escolha-a.'
      : 'Voz em uso: ' + pv.voice.name + (quality(pv.voice) ? '' : '. Esta é uma voz sintética simples; instale uma voz melhor no aparelho ou use outro navegador.');
  };
  el('[data-f="rate"]').value = String(prefs.rate);
  renderVoices();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', renderVoices);

  var open = function (on) { panel.hidden = !on; fab.setAttribute('aria-expanded', String(on)); if (on) renderVoices(); };
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.g) { prefs.gender = b.dataset.g; prefs.voice = ''; renderVoices(); return refresh(false); }
    var a = b.dataset.a;
    if (a === 'open') open(panel.hidden);
    else if (settingsOnly && a !== 'close' && a !== 'test') return;
    else if (a === 'close') open(false);
    else if (a === 'play') { if (playing) pause(); else play(); }
    else if (a === 'stop') stop('');
    else if (a === 'prev') jump(-1);
    else if (a === 'next') jump(1);
    else if (a === 'test') {
      if (playing) pause(); else halt();
      var pv = pickVoice(), u = new SpeechSynthesisUtterance('O Senhor é o meu pastor; de nada terei falta.');
      u.lang = 'pt-BR'; if (pv.voice) u.voice = pv.voice; u.rate = prefs.rate; u.pitch = pv.pitch;
      current = u; synth.speak(u);
    }
  });
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.part) { prefs.parts[t.dataset.part] = t.checked; refresh(true); if (settingsOnly) update('Salvo para todas as jornadas.'); return; }
    if (t.dataset.f === 'voice') { prefs.voice = t.value; renderVoices(); return refresh(false); }
    if (t.dataset.f === 'rate') { prefs.rate = +t.value; return refresh(false); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && playing) keepAwake(true); });
  window.addEventListener('pagehide', function () { halt(); });

  // O botão só aparece na tela do dia; trocar de dia ou de aba encerra a leitura.
  setInterval(function () {
    var has = settingsOnly || !!document.querySelector('.reader');
    if (root.hidden === has) root.hidden = !has;
    if (queue.length && dayNow() !== dayKey) stop('');
  }, 600);
})();
