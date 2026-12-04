// Link direto para uma leitura: pagina.html?dia=N[&v=V] abre o dia N (e sublinha rapidamente o versículo V).
// &modo=teologico abre nesse tipo de devocional só nesta visita, sem trocar a preferência salva.
// Os motores das jornadas (app*.jsx) leem window.LectioDeepLink antes de montar o estado.
(function () {
  var q = new URLSearchParams(location.search);
  var day = parseInt(q.get('dia'), 10);
  var verse = parseInt(q.get('v'), 10);
  var mode = q.get('modo');
  var doctrine = parseInt(q.get('dt'), 10);
  window.LectioDeepLink = { day: day > 0 ? day : null, verse: day > 0 && verse > 0 ? verse : null, mode: day > 0 && mode ? mode : null };
  if (!window.LectioDeepLink.day) return;
  try {
    q.delete('dia'); q.delete('v'); q.delete('modo'); q.delete('dt');
    var rest = q.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  } catch (e) {}
  // &dt=N rola até a N-ésima doutrina do dia (usado pelo Atlas das doutrinas).
  if (doctrine >= 0) {
    var waits = 0;
    var finder = setInterval(function () {
      var card = document.querySelectorAll('.doctrine-card')[doctrine];
      if (card) {
        clearInterval(finder);
        card.scrollIntoView({ block: 'center', behavior: 'smooth' });
        card.classList.add('doctrine-flash');
        setTimeout(function () { card.classList.remove('doctrine-flash'); }, 3200);
      } else if (++waits > 150) clearInterval(finder);
    }, 100);
  }
  var target = window.LectioDeepLink.verse;
  if (!target) return;
  var tries = 0;
  var timer = setInterval(function () {
    var verses = document.querySelectorAll('.passage-verses .verse');
    for (var i = 0; i < verses.length; i++) {
      var num = verses[i].querySelector('.verse-num');
      if (num && num.textContent.trim() === String(target)) {
        clearInterval(timer);
        verses[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
        verses[i].classList.add('verse-flash');
        setTimeout(function () { verses[i].classList.remove('verse-flash'); }, 3200);
        return;
      }
    }
    if (++tries > 80) clearInterval(timer);
  }, 100);
})();
