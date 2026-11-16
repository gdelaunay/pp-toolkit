// JSON avec positions : parseJson(text) → { value, pos } où pos.get('/a/0/b') = { line, col } du début de la valeur
// (pointeur JSON, '~' et '/' échappés). Lève une SyntaxError avec line et col si le texte est invalide.
import { tr } from './i18n.mjs';

export const pointer = (path, key) => `${path}/${String(key).replaceAll('~', '~0').replaceAll('/', '~1')}`;

export function parseJson(text) {
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  let line = 1;
  let lineStart = 0;
  const pos = new Map();

  const fail = (message) => {
    const err = new SyntaxError(message);
    Object.assign(err, { line, col: i - lineStart + 1 });
    throw err;
  };
  const ws = () => {
    for (; i < text.length; i++) {
      const c = text[i];
      if (c === '\n') { line++; lineStart = i + 1; } else if (c !== ' ' && c !== '\t' && c !== '\r') break;
    }
  };
  const expect = (c) => {
    if (text[i] !== c) fail(tr`'${c}' attendu`);
    i++;
  };

  function string() {
    expect('"');
    let s = '';
    for (;;) {
      const c = text[i++];
      if (c === undefined || c === '\n') fail(tr`chaîne non terminée`);
      if (c === '"') return s;
      if (c !== '\\') { s += c; continue; }
      const e = text[i++];
      if (e === 'u') { s += String.fromCharCode(parseInt(text.slice(i, i + 4), 16)); i += 4; } else s += { b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' }[e] ?? e;
    }
  }

  function value(path) {
    ws();
    pos.set(path, { line, col: i - lineStart + 1 });
    const c = text[i];
    if (c === '{') {
      i++;
      const obj = {};
      ws();
      if (text[i] === '}') { i++; return obj; }
      for (;;) {
        ws();
        const key = string();
        ws();
        expect(':');
        obj[key] = value(pointer(path, key));
        ws();
        if (text[i] === '}') { i++; return obj; }
        expect(',');
      }
    }
    if (c === '[') {
      i++;
      const arr = [];
      ws();
      if (text[i] === ']') { i++; return arr; }
      for (;;) {
        arr.push(value(pointer(path, arr.length)));
        ws();
        if (text[i] === ']') { i++; return arr; }
        expect(',');
      }
    }
    if (c === '"') return string();
    const m = /^(?:-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(text.slice(i, i + 64));
    if (!m) fail(tr`valeur JSON attendue`);
    i += m[0].length;
    return JSON.parse(m[0]);
  }

  const result = value('');
  ws();
  if (i < text.length) fail(tr`contenu après la fin du JSON`);
  return { value: result, pos };
}
