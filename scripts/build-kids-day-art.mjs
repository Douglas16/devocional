import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dataDir = path.join(root, 'data/kids');
const artDir = path.join(root, 'img/kids/dias/individual');
const line = 'stroke="#1e2733" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';

const palettes = [
  ['#5fd4f2', '#d7f7ff', '#76c94d', '#ffd447', '#ff7b7b'],
  ['#7ed7ff', '#e8fbff', '#8fd15b', '#ffb83d', '#f078b4'],
  ['#74c9ff', '#f5f0ff', '#70c85d', '#f6d54c', '#a77bf3'],
  ['#83e5dc', '#fff5df', '#79bf54', '#ff9b4a', '#f56c72'],
  ['#72d7f4', '#f8f7e8', '#8fca4f', '#ffd05c', '#c27be8']
];

const sceneRules = [
  ['water', ['arca', 'mar', 'água', 'agua', 'rio', 'peixe', 'baleia', 'tempestade', 'naufrágio', 'naufragio', 'batismo', 'mergulh', 'boiou', 'sede', 'poço', 'poco', 'fonte', 'cesto']],
  ['creation', ['criou tudo', 'criação', 'criacao', 'animais', 'bichinhos', 'bichos', 'estrelas', 'sol', 'céu', 'ceu', 'toda a criação', 'nova criação', 'crescer']],
  ['garden', ['jardim', 'eden', 'árvore', 'arvore', 'planta', 'sement', 'flores', 'vinha', 'raízes', 'raizes', 'fruto', 'formiga', 'campo', 'barro', 'oleiro']],
  ['promise', ['promessa', 'promet', 'aliança', 'alianca', 'arco-íris', 'arco iris', 'esperança', 'esperanca', 'providenciar', 'fiel', 'não desiste', 'nao desiste', 'volta', 'voltou', 'voltar', 'eterno', 'graça', 'graca', 'misericórdia', 'misericordia', 'salvação', 'salvacao', 'paciência', 'paciencia', 'devol', 'transformou', 'liberdade', 'chama']],
  ['prayer', ['ora', 'oração', 'oracao', 'orar', 'pede', 'pedir', 'perdão', 'perdao', 'confia', 'creu', 'fé', 'fe', 'suplic', 'chor', 'clama', 'fala', 'sopro', 'silêncio', 'silencio', 'dor', 'dói', 'doi']],
  ['word', ['palavra', 'livro', 'bíblia', 'biblia', 'rolo', 'escrev', 'leitura', 'sabedoria', 'ensin', 'conselho', 'mandament', 'verdad', 'aprender', 'mensagem', 'cartas', 'carta', 'voz', 'começo', 'comeco', 'coração', 'coracao', 'santo', 'santos', 'justiça', 'justica', 'lei', 'exemplo', 'conhece']],
  ['courage', ['coraj', 'forte', 'escudo', 'armadura', 'guerreiro', 'gigante', 'leão', 'leao', 'batalha', 'espada', 'exército', 'exercito', 'armas', 'vencer', 'vitória', 'vitoria', 'luta', 'medo', 'proteg', 'refúgio', 'refugio', 'castelo', 'herói', 'heroi', 'libert', 'salvo', 'prisão', 'prisao', 'cova', 'muralha', 'muro', 'torre', 'sofr', 'difícil', 'dificil', 'força', 'forca', 'ajud', 'continu', 'obedecer', 'pecad', 'tentação', 'tentacao', 'basta', 'firme']],
  ['family', ['família', 'familia', 'irmã', 'irma', 'irmão', 'irmao', 'amigo', 'amiga', 'pai', 'mãe', 'mae', 'filho', 'filha', 'criança', 'crianca', 'menino', 'menina', 'mesa', 'unidos', 'casa', 'todos', 'povo', 'juntos', 'uni', 'muitos', 'multidão', 'multidao', 'amados', 'corpo', 'amor']],
  ['shepherd', ['pastor', 'ovelha', 'cordeiro', 'cajado', 'rebanho', 'lobo']],
  ['journey', ['caminh', 'andando', 'andava', 'viagem', 'viaj', 'deserto', 'estrada', 'fuga', 'chegar', 'saia', 'sair', 'correndo', 'montanha', 'porta', 'correr', 'and', 'subiu', 'descer', 'ficar', 'morar', 'peregrin']],
  ['celebration', ['festa', 'alegr', 'canta', 'canto', 'canção', 'cancao', 'dança', 'danca', 'grit', 'louva', 'louvor', 'glória', 'gloria', 'trombeta', 'hosana', 'celebr', 'ressusc', 'vivo', 'brilha', 'brilhar', 'fogo', 'adora', 'adorar', 'bondade', 'maravilhoso', 'vida', 'milagre', 'sinal']],
  ['kingdom', ['rei', 'rainha', 'reino', 'trono', 'coroa', 'cidade', 'jerusalém', 'jerusalem', 'templo', 'palácio', 'palacio', 'sacerdote', 'apocalipse', 'jericó', 'jerico', 'jesus', 'salvador', 'nasceu', 'nascimento', 'belém', 'belem', 'cruz', 'ceia', 'senhor']]
];

const defaults = {
  'genesis.js': 'garden',
  'exodo-deuteronomio.js': 'journey',
  'levitico.js': 'word',
  'numeros.js': 'journey',
  'josue.js': 'courage',
  'juizes.js': 'courage',
  'rute-ester-canticos.js': 'family',
  '1-samuel.js': 'courage',
  '2-samuel.js': 'kingdom',
  '1-reis.js': 'kingdom',
  '2-reis.js': 'kingdom',
  'esdras-neemias.js': 'word',
  'jo.js': 'prayer',
  'salmos.js': 'prayer',
  'index.js': 'word',
  'eclesiastes.js': 'word',
  'isaias.js': 'promise',
  'jeremias-lamentacoes.js': 'prayer',
  'ezequiel.js': 'promise',
  'daniel.js': 'courage',
  'oseias.js': 'promise',
  'joel-amos.js': 'promise',
  'profetas-menores-2.js': 'promise',
  'zacarias-malaquias.js': 'kingdom',
  'sinoticos.js': 'celebration',
  'joao.js': 'celebration',
  'atos.js': 'journey',
  'romanos.js': 'promise',
  '1-corintios.js': 'family',
  '2-corintios.js': 'promise',
  'galatas-efesios.js': 'courage',
  'filipenses-colossenses.js': 'family',
  'tessalonicenses.js': 'promise',
  'timoteo.js': 'word',
  'tito-filemom-judas.js': 'word',
  'hebreus.js': 'word',
  'pedro.js': 'promise',
  'apocalipse.js': 'kingdom'
};

const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const escapeXml = (value) => String(value).replace(/[<>&'"]/g, (character) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[character]));
const hash = (value) => [...value].reduce((total, character) => ((total * 33) ^ character.charCodeAt(0)) >>> 0, 5381);
const number = (seed, maximum) => (seed >>> 0) % maximum;
const drawingAttributes = (extra = '') => extra || line;
const circle = (centerX, centerY, radius, fill, extra = '') => `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="${fill}" ${drawingAttributes(extra)}/>`;
const ellipse = (centerX, centerY, radiusX, radiusY, fill, extra = '') => `<ellipse cx="${centerX}" cy="${centerY}" rx="${radiusX}" ry="${radiusY}" fill="${fill}" ${drawingAttributes(extra)}/>`;
const rectangle = (x, y, width, height, radius, fill, extra = '') => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" ${drawingAttributes(extra)}/>`;
const segment = (x1, y1, x2, y2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" fill="none" ${drawingAttributes(extra)}/>`;
const shape = (pathData, fill, extra = '') => `<path d="${pathData}" fill="${fill}" ${drawingAttributes(extra)}/>`;

function drawCloud(centerX, centerY, scale, fill) {
  return `<path d="M${centerX - 35 * scale} ${centerY + 12 * scale} Q${centerX - 50 * scale} ${centerY - 18 * scale} ${centerX - 20 * scale} ${centerY - 17 * scale} Q${centerX - 4 * scale} ${centerY - 48 * scale} ${centerX + 19 * scale} ${centerY - 18 * scale} Q${centerX + 52 * scale} ${centerY - 25 * scale} ${centerX + 43 * scale} ${centerY + 12 * scale}Z" fill="${fill}" ${line}/>`;
}

function drawSun(centerX, centerY, scale, color) {
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4;
    const startX = centerX + Math.cos(angle) * 28 * scale;
    const startY = centerY + Math.sin(angle) * 28 * scale;
    const endX = centerX + Math.cos(angle) * 43 * scale;
    const endY = centerY + Math.sin(angle) * 43 * scale;
    return segment(startX, startY, endX, endY, `stroke="${color}" stroke-width="7"`);
  }).join('');
  return rays + circle(centerX, centerY, 23 * scale, color);
}

function drawTree(centerX, groundY, scale, leafColor, fruitColor = '#ff6871') {
  return rectangle(centerX - 9 * scale, groundY - 58 * scale, 18 * scale, 60 * scale, 6 * scale, '#a8663b') +
    circle(centerX - 24 * scale, groundY - 68 * scale, 27 * scale, leafColor) +
    circle(centerX + 18 * scale, groundY - 72 * scale, 30 * scale, leafColor) +
    circle(centerX, groundY - 94 * scale, 32 * scale, leafColor) +
    circle(centerX - 11 * scale, groundY - 96 * scale, 6 * scale, fruitColor) +
    circle(centerX + 18 * scale, groundY - 78 * scale, 6 * scale, fruitColor);
}

function drawPerson(centerX, baseY, scale, shirt, skin, pose = 'open', hair = '#70452f') {
  const headY = baseY - 86 * scale;
  const bodyY = baseY - 55 * scale;
  const armHeight = pose === 'pray' ? baseY - 71 * scale : baseY - 48 * scale;
  const arms = pose === 'pray'
    ? segment(centerX - 17 * scale, armHeight, centerX, baseY - 67 * scale) + segment(centerX + 17 * scale, armHeight, centerX, baseY - 67 * scale)
    : segment(centerX - 19 * scale, bodyY + 10 * scale, centerX - 41 * scale, armHeight) + segment(centerX + 19 * scale, bodyY + 10 * scale, centerX + 41 * scale, armHeight);
  return circle(centerX, headY, 24 * scale, skin) +
    shape(`M${centerX - 24 * scale} ${headY - 8 * scale} Q${centerX} ${headY - 38 * scale} ${centerX + 24 * scale} ${headY - 8 * scale} Q${centerX + 12 * scale} ${headY - 2 * scale} ${centerX - 24 * scale} ${headY - 8 * scale}Z`, hair) +
    shape(`M${centerX - 25 * scale} ${bodyY} Q${centerX} ${bodyY - 24 * scale} ${centerX + 25 * scale} ${bodyY} L${centerX + 19 * scale} ${baseY} L${centerX - 19 * scale} ${baseY}Z`, shirt) +
    arms + segment(centerX - 9 * scale, baseY, centerX - 14 * scale, baseY + 24 * scale) + segment(centerX + 9 * scale, baseY, centerX + 14 * scale, baseY + 24 * scale) +
    circle(centerX - 8 * scale, headY - 2 * scale, 2.5 * scale, '#1e2733', 'stroke="none"') + circle(centerX + 8 * scale, headY - 2 * scale, 2.5 * scale, '#1e2733', 'stroke="none"') +
    shape(`M${centerX - 7 * scale} ${headY + 9 * scale} Q${centerX} ${headY + 16 * scale} ${centerX + 7 * scale} ${headY + 9 * scale}`, 'none', 'stroke="#1e2733" stroke-width="3"');
}

function drawAnimal(centerX, baseY, scale, kind, bodyColor = '#f7c66b') {
  const headX = centerX + 28 * scale;
  const headY = baseY - 43 * scale;
  const mane = kind === 'lion' ? circle(headX, headY, 28 * scale, '#e8893f') : '';
  const ears = kind === 'sheep' ? circle(headX - 18 * scale, headY - 15 * scale, 11 * scale, '#fff9ec') + circle(headX + 18 * scale, headY - 15 * scale, 11 * scale, '#fff9ec') : '';
  return ellipse(centerX, baseY - 28 * scale, 49 * scale, 27 * scale, kind === 'sheep' ? '#fff9ec' : bodyColor) +
    mane + circle(headX, headY, 22 * scale, kind === 'lion' ? '#f7c66b' : bodyColor) + ears +
    segment(centerX - 26 * scale, baseY - 6 * scale, centerX - 26 * scale, baseY + 18 * scale) + segment(centerX + 8 * scale, baseY - 6 * scale, centerX + 8 * scale, baseY + 18 * scale) +
    circle(headX - 7 * scale, headY - 4 * scale, 2.5 * scale, '#1e2733', 'stroke="none"') + circle(headX + 7 * scale, headY - 4 * scale, 2.5 * scale, '#1e2733', 'stroke="none"') +
    circle(headX, headY + 7 * scale, 4 * scale, '#1e2733', 'stroke="none"');
}

function drawRainbow(centerX, baseY, scale) {
  const colors = ['#ff665f', '#ffb83d', '#f4da43', '#6bc75b', '#5fc8ee', '#8d73dd'];
  return colors.map((color, index) => `<path d="M${centerX - (78 - index * 10) * scale} ${baseY} A${(78 - index * 10) * scale} ${(78 - index * 10) * scale} 0 0 1 ${centerX + (78 - index * 10) * scale} ${baseY}" fill="none" stroke="${color}" stroke-width="${9 * scale}"/>`).join('');
}

function drawBook(centerX, centerY, scale, cover) {
  return shape(`M${centerX} ${centerY + 36 * scale} Q${centerX - 48 * scale} ${centerY + 20 * scale} ${centerX - 62 * scale} ${centerY + 35 * scale} L${centerX - 56 * scale} ${centerY - 43 * scale} Q${centerX - 34 * scale} ${centerY - 56 * scale} ${centerX} ${centerY - 39 * scale}Z`, '#fff4d8') +
    shape(`M${centerX} ${centerY + 36 * scale} Q${centerX + 48 * scale} ${centerY + 20 * scale} ${centerX + 62 * scale} ${centerY + 35 * scale} L${centerX + 56 * scale} ${centerY - 43 * scale} Q${centerX + 34 * scale} ${centerY - 56 * scale} ${centerX} ${centerY - 39 * scale}Z`, '#fff4d8') +
    segment(centerX, centerY - 38 * scale, centerX, centerY + 34 * scale) + segment(centerX - 39 * scale, centerY - 20 * scale, centerX - 12 * scale, centerY - 23 * scale, `stroke="${cover}" stroke-width="4"`) + segment(centerX + 12 * scale, centerY - 23 * scale, centerX + 39 * scale, centerY - 20 * scale, `stroke="${cover}" stroke-width="4"`) +
    segment(centerX - 40 * scale, centerY - 3 * scale, centerX - 12 * scale, centerY - 6 * scale, `stroke="${cover}" stroke-width="4"`) + segment(centerX + 12 * scale, centerY - 6 * scale, centerX + 40 * scale, centerY - 3 * scale, `stroke="${cover}" stroke-width="4"`);
}

function drawShield(centerX, centerY, scale, fill) {
  return shape(`M${centerX} ${centerY - 48 * scale} L${centerX + 42 * scale} ${centerY - 30 * scale} L${centerX + 34 * scale} ${centerY + 27 * scale} Q${centerX} ${centerY + 62 * scale} ${centerX - 34 * scale} ${centerY + 27 * scale} L${centerX - 42 * scale} ${centerY - 30 * scale}Z`, fill) +
    shape(`M${centerX} ${centerY - 25 * scale} L${centerX + 6 * scale} ${centerY - 7 * scale} L${centerX + 25 * scale} ${centerY - 7 * scale} L${centerX + 10 * scale} ${centerY + 5 * scale} L${centerX + 16 * scale} ${centerY + 24 * scale} L${centerX} ${centerY + 12 * scale} L${centerX - 16 * scale} ${centerY + 24 * scale} L${centerX - 10 * scale} ${centerY + 5 * scale} L${centerX - 25 * scale} ${centerY - 7 * scale} L${centerX - 6 * scale} ${centerY - 7 * scale}Z`, '#fff6c9', 'stroke="none"');
}

function drawCrown(centerX, centerY, scale, fill) {
  return shape(`M${centerX - 55 * scale} ${centerY + 32 * scale} L${centerX - 45 * scale} ${centerY - 25 * scale} L${centerX - 18 * scale} ${centerY - 2 * scale} L${centerX} ${centerY - 35 * scale} L${centerX + 19 * scale} ${centerY - 2 * scale} L${centerX + 46 * scale} ${centerY - 25 * scale} L${centerX + 56 * scale} ${centerY + 32 * scale}Z`, fill) + rectangle(centerX - 55 * scale, centerY + 22 * scale, 111 * scale, 19 * scale, 7 * scale, '#f9c83d');
}

function drawHouse(centerX, groundY, scale, wallColor) {
  return shape(`M${centerX - 48 * scale} ${groundY} L${centerX - 48 * scale} ${groundY - 60 * scale} L${centerX} ${groundY - 100 * scale} L${centerX + 48 * scale} ${groundY - 60 * scale} L${centerX + 48 * scale} ${groundY}Z`, wallColor) +
    rectangle(centerX - 12 * scale, groundY - 40 * scale, 24 * scale, 40 * scale, 4 * scale, '#9d6542') + circle(centerX + 27 * scale, groundY - 56 * scale, 7 * scale, '#6cc7e8');
}

function drawHeart(centerX, centerY, scale, fill) {
  return shape(`M${centerX} ${centerY + 44 * scale} C${centerX - 72 * scale} ${centerY - 2 * scale} ${centerX - 50 * scale} ${centerY - 48 * scale} ${centerX - 20 * scale} ${centerY - 30 * scale} C${centerX - 7 * scale} ${centerY - 58 * scale} ${centerX + 7 * scale} ${centerY - 58 * scale} ${centerX + 20 * scale} ${centerY - 30 * scale} C${centerX + 50 * scale} ${centerY - 48 * scale} ${centerX + 72 * scale} ${centerY - 2 * scale} ${centerX} ${centerY + 44 * scale}Z`, fill);
}

function drawWater(baseY, scale, color) {
  return shape(`M0 ${baseY} Q${45 * scale} ${baseY - 25 * scale} ${90 * scale} ${baseY} T${180 * scale} ${baseY} T${270 * scale} ${baseY} T${360 * scale} ${baseY} L360 360 L0 360Z`, color) +
    shape(`M0 ${baseY + 18 * scale} Q${45 * scale} ${baseY - 7 * scale} ${90 * scale} ${baseY + 18 * scale} T${180 * scale} ${baseY + 18 * scale} T${270 * scale} ${baseY + 18 * scale} T${360 * scale} ${baseY + 18 * scale}`, 'none', 'stroke="#ffffff" stroke-width="7"');
}

function drawArk(centerX, centerY, scale, fill) {
  return shape(`M${centerX - 72 * scale} ${centerY + 20 * scale} Q${centerX} ${centerY + 55 * scale} ${centerX + 72 * scale} ${centerY + 20 * scale} L${centerX + 57 * scale} ${centerY - 30 * scale} L${centerX - 57 * scale} ${centerY - 30 * scale}Z`, fill) +
    rectangle(centerX - 48 * scale, centerY - 43 * scale, 96 * scale, 14 * scale, 5 * scale, '#c7783c') +
    drawAnimal(centerX - 26 * scale, centerY - 32 * scale, .34 * scale, 'sheep') + drawAnimal(centerX + 22 * scale, centerY - 32 * scale, .34 * scale, 'lion');
}

function drawTrumpet(centerX, centerY, scale, fill) {
  return segment(centerX - 56 * scale, centerY, centerX + 34 * scale, centerY, `stroke="${fill}" stroke-width="16"`) +
    segment(centerX - 38 * scale, centerY - 18 * scale, centerX - 38 * scale, centerY + 18 * scale, `stroke="${fill}" stroke-width="7"`) +
    shape(`M${centerX + 32 * scale} ${centerY - 26 * scale} L${centerX + 66 * scale} ${centerY - 39 * scale} L${centerX + 66 * scale} ${centerY + 39 * scale} L${centerX + 32 * scale} ${centerY + 26 * scale}Z`, fill);
}

function drawCity(centerX, groundY, scale, fill) {
  return rectangle(centerX - 82 * scale, groundY - 54 * scale, 164 * scale, 54 * scale, 5 * scale, fill) +
    rectangle(centerX - 62 * scale, groundY - 98 * scale, 34 * scale, 44 * scale, 3 * scale, fill) +
    rectangle(centerX + 28 * scale, groundY - 116 * scale, 38 * scale, 62 * scale, 3 * scale, fill) +
    rectangle(centerX - 10 * scale, groundY - 78 * scale, 20 * scale, 78 * scale, 3 * scale, fill) +
    rectangle(centerX - 9 * scale, groundY - 31 * scale, 18 * scale, 31 * scale, 3 * scale, '#f5c45b', 'stroke="none"');
}

function drawFlame(centerX, centerY, scale, fill) {
  return shape(`M${centerX} ${centerY + 55 * scale} C${centerX - 48 * scale} ${centerY + 28 * scale} ${centerX - 25 * scale} ${centerY - 18 * scale} ${centerX - 5 * scale} ${centerY - 52 * scale} C${centerX + 36 * scale} ${centerY - 18 * scale} ${centerX + 50 * scale} ${centerY + 15 * scale} ${centerX} ${centerY + 55 * scale}Z`, fill) +
    shape(`M${centerX} ${centerY + 32 * scale} C${centerX - 20 * scale} ${centerY + 12 * scale} ${centerX - 8 * scale} ${centerY - 5 * scale} ${centerX + 3 * scale} ${centerY - 23 * scale} C${centerX + 23 * scale} ${centerY - 3 * scale} ${centerX + 22 * scale} ${centerY + 14 * scale} ${centerX} ${centerY + 32 * scale}Z`, '#fff0a8', 'stroke="none"');
}

function drawScene(scene, seed, palette) {
  const [sky, cloud, green, yellow, accent] = palette;
  const offset = number(seed, 24) - 12;
  const personSkin = ['#ffd0a5', '#f2b886', '#d99568'][number(seed >>> 3, 3)];
  const personShirt = ['#f36d72', '#6c9fea', '#f3b83f', '#b17ce5'][number(seed >>> 6, 4)];
  const secondary = ['star', 'flower', 'heart', 'leaf'][number(seed >> 9, 4)];
  let art = '';

  if (scene === 'creation') art = drawSun(78 + offset, 70, .9, yellow) + drawTree(245, 264, .9, green) + drawAnimal(92, 261, .62, 'elephant', '#b8c2c9') + drawAnimal(181, 263, .54, 'lion') + drawCloud(275, 58, .7, cloud);
  if (scene === 'garden') art = drawTree(182 + offset, 252, 1.1, green) + drawPerson(115, 288, .78, personShirt, personSkin, 'open') + drawPerson(232, 288, .78, '#f39aac', personSkin, 'open', '#8f583f') + drawHeart(178, 90, .28, accent);
  if (scene === 'promise') art = drawRainbow(180, 204, .92) + drawCloud(74, 80, .7, cloud) + drawCloud(286, 92, .7, cloud) + drawScroll(180, 270, .58, '#e8b45d') + drawSun(86, 68, .58, yellow);
  if (scene === 'water') art = drawWater(240, 1, '#4cbae9') + drawArk(180, 206, .95, accent) + drawCloud(72, 63, .68, cloud) + drawCloud(286, 72, .65, cloud) + drawFish(75, 202, .55, yellow);
  if (scene === 'prayer') art = drawTree(274, 259, .76, green) + drawPerson(178 + offset, 292, .9, personShirt, personSkin, 'pray') + drawSun(105, 74, .6, yellow) + drawHeart(178, 119, .22, accent);
  if (scene === 'word') art = drawTree(75, 270, .66, green) + drawBook(180, 220, 1.05, accent) + drawSun(180, 74, .65, yellow) + drawScroll(276, 255, .48, '#e8b45d');
  if (scene === 'courage') art = drawMountains(180, 210, .9, '#8279a8') + drawPerson(112 + offset, 286, .9, personShirt, personSkin, 'open') + drawShield(242, 236, .8, accent) + drawSun(76, 68, .55, yellow);
  if (scene === 'family') art = drawHouse(180, 277, .92, '#f5c66e') + drawPerson(112, 293, .62, '#ef7078', personSkin, 'open') + drawPerson(180, 293, .68, '#6d9ee8', personSkin, 'open') + drawPerson(249, 293, .58, '#f0b44c', personSkin, 'open') + drawHeart(180, 77, .23, accent);
  if (scene === 'shepherd') art = drawTree(72, 266, .6, green) + drawPerson(175, 287, .86, '#e87872', personSkin, 'open') + drawAnimal(258, 278, .65, 'sheep') + drawCloud(278, 62, .65, cloud);
  if (scene === 'journey') art = drawMountains(180, 205, .9, '#d59c62') + drawPath(180, 215, '#f1ce78') + drawPerson(118, 292, .62, '#6e9fe5', personSkin, 'open') + drawPerson(178, 292, .78, '#ea766d', personSkin, 'open') + drawPerson(236, 292, .54, '#f2b74e', personSkin, 'open') + drawSun(70, 71, .58, yellow);
  if (scene === 'celebration') art = drawSun(84, 70, .6, yellow) + drawTrumpet(175 + offset, 195, .9, yellow) + drawPerson(115, 292, .62, '#6d9ee8', personSkin, 'open') + drawPerson(246, 292, .62, '#ef7078', personSkin, 'open') + drawHeart(180, 90, .21, accent);
  if (scene === 'kingdom') art = drawCity(180, 270, .9, '#f1bd51') + drawCrown(180, 92, .85, yellow) + drawPath(180, 269, '#f4d884') + drawCloud(67, 83, .6, cloud) + drawCloud(294, 82, .62, cloud);

  const decorations = [
    secondary === 'star' ? drawStar(54 + number(seed, 26), 118 + number(seed >> 4, 48), .28, yellow) : '',
    secondary === 'flower' ? drawFlower(55 + number(seed, 28), 286, .35, accent) : '',
    secondary === 'heart' ? drawHeart(305, 146 + number(seed >> 5, 35), .18, accent) : '',
    secondary === 'leaf' ? drawLeaf(318, 280, .35, green) : ''
  ].join('');
  return `<rect width="360" height="360" fill="${sky}"/>${drawCloud(70 + offset, 45, .62, cloud)}${drawCloud(294 - offset, 52, .52, cloud)}${art}${decorations}<rect x="8" y="8" width="344" height="344" rx="46" fill="none" ${line}/>`;
}

function drawStar(centerX, centerY, scale, fill) {
  return shape(`M${centerX} ${centerY - 26 * scale} L${centerX + 8 * scale} ${centerY - 8 * scale} L${centerX + 27 * scale} ${centerY - 8 * scale} L${centerX + 12 * scale} ${centerY + 4 * scale} L${centerX + 18 * scale} ${centerY + 24 * scale} L${centerX} ${centerY + 12 * scale} L${centerX - 18 * scale} ${centerY + 24 * scale} L${centerX - 12 * scale} ${centerY + 4 * scale} L${centerX - 27 * scale} ${centerY - 8 * scale} L${centerX - 8 * scale} ${centerY - 8 * scale}Z`, fill);
}

function drawFlower(centerX, centerY, scale, fill) {
  return circle(centerX, centerY, 8 * scale, '#f6d04e') + circle(centerX - 11 * scale, centerY, 10 * scale, fill) + circle(centerX + 11 * scale, centerY, 10 * scale, fill) + circle(centerX, centerY - 11 * scale, 10 * scale, fill) + circle(centerX, centerY + 11 * scale, 10 * scale, fill);
}

function drawLeaf(centerX, centerY, scale, fill) {
  return shape(`M${centerX} ${centerY} Q${centerX - 38 * scale} ${centerY - 30 * scale} ${centerX - 17 * scale} ${centerY + 20 * scale} Q${centerX + 8 * scale} ${centerY + 38 * scale} ${centerX} ${centerY}Z`, fill);
}

function drawScroll(centerX, centerY, scale, fill) {
  return shape(`M${centerX - 57 * scale} ${centerY - 31 * scale} Q${centerX - 72 * scale} ${centerY} ${centerX - 57 * scale} ${centerY + 31 * scale} L${centerX + 54 * scale} ${centerY + 31 * scale} L${centerX + 54 * scale} ${centerY - 31 * scale}Z`, fill) + segment(centerX - 27 * scale, centerY - 10 * scale, centerX + 27 * scale, centerY - 10 * scale, 'stroke="#8a5b38" stroke-width="4"') + segment(centerX - 27 * scale, centerY + 7 * scale, centerX + 14 * scale, centerY + 7 * scale, 'stroke="#8a5b38" stroke-width="4"');
}

function drawFish(centerX, centerY, scale, fill) {
  return ellipse(centerX, centerY, 43 * scale, 25 * scale, fill) + shape(`M${centerX - 38 * scale} ${centerY} L${centerX - 69 * scale} ${centerY - 23 * scale} L${centerX - 69 * scale} ${centerY + 23 * scale}Z`, fill) + circle(centerX + 16 * scale, centerY - 5 * scale, 3 * scale, '#1e2733', 'stroke="none"');
}

function drawMountains(centerX, baseY, scale, fill) {
  return shape(`M0 ${baseY + 64 * scale} L${centerX - 85 * scale} ${baseY - 20 * scale} L${centerX - 22 * scale} ${baseY + 32 * scale} L${centerX + 54 * scale} ${baseY - 73 * scale} L360 ${baseY + 56 * scale} L360 360 L0 360Z`, fill) + shape(`M0 ${baseY + 89 * scale} L${centerX - 38 * scale} ${baseY + 20 * scale} L${centerX + 42 * scale} ${baseY - 17 * scale} L360 ${baseY + 62 * scale} L360 360 L0 360Z`, '#6eb45b');
}

function drawPath(centerX, topY, fill) {
  return shape(`M${centerX - 13} ${topY} Q${centerX - 45} ${topY + 56} ${centerX - 68} 360 L${centerX + 68} 360 Q${centerX + 45} ${topY + 56} ${centerX + 13} ${topY}Z`, fill, 'stroke="none"');
}

function chooseScene(title, file) {
  const normalizedTitle = normalize(title);
  let bestScene = defaults[file] || 'family';
  let bestScore = 0;
  for (const [scene, words] of sceneRules) {
    const score = words.reduce((total, word) => total + (normalizedTitle.includes(normalize(word)) ? (word.includes(' ') ? 4 : 1) : 0), 0);
    if (score > bestScore) {
      bestScene = scene;
      bestScore = score;
    }
  }
  return bestScene;
}

function renderArt(title, file, day) {
  const seed = hash(`${file}:${day}:${title}`);
  const palette = palettes[number(seed, palettes.length)];
  const scene = chooseScene(title, file);
  const label = escapeXml(`${title}, dia ${day}`);
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360" role="img" aria-label="${label}" data-seed="${seed}"><title>${label}</title>${drawScene(scene, seed, palette)}</svg>`;
}

fs.mkdirSync(artDir, { recursive: true });
let totalDays = 0;
const sceneCounts = {};

for (const file of fs.readdirSync(dataDir).filter((name) => name.endsWith('.js')).sort()) {
  const filename = path.join(dataDir, file);
  const source = fs.readFileSync(filename, 'utf8');
  let replaced = 0;
  const updated = source.replace(/(\n  \{\n   "day": (\d+),\n)   "image": "([^"]+)",\n(   "title": "([^"]+)",)/g, (match, prefix, day, current, suffix, title) => {
    // Dias com ilustração própria (fora de individual/) não são regerados
    if (!current.startsWith('img/kids/dias/individual/')) { replaced += 1; return match; }
    const stem = file.replace(/\.js$/, '');
    const name = `${stem}-${String(day).padStart(2, '0')}.svg`;
    const relativeImage = `img/kids/dias/individual/${name}`;
    const scene = chooseScene(title, file);
    fs.writeFileSync(path.join(artDir, name), renderArt(title, file, day));
    sceneCounts[scene] = (sceneCounts[scene] || 0) + 1;
    replaced += 1;
    totalDays += 1;
    return `${prefix}   "image": "${relativeImage}",\n${suffix}`;
  });
  const expected = (source.match(/\n   "image": "[^"]+",\n(?=   "title":)/g) || []).length;
  if (replaced !== expected) throw new Error(`${file}: ${replaced}/${expected} dias atualizados`);
  fs.writeFileSync(filename, updated);
}

console.log(`dias: ${totalDays}`);
console.log(`artes: ${Object.keys(sceneCounts).length} cenas-base`);
console.log(sceneCounts);
