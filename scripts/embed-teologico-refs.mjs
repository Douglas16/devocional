#!/usr/bin/env node
/*
 * Modo Teológico: preenche, a partir de docs/nvi.json, o texto NVI de cada
 * referência em data/teologico/*.js — o versículo-âncora (verse.ref) e as
 * referências cruzadas de cada doutrina (refs: ['Romanos 8.28', ...]).
 * O texto é sempre relido da NVI, então pode ser executado de novo sem risco.
 *   node scripts/embed-teologico-refs.mjs data/teologico/daniel.js
 * Formatos aceitos: "Livro C.V", "Livro C.V-W", "Livro C.V-W,X" e "Livro C"
 * (para livros de um capítulo só, "Judas 9").
 * Também confere se cada topic existe em LectioMode.DOCTRINES.
 */
import fs from 'node:fs';
import vm from 'node:vm';

const BOOKS = {
  'Gênesis': 'gn', 'Êxodo': 'ex', 'Levítico': 'lv', 'Números': 'nm', 'Deuteronômio': 'dt', 'Josué': 'js', 'Juízes': 'jz', 'Rute': 'rt',
  '1 Samuel': '1sm', '2 Samuel': '2sm', '1 Reis': '1rs', '2 Reis': '2rs', '1 Crônicas': '1cr', '2 Crônicas': '2cr', 'Esdras': 'ed',
  'Neemias': 'ne', 'Ester': 'et', 'Jó': 'jó', 'Salmos': 'sl', 'Salmo': 'sl', 'Provérbios': 'pv', 'Eclesiastes': 'ec', 'Cânticos': 'ct',
  'Isaías': 'is', 'Jeremias': 'jr', 'Lamentações': 'lm', 'Ezequiel': 'ez', 'Daniel': 'dn', 'Oseias': 'os', 'Joel': 'jl', 'Amós': 'am',
  'Obadias': 'ob', 'Jonas': 'jn', 'Miqueias': 'mq', 'Miquéias': 'mq', 'Naum': 'na', 'Habacuque': 'hc', 'Sofonias': 'sf', 'Ageu': 'ag', 'Zacarias': 'zc',
  'Malaquias': 'ml', 'Mateus': 'mt', 'Marcos': 'mc', 'Lucas': 'lc', 'João': 'jo', 'Atos': 'atos', 'Romanos': 'rm', '1 Coríntios': '1co',
  '2 Coríntios': '2co', 'Gálatas': 'gl', 'Efésios': 'ef', 'Filipenses': 'fp', 'Colossenses': 'cl', '1 Tessalonicenses': '1ts',
  '2 Tessalonicenses': '2ts', '1 Timóteo': '1tm', '2 Timóteo': '2tm', 'Tito': 'tt', 'Filemom': 'fm', 'Hebreus': 'hb', 'Tiago': 'tg',
  '1 Pedro': '1pe', '2 Pedro': '2pe', '1 João': '1jo', '2 João': '2jo', '3 João': '3jo', 'Judas': 'jd', 'Apocalipse': 'ap'
};
const bible = JSON.parse(fs.readFileSync('docs/nvi.json', 'utf8').replace(/^﻿/, ''));
const byAbbrev = new Map(bible.map(b => [b.abbrev, b.chapters]));

const modeCtx = { window: {}, document: { dispatchEvent() {} }, CustomEvent: class {} };
vm.createContext(modeCtx);
vm.runInContext(fs.readFileSync('devotional-mode.js', 'utf8'), modeCtx);
const DOCTRINES = modeCtx.window.LectioMode.DOCTRINES;

const names = Object.keys(BOOKS).sort((a, b) => b.length - a.length);
function lookup(ref) {
  const name = names.find(n => ref.startsWith(n + ' '));
  if (!name) throw new Error(`livro desconhecido: "${ref}"`);
  const chapters = byAbbrev.get(BOOKS[name]);
  const rest = ref.slice(name.length + 1).trim();
  let m = rest.match(/^(\d+)\.(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)$/);
  let chapter, spec;
  if (m) { chapter = Number(m[1]); spec = m[2]; }
  else if (chapters.length === 1 && /^\d+(?:-\d+)?$/.test(rest)) { chapter = 1; spec = rest; }
  else throw new Error(`referência fora do formato: "${ref}"`);
  const verses = chapters[chapter - 1];
  if (!verses) throw new Error(`capítulo inexistente: "${ref}"`);
  const out = [];
  for (const part of spec.split(',')) {
    const [a, b = a] = part.split('-').map(Number);
    if (b < a) throw new Error(`intervalo invertido: "${ref}"`);
    for (let v = a; v <= b; v++) {
      if (!verses[v - 1]) throw new Error(`versículo inexistente: "${ref}" (v. ${v})`);
      out.push(verses[v - 1].trim());
    }
  }
  return out.join(' ');
}

function runFile(file) {
  const source = fs.readFileSync(file, 'utf8');
  const header = source.slice(0, source.indexOf('window.')).trimEnd();
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(source, ctx, { filename: file });
  const variable = Object.keys(ctx.window).find(k => Array.isArray(ctx.window[k]));
  if (!variable) throw new Error(`${file}: nenhum array de dias`);
  const days = ctx.window[variable];
  let count = 0;
  for (const day of days) {
    if (day.verse && day.verse.ref) { day.verse = { text: lookup(day.verse.ref), ref: day.verse.ref }; count++; }
    for (const d of day.doctrines || []) {
      if (!DOCTRINES[d.topic]) throw new Error(`${file} dia ${day.day}: topic desconhecido "${d.topic}"`);
      d.refs = (d.refs || []).map(r => {
        const ref = typeof r === 'string' ? r : r.ref;
        count++;
        return { ref, text: lookup(ref) };
      });
    }
  }
  fs.writeFileSync(file, `${header ? header + '\n' : ''}window.${variable} = ${JSON.stringify(days, null, 2)};\n`);
  console.log(`${file}: ${days.length} dias, ${count} referências preenchidas da NVI`);
}

const targets = process.argv.slice(2);
if (!targets.length) throw new Error('Informe pelo menos um arquivo data/teologico/*.js.');
targets.forEach(runFile);
