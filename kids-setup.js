// Botão "Bíblia Kids" de jornadas.html: cadastro da criança (nome, idade, senha)
// e entrada no modo Kids. Depende de kids-guard.js (window.LectioKids).
(function () {
  var trigger = document.getElementById('kidsTrigger');
  if (!trigger) return;
  var Kids = window.LectioKids;
  var overlay, body;

  var escapeHtml = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var $ = function (sel) { return body.querySelector(sel); };
  var close = function () { overlay.hidden = true; body.innerHTML = ''; };
  var showError = function (text) {
    var el = $('#kidsError');
    el.textContent = text;
    el.hidden = false;
  };

  var ensureModal = function () {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'reset-modal-overlay';
    overlay.hidden = true;
    overlay.innerHTML = '<div class="reset-modal" role="dialog" aria-modal="true" aria-labelledby="kidsTitle"><div></div></div>';
    document.body.appendChild(overlay);
    body = overlay.querySelector('.reset-modal > div');
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) close(); });
  };

  var field = function (id, label, attrs) {
    return '<label class="kids-field"><span>' + label + '</span><input id="' + id + '" ' + attrs + '></label>';
  };
  var actions = function (cancel, ok) {
    return '<p class="kids-error" id="kidsError" role="alert" hidden></p>' +
      '<div class="reset-modal-actions"><button type="button" class="reset-btn" id="kidsCancel">' + cancel + '</button>' +
      '<button type="submit" class="reset-btn reset-btn-danger">' + ok + '</button></div>';
  };

  var renderForm = function () {
    var p = Kids.profile();
    body.innerHTML =
      '<h2 class="reset-modal-title" id="kidsTitle">🌈 ' + (p ? 'Editar perfil' : 'Bíblia Kids') + '</h2>' +
      '<p class="reset-modal-sub">' + (p
        ? 'Altere os dados. Deixe a senha em branco para manter a atual.'
        : 'Um cantinho só da criança, com progresso e orações separados dos seus. Para sair, será preciso a senha.') + '</p>' +
      '<form id="kidsForm" novalidate>' +
        field('kidsName', 'Nome da criança', 'type="text" maxlength="24" autocomplete="off"') +
        field('kidsAge', 'Idade', 'type="number" min="3" max="17" inputmode="numeric"') +
        field('kidsPass', p ? 'Nova senha (opcional)' : 'Senha dos pais', 'type="password" maxlength="32" autocomplete="new-password"') +
        field('kidsPass2', 'Repita a senha', 'type="password" maxlength="32" autocomplete="new-password"') +
        '<p class="reset-modal-sub">A idade define o visual: até 11 anos, só Kids; de 12 em diante, só Teen. Para mudar, edite o perfil com a senha. Guarde bem a senha.</p>' +
        (p ? '<button type="button" class="kids-erase" id="kidsErase">Apagar perfil e histórico da criança</button>' : '') +
        actions('Cancelar', p ? 'Salvar e entrar' : 'Entrar no modo Kids') +
      '</form>';
    if (p) {
      $('#kidsName').value = p.name;
      $('#kidsAge').value = p.age;
      var sure = false;
      $('#kidsErase').addEventListener('click', function (e) {
        if (!sure) { sure = true; e.target.textContent = 'Toque de novo para apagar tudo da criança'; return; }
        Kids.erase();
        close();
      });
    }
    $('#kidsCancel').addEventListener('click', close);
    $('#kidsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#kidsName').value.trim();
      var age = Number($('#kidsAge').value);
      var pass = $('#kidsPass').value;
      if (!name) return showError('Escreva o nome da criança.');
      if (!Number.isInteger(age) || age < 3 || age > 17) return showError('A idade deve ser de 3 a 17 anos.');
      if ((!p || pass) && pass.length < 4) return showError('A senha precisa de pelo menos 4 caracteres.');
      if (pass !== $('#kidsPass2').value) return showError('As senhas não são iguais.');
      try { Kids.saveProfile(name, age, pass); } catch (err) { return showError('Não foi possível salvar neste navegador.'); }
      Kids.enter();
    });
    $('#kidsName').focus();
  };

  var renderUnlock = function () {
    body.innerHTML =
      '<h2 class="reset-modal-title" id="kidsTitle">Editar perfil</h2>' +
      '<p class="reset-modal-sub">Digite a senha dos pais.</p>' +
      '<form id="kidsForm">' + field('kidsPass', 'Senha', 'type="password" autocomplete="off"') + actions('Voltar', 'Continuar') + '</form>';
    $('#kidsCancel').addEventListener('click', renderHome);
    $('#kidsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!Kids.check($('#kidsPass').value)) return showError('Senha incorreta.');
      renderForm();
    });
    $('#kidsPass').focus();
  };

  var renderHome = function () {
    var p = Kids.profile();
    if (!p) return renderForm();
    body.innerHTML =
      '<h2 class="reset-modal-title" id="kidsTitle">🌈 Bíblia Kids</h2>' +
      '<p class="reset-modal-sub">Perfil salvo: <strong>' + escapeHtml(p.name) + '</strong>, ' + p.age + ' anos.</p>' +
      '<div class="reset-modal-actions kids-home-actions">' +
        '<button type="button" class="reset-btn" id="kidsCancel">Cancelar</button>' +
        '<button type="button" class="reset-btn" id="kidsEdit">Editar perfil</button>' +
        '<button type="button" class="reset-btn reset-btn-danger" id="kidsEnter">Entrar</button>' +
      '</div>';
    $('#kidsCancel').addEventListener('click', close);
    $('#kidsEdit').addEventListener('click', renderUnlock);
    $('#kidsEnter').addEventListener('click', function () { Kids.enter(); });
  };

  trigger.addEventListener('click', function () {
    ensureModal();
    overlay.hidden = false;
    renderHome();
  });
})();
