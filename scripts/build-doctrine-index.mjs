// Gera doctrine-index.js, usado pela página doutrinas.html: para cada doutrina do
// modo Teológico, em que livro e capítulo ela aparece e qual leitura abrir.
// Rode `node scripts/build-doctrine-index.mjs` sempre que data/teologico mudar.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const read = (rel) => fs.readFileSync(ROOT + rel, 'utf8');
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

const bw = {};
new Function('window', read('bible-books.js'))(bw);
const BOOKS = bw.LECTIO_BOOKS;
const bookByName = {};
BOOKS.forEach((b, i) => {
  bookByName[norm(b.n)] = i;
  (b.r || []).forEach((r) => { bookByName[norm(r)] = i; });
});

const journeys = [...read('jornadas.html').matchAll(/<a class="journey-choice" href="([^"]+\.html)"><div class="journey-choice-title">([^<]+)<\/div>/g)]
  .map((m) => ({ href: m[1], title: m[2] })).filter((j) => fs.existsSync(ROOT + j.href) && read(j.href).includes('src="data/teologico/'));

// Carrega a jornada como a própria página faria, no modo Teológico.
const BUILDERS = { 'index.html': 'buildDevotional', 'joao.html': 'buildJoao', 'sinoticos.html': 'buildSinoticos' };
const SINGLE = { 'pedro.html': 'PEDRO', 'tessalonicenses.html': 'TESSALONICENSES' };
const loadDays = (href) => {
  const html = read(href);
  const w = { localStorage: { getItem: () => 'teologico', setItem() {} } };
  w.window = w;
  const run = (file) => new Function('window', 'localStorage', 'document', read(file)).call(w, w, w.localStorage, {});
  run('devotional-mode.js');
  const srcs = [...html.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
  srcs.filter((s) => /^(data\/|salmos-layout)/.test(s)).forEach(run);
  if (BUILDERS[href]) return w[BUILDERS[href]]('teologico');
  if (SINGLE[href]) {
    const v = SINGLE[href];
    return w.LectioMode.resolveDays(w[v], w[v + '_CARTA'], 'teologico', w[v + '_TEOLOGICO']);
  }
  run('app-' + href.replace('.html', '.jsx'));
  return w.LECTIO_STUDY.days();
};

// "1 Samuel 1.5-6,19-20" -> [índice do livro, capítulo]
const locate = (ref) => {
  const m = String(ref || '').match(/^\s*((?:[1-3]\s*)?[^\d]+?)\s+(\d+)/);
  if (!m) return null;
  const book = bookByName[norm(m[1])];
  if (book === undefined) return null;
  return [book, BOOKS[book].c === 1 ? 1 : +m[2]];
};

const topics = {};
const missed = [];
let total = 0;
journeys.forEach((j, ji) => {
  loadDays(j.href).forEach((d) => {
    (d.doctrines || []).forEach((x, i) => {
      const at = locate(x.verses) || locate(d.passage && d.passage.ref);
      if (!at || at[1] > BOOKS[at[0]].c) { missed.push(`${j.href} dia ${d.day}: ${x.verses}`); return; }
      (topics[x.topic] ||= []).push([at[0], at[1], ji, d.day, i, x.title, x.verses || '']);
      total++;
    });
  });
});
Object.values(topics).forEach((list) => list.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]));

const body = JSON.stringify({ journeys: journeys.map((j) => [j.href, j.title]), topics });
fs.writeFileSync(ROOT + 'doctrine-index.js', '// Gerado por scripts/build-doctrine-index.mjs — não editar à mão.\nwindow.LECTIO_DOCTRINE_INDEX=' + body + ';\n');
console.log('jornadas', journeys.length, 'doutrinas', total, 'sem referência', missed.length, (body.length / 1024).toFixed(0) + 'KB');
console.log(Object.entries(topics).map(([k, v]) => k + ':' + v.length).join(' '));
missed.slice(0, 20).forEach((m) => console.log(' ', m));
