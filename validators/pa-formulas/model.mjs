// Règles de vérification d'une canvas app pour le moteur Power Fx (engine/fx, chargé par Pp.Canvas) : où vit chaque
// formule dans les fichiers sources (App.pa.yaml, écrans, composants, tests) — l'id est opaque pour le moteur, qui
// renvoie ses diagnostics en offsets relatifs au texte de la formule. Le modèle de l'app (types, symboles, sources)
// n'est plus construit ici : la lib le charge depuis le dossier (AppLoader).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMap, isScalar, isSeq } from 'yaml';
import { parseYaml } from '../../core/yaml-schema.mjs';
import { readProperties } from '../../core/canvas-settings.mjs';
import { tr } from '../../core/i18n.mjs';

const keyOf = (pair) => String(pair.key?.value ?? pair.key);
const pairs = (map) => (isMap(map) ? map.items : []);

// Position dans le fichier source de chaque ligne de la formule : texte de la valeur retrouvé ligne à ligne dans la source
function lineStarts(source, node, text) {
  const [from, to] = node.range;
  const raw = source.slice(from, to);
  const starts = [];
  let cursor = 0;
  for (const line of text.split('\n')) {
    const at = raw.indexOf(line, cursor);
    if (at < 0) break;
    starts.push(from + at);
    cursor = at + line.length;
  }
  return starts;
}

export class Rules {
  constructor(appDir) {
    this.appDir = appDir;
    this.rules = new Map(); // id → { file, screen, owner, property, text?, node, lineCounter, starts, prefix? }
  }

  static load(appDir) {
    const rules = new Rules(appDir);
    for (const file of walkSrc(appDir)) rules.addFile(file);
    rules.addTests();
    rules.powerFxV1 = powerFxV1(appDir);
    return rules;
  }

  // Règles pour le moteur : [{ id, screen, owner, property, text? }] — text : formule de test, hors modèle de la lib
  toJSON() {
    return [...this.rules].map(([id, r]) => ({ id, screen: r.screen ?? null, owner: r.owner, property: r.property,
      ...(r.test && { text: r.text }) }));
  }

  // Position (ligne, colonne) dans le fichier d'un décalage dans le texte de la formule
  position(id, offset) {
    const rule = this.rules.get(id);
    const prefix = rule.prefix ?? '=';
    const value = prefix + rule.text;
    const index = Math.min(offset + prefix.length, value.length);
    const before = value.slice(0, index).split('\n');
    const lineIndex = before.length - 1;
    const start = rule.starts[lineIndex];
    const at = start === null || start === undefined ? rule.node.range[0] : start + before[lineIndex].length;
    const { line, col } = rule.lineCounter.linePos(at);
    return { file: rule.file, line, col };
  }

  addFile(file) {
    const { doc, lineCounter } = parseYaml(file);
    // Validation : signalé par ailleurs (pp validate). Le moteur refuserait l'app de toute façon, loin de la cause
    if (doc.errors.length) return;
    const root = doc.contents;
    if (!isMap(root)) return;
    const ctx = { file, lineCounter, source: readFileSync(file, 'utf8') };

    const app = root.get('App', true);
    if (isMap(app)) this.add(ctx, 'App', null, app.get('Properties', true));
    for (const pair of pairs(root.get('Screens', true))) {
      const name = keyOf(pair);
      this.add(ctx, name, name, pair.value?.get?.('Properties', true));
      this.children(ctx, pair.value?.get?.('Children', true), { name, screen: name });
    }
    // Définition d'un composant : vérifiée comme un écran (son propre nom comme écran, comme la lib)
    for (const pair of pairs(root.get('ComponentDefinitions', true))) {
      const name = keyOf(pair);
      this.add(ctx, name, name, pair.value?.get?.('Properties', true));
      this.children(ctx, pair.value?.get?.('Children', true), { name, screen: name });
    }
  }

  // Tests Test Studio (tests/*.yaml, _app.yaml) : formules d'action hors modèle, sans symbole ni Self.
  // Étape : formule seule (scalaire) ou { Description, Formula } ; pas de '=' en tête
  addTests() {
    const dir = join(this.appDir, 'tests');
    if (!existsSync(dir)) return;
    const formula = (ctx, owner, property, node) => {
      if (!isScalar(node) || typeof node.value !== 'string' || !node.value.trim()) return;
      const id = String(this.rules.size);
      this.rules.set(id, { file: ctx.file, screen: null, owner, property, text: node.value, test: true, prefix: '', node, lineCounter: ctx.lineCounter,
        starts: lineStarts(ctx.source, node, node.value) });
    };
    for (const name of readdirSync(dir).filter((f) => f.endsWith('.yaml') && f !== '_runtime.yaml').sort()) {
      const file = join(dir, name);
      let parsed;
      try { parsed = parseYaml(file); } catch { continue; }
      const { doc, lineCounter } = parsed;
      if (doc.errors.length || !isMap(doc.contents)) continue;
      const ctx = { file, lineCounter, source: readFileSync(file, 'utf8') };
      if (name === '_app.yaml') {
        for (const pair of pairs(doc.contents)) formula(ctx, 'Tests', keyOf(pair), pair.value);
        continue;
      }
      const suite = doc.contents.get('Suite') ?? name;
      const cases = doc.contents.get('Cases', true);
      for (const c of isSeq(cases) ? cases.items : []) {
        if (!isMap(c)) continue;
        const steps = c.get('Steps', true);
        (isSeq(steps) ? steps.items : []).forEach((step, i) => {
          formula(ctx, `${suite} › ${c.get('Name')}`, tr`étape ${i + 1}`, isMap(step) ? step.get('Formula', true) : step);
        });
      }
    }
  }

  children(ctx, seq, parent) {
    if (!isSeq(seq)) return;
    for (const item of seq.items) for (const pair of pairs(item)) this.control(ctx, keyOf(pair), pair.value, parent);
  }

  control(ctx, name, node, parent) {
    if (!isMap(node)) return;
    this.add(ctx, name, parent.screen, node.get('Properties', true));
    this.children(ctx, node.get('Children', true), { name, screen: parent.screen });
  }

  add(ctx, owner, screen, properties) {
    for (const pair of pairs(properties)) {
      const node = pair.value;
      if (!isScalar(node) || typeof node.value !== 'string' || !node.value.startsWith('=')) continue;
      const property = keyOf(pair);
      const id = String(this.rules.size);
      this.rules.set(id, { file: ctx.file, screen, owner, property, text: node.value.slice(1), node, lineCounter: ctx.lineCounter,
        starts: lineStarts(ctx.source, node, node.value) });
    }
  }
}

function walkSrc(appDir) {
  const dir = join(appDir, 'Src');
  const files = [];
  const walk = (d) => {
    if (!existsSync(d)) return;
    for (const f of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (f.isDirectory()) walk(join(d, f.name));
      else if (f.name.endsWith('.pa.yaml')) files.push(join(d, f.name));
    }
  };
  walk(dir);
  return files;
}

// Version du langage de l'app : Power Fx 1.0 si l'indicateur powerfxv1 est activé, sinon mode compatibilité (défaut de Studio)
function powerFxV1(appDir) {
  const msapr = readdirSync(appDir).find((f) => f.endsWith('.msapr'));
  try {
    return msapr ? readProperties(join(appDir, msapr)).AppPreviewFlagsMap?.powerfxv1 === true : false;
  } catch {
    return false;
  }
}
