// Chaque texte tr`…` (JS) ou T($"…") (moteur C#) a sa traduction dans i18n/en.json, avec les mêmes {0}, {1}… ; pas de traduction orpheline.
// --write : réécrit en.json dans l'ordre du code, textes manquants à "" (à traduire), orphelins retirés.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { catalogFile } from '../core/i18n.mjs';

const root = join(import.meta.dirname, '..');
const sources = execSync('git ls-files -co --exclude-standard cli core components validators engine/fx/index.mjs engine/fx/*.cs', { cwd: root, encoding: 'utf8' })
  .split('\n').filter((f) => /\.(mjs|cs)$/.test(f) && !/(-test|\/test)\.mjs$|fixtures|i18n\.(mjs|cs)$/i.test(f));

// Fin d'une expression ${…} commencée en i (après « ${ ») : accolades, chaînes et gabarits imbriqués
function skipExpression(src, i) {
  for (let depth = 1; i < src.length; i++) {
    const c = src[i];
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i + 1;
    else if (c === '\'' || c === '"') {
      for (i++; src[i] !== c; i++) if (src[i] === '\\') i++;
    } else if (c === '`') i = readTemplate(src, i + 1).end - 1;
  }
  throw new Error('expression non fermée');
}

// Gabarit commencé en i (après le `) : { parts (texte brut entre les ${}), end }
function readTemplate(src, i) {
  const parts = [''];
  for (; src[i] !== '`'; i++) {
    if (src[i] === '\\') parts[parts.length - 1] += src[i] + src[++i];
    else if (src[i] === '$' && src[i + 1] === '{') {
      i = skipExpression(src, i + 2) - 1;
      parts.push('');
    } else parts[parts.length - 1] += src[i];
  }
  return { parts, end: i + 1 };
}

const cooked = (raw) => new Function(`return \`${raw}\`;`)();
const jsKey = (src, i) => readTemplate(src, i).parts.map(cooked).reduce((k, s, n) => k + `{${n - 1}}` + s);

// Chaîne interpolée C# commencée en i (après $") : clé au format de FormattableString.Format ({0}, {1}… ; {{ et }} gardés)
function csKey(src, i) {
  let key = '';
  let hole = 0;
  for (; src[i] !== '"'; i++) {
    if (src[i] === '\\') key += JSON.parse(`"${src[i] + src[++i]}"`);
    else if (src.startsWith('{{', i) || src.startsWith('}}', i)) key += src[i] + src[++i];
    else if (src[i] === '{') {
      for (let depth = 1; depth;) {
        i++;
        if (src[i] === '"') for (i++; src[i] !== '"'; i++) { if (src[i] === '\\') i++; }
        else if (src[i] === '{') depth++;
        else if (src[i] === '}') depth--;
      }
      key += `{${hole++}}`;
    } else key += src[i];
  }
  return key;
}

function keys() {
  const found = new Map();
  for (const f of sources) {
    const src = readFileSync(join(root, f), 'utf8');
    const calls = f.endsWith('.cs')
      ? [...src.matchAll(/(?<![\w.])T\(\$"/g)].map((m) => ({ at: m.index, key: csKey(src, m.index + 4) }))
      : [...src.matchAll(/(?<![\w$.])tr`/g)].map((m) => ({ at: m.index, key: jsKey(src, m.index + 3) }));
    for (const { at, key } of calls) if (!found.has(key)) found.set(key, `${f}:${src.slice(0, at).split('\n').length}`);
  }
  return found;
}

const placeholders = (text) => [...text.matchAll(/\{(\d+)\}/g)].map((m) => m[1]).sort().join(',');

const found = keys();
const catalog = JSON.parse(readFileSync(catalogFile, 'utf8'));

if (process.argv.includes('--write')) {
  const next = Object.fromEntries([...found.keys()].map((k) => [k, catalog[k] ?? '']));
  writeFileSync(catalogFile, JSON.stringify(next, null, 2) + '\n');
  console.log(`${found.size} textes, ${Object.values(next).filter((v) => !v).length} à traduire.`);
} else {
  const problems = [];
  for (const [key, where] of found) {
    if (!catalog[key]) problems.push(`${where} : sans traduction : ${JSON.stringify(key)}`);
    else if (placeholders(key) !== placeholders(catalog[key])) problems.push(`${where} : {n} différents : ${JSON.stringify(catalog[key])}`);
  }
  for (const key of Object.keys(catalog)) if (!found.has(key)) problems.push(`en.json : traduction orpheline : ${JSON.stringify(key)}`);
  if (problems.length) {
    console.error(problems.slice(0, 30).join('\n') + (problems.length > 30 ? `\n… et ${problems.length - 30} autre(s)` : ''));
    console.error('`node scripts/i18n-test.mjs --write` met en.json à jour (textes à traduire vides).');
    process.exit(1);
  }
  console.log(`ok : ${found.size} textes traduits`);
}
