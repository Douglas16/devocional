// Ilustração de cada livro (img/kids/<livro>.webp), por página de jornada.
// Jornadas com vários livros mostram uma imagem para cada um.
window.KIDS_BOOK_IMAGES = {
  'genesis.html': ['genesis'],
  'exodo-deuteronomio.html': ['exodo', 'deuteronomio'],
  'levitico.html': ['levitico'],
  'numeros.html': ['numeros'],
  'josue.html': ['josue'],
  'juizes.html': ['juizes'],
  'rute-ester-canticos.html': ['rute', 'ester', 'canticos'],
  '1-samuel.html': ['1-samuel'],
  '2-samuel.html': ['2-samuel'],
  '1-reis.html': ['1-reis', '1-cronicas'],
  '2-reis.html': ['2-reis', '2-cronicas'],
  'esdras-neemias.html': ['esdras', 'neemias'],
  'jo.html': ['jo'],
  'salmos.html': ['salmos'],
  'index.html': ['proverbios', 'tiago'],
  'eclesiastes.html': ['eclesiastes'],
  'isaias.html': ['isaias'],
  'jeremias-lamentacoes.html': ['jeremias', 'lamentacoes'],
  'ezequiel.html': ['ezequiel'],
  'daniel.html': ['daniel'],
  'oseias.html': ['oseias'],
  'joel-amos.html': ['joel', 'amos'],
  'profetas-menores-2.html': ['obadias', 'jonas', 'miqueias', 'naum', 'habacuque', 'sofonias', 'ageu'],
  'zacarias-malaquias.html': ['zacarias', 'malaquias'],
  'sinoticos.html': ['mateus', 'marcos', 'lucas'],
  'joao.html': ['joao', '1-joao', '2-joao', '3-joao'],
  'atos.html': ['atos'],
  'romanos.html': ['romanos'],
  '1-corintios.html': ['1-corintios'],
  '2-corintios.html': ['2-corintios'],
  'galatas-efesios.html': ['galatas', 'efesios'],
  'filipenses-colossenses.html': ['filipenses', 'colossenses'],
  'tessalonicenses.html': ['1-tessalonicenses', '2-tessalonicenses'],
  'timoteo.html': ['1-timoteo', '2-timoteo'],
  'tito-filemom-judas.html': ['tito', 'filemom', 'judas'],
  'hebreus.html': ['hebreus'],
  'pedro.html': ['1-pedro', '2-pedro'],
  'apocalipse.html': ['apocalipse']
};
window.kidsBookImages = function (page, cls) {
  var list = window.KIDS_BOOK_IMAGES[page] || [];
  return '<span class="' + cls + ' n' + Math.min(list.length, 4) + '" aria-hidden="true">' + list.map(function (b) {
    return '<img src="img/kids/' + b + '.webp" alt="" loading="lazy" decoding="async">';
  }).join('') + '</span>';
};
