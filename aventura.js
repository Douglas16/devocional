// Aventura Kids (aventura.html?livro=joao): história, versículo para decorar,
// amor de Deus, pergunta ao coração e oração. Conteúdo em data/kids/<livro>.js.
// O progresso é gravado nos dados da criança (kids-guard.js).
(function () {
  var Kids = window.LectioKids;
  var profile = Kids.profile();
  if (!profile || !profile.active) return;

  var BOOKS = Kids.BOOKS;
  var book = new URLSearchParams(location.search).get('livro');
  if (BOOKS.indexOf(book) < 0) { location.replace('kids.html'); return; }

  var $ = function (id) { return document.getElementById(id); };
  var escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var start = function () {
    var study = window.KIDS_STUDY;
    var days = study.days;
    var state = {};
    try { state = JSON.parse(localStorage.getItem(study.storageKey)) || {}; } catch (e) {}
    state.read = state.read || {};
    state.notes = state.notes || {};
    state.memorized = state.memorized || {};
    var save = function () {
      try { localStorage.setItem(study.storageKey, JSON.stringify(state)); } catch (e) {}
    };
    var text = function (s) { return escapeHtml(s.split('{nome}').join(profile.name)); };

    var current = 1;
    while (state.read[current] && current < days.length) current++;

    var renderMap = function () {
      $('avScore').textContent = '⭐ ' + Object.keys(state.read).length + ' de ' + days.length +
        ' estrelinhas · 💎 ' + Object.keys(state.memorized).length + (Object.keys(state.memorized).length === 1 ? ' versículo decorado' : ' versículos decorados');
      $('avMap').innerHTML = days.map(function (d) {
        return '<button type="button" class="av-dot tone-' + (d.day % 6) + (state.read[d.day] ? ' is-read' : '') + '" data-day="' + d.day + '"' +
          (d.day === current ? ' aria-current="step"' : '') + ' aria-label="Dia ' + d.day + ': ' + escapeHtml(d.title) + (state.read[d.day] ? ' (concluído)' : '') + '">' +
          (state.read[d.day] ? '⭐' : d.day) + '</button>';
      }).join('');
    };

    var renderDay = function () {
      var d = days[current - 1];
      var words = d.verse.text.split(/\s+/);
      var hidden = {};
      $('avDay').innerHTML =
        '<div class="av-title">' + (d.image ? '<img class="av-day-art" src="' + escapeHtml(d.image) + '" alt="Ilustração: ' + text(d.title) + '" loading="eager" decoding="async">' : '') + '<small>Dia ' + d.day + ' · ' + d.reading + '</small><h2>' + text(d.title) + '</h2></div>' +
        '<section class="av-box tone-4"><h3>📖 A história</h3>' + d.story.map(function (p) { return '<p>' + text(p) + '</p>'; }).join('') + '</section>' +
        '<section class="av-box tone-2"><h3>💎 Versículo para decorar</h3><p class="av-verse" id="avVerse"></p><p class="av-ref">' + d.verse.ref + ' (NVI)</p>' +
          '<div class="av-actions"><button type="button" id="avHide">🙈 Esconder palavras</button><button type="button" id="avShow">👀 Mostrar tudo</button>' +
          '<button type="button" id="avMemo" aria-pressed="false"></button></div>' +
          '<p class="av-hint">Leia em voz alta. Depois esconda palavras e tente lembrar! Toque no espaço para espiar.</p></section>' +
        '<section class="av-box tone-0"><h3>❤️ Deus ama você</h3><p>' + text(d.love) + '</p></section>' +
        '<section class="av-box tone-5"><h3>🤔 Pergunta para o seu coração</h3><p>' + text(d.question) + '</p>' +
          '<textarea id="avNote" rows="3" maxlength="1000" placeholder="Escreva aqui (ou conte para alguém)" aria-label="Minha resposta"></textarea></section>' +
        '<section class="av-box tone-3"><h3>🙏 Vamos orar</h3><p class="av-prayer">' + text(d.prayer) + '</p></section>' +
        '<p class="av-party" id="avParty" role="status" hidden></p>' +
        '<div class="av-nav"><button type="button" id="avPrev"' + (current === 1 ? ' disabled' : '') + '>← Antes</button>' +
          '<button type="button" id="avDone"></button>' +
          '<button type="button" id="avNext"' + (current === days.length ? ' disabled' : '') + '>Depois →</button></div>';

      var renderVerse = function () {
        $('avVerse').innerHTML = words.map(function (w, i) {
          return hidden[i]
            ? '<button type="button" class="av-gap" data-word="' + i + '" aria-label="Espiar palavra">' + escapeHtml(w) + '</button>'
            : escapeHtml(w);
        }).join(' ');
      };
      var renderButtons = function () {
        $('avMemo').textContent = state.memorized[d.day] ? '💎 Decorei!' : '✋ Já decorei';
        $('avMemo').setAttribute('aria-pressed', String(!!state.memorized[d.day]));
        $('avDone').textContent = state.read[d.day] ? '⭐ Concluído' : 'Terminei! ⭐';
        $('avDone').setAttribute('aria-pressed', String(!!state.read[d.day]));
      };

      $('avVerse').addEventListener('click', function (e) {
        var gap = e.target.closest('[data-word]');
        if (!gap) return;
        delete hidden[gap.dataset.word];
        renderVerse();
      });
      // Cada toque esconde mais um terço das palavras, sorteadas.
      $('avHide').addEventListener('click', function () {
        var visible = words.map(function (w, i) { return i; }).filter(function (i) { return !hidden[i]; });
        for (var n = Math.ceil(words.length / 3); n > 0 && visible.length; n--) {
          hidden[visible.splice(Math.floor(Math.random() * visible.length), 1)[0]] = true;
        }
        renderVerse();
      });
      $('avShow').addEventListener('click', function () { hidden = {}; renderVerse(); });
      $('avMemo').addEventListener('click', function () {
        if (state.memorized[d.day]) delete state.memorized[d.day]; else state.memorized[d.day] = true;
        save(); renderButtons(); renderMap();
      });
      $('avNote').value = state.notes[d.day] || '';
      $('avNote').addEventListener('input', function () { state.notes[d.day] = this.value; save(); });
      $('avDone').addEventListener('click', function () {
        if (state.read[d.day]) {
          delete state.read[d.day];
          $('avParty').hidden = true;
        } else {
          state.read[d.day] = true;
          $('avParty').textContent = '🎉 Parabéns, ' + profile.name + '! Você ganhou uma estrelinha! ⭐';
          $('avParty').hidden = false;
        }
        save(); renderButtons(); renderMap();
      });
      $('avPrev').addEventListener('click', function () { go(current - 1); });
      $('avNext').addEventListener('click', function () { go(current + 1); });
      renderVerse();
      renderButtons();
    };

    var go = function (day) {
      current = day;
      state.currentDay = day;
      save(); renderMap(); renderDay();
      $('avDay').scrollIntoView({ behavior: 'smooth' });
    };

    $('avArt').innerHTML = window.kidsBookImages(book + '.html', 'av-art');
    $('avTitle').textContent = study.title;
    $('avMap').addEventListener('click', function (e) {
      var b = e.target.closest('[data-day]');
      if (b) go(+b.dataset.day);
    });
    renderMap();
    renderDay();
  };

  var script = document.createElement('script');
  script.src = 'data/kids/' + book + '.js';
  script.onload = start;
  script.onerror = function () { $('avTitle').textContent = 'Não foi possível abrir a aventura.'; };
  document.body.appendChild(script);
})();
