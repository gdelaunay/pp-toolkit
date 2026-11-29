// Contenu des sources canvas (*.pa.yaml), d'après le catalogue reference/controls/ : contrôle connu, Variant et Layout,
// propriétés existantes pour le contrôle (selon sa variante et son conteneur), propriétés en lecture seule, valeurs d'enum,
// imbrication. La structure est vérifiée par pa-yaml-schema ; les formules ne sont pas analysées.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMap, isSeq } from 'yaml';
import { parseYaml } from '../../core/yaml-schema.mjs';
import { catalogPath } from '../../engine/fx/index.mjs';
import { tr } from '../../core/i18n.mjs';

const dir = join(import.meta.dirname, '../../reference/controls');
// Contrôles non décrits par le catalogue : composants, composants de code (PCF)
const UNCHECKED = new Set(['component', 'codecomponent']);

let catalog;
export function loadCatalog() {
  if (catalog) return catalog;
  // controls.json : livré en fichiers par le paquet Pp.Canvas (dist/) ; app-screen.json : embarqué, seule la copie du toolkit le lit
  const controls = JSON.parse(readFileSync(catalogPath('controls.json'), 'utf8'));
  const { App, Screen } = JSON.parse(readFileSync(join(dir, 'app-screen.json'), 'utf8'));
  catalog = { controls: new Map(Object.values(controls).map((c) => [c.name.toLowerCase(), c])), App, Screen };
  return catalog;
}

const keys = (obj) => Object.keys(obj ?? {});
const lower = (list) => new Set(list.map((s) => s.toLowerCase()));

// Valeur d'enum littérale : =Enum.Membre ou ='Enum.Nom'.Membre ; null pour toute autre formule
function enumLiteral(text) {
  const m = String(text).trim().match(/^=\s*(?:'([^']+)'|([A-Za-z][A-Za-z0-9]*))\.([A-Za-z][A-Za-z0-9]*)\s*$/);
  return m && { name: m[1] ?? m[2], member: m[3] };
}

// Propriétés de base d'une instance de composant, acceptées par Studio (OnSelect refusé)
const COMPONENT_BASE = ['X', 'Y', 'Width', 'Height', 'Visible', 'Fill'];

// Composants locaux de chaque app (dossier Src) : propriétés des instances, en écriture (entrées) ou en lecture seule (sorties)
function componentsOf(files) {
  const byApp = new Map();
  for (const file of files) {
    const app = file.replace(/[\\/]Src[\\/].*$/, '');
    if (!byApp.has(app)) byApp.set(app, new Map());
    let doc;
    try { ({ doc } = parseYaml(file)); } catch { continue; }
    const defs = !doc.errors.length && isMap(doc.contents) ? doc.contents.get('ComponentDefinitions', true) : undefined;
    for (const pair of isMap(defs) ? defs.items : []) {
      const inputs = Object.fromEntries(COMPONENT_BASE.map((p) => [p, {}]));
      const outputs = {};
      const custom = pair.value?.get?.('CustomProperties', true);
      for (const p of isMap(custom) ? custom.items : []) {
        const kind = p.value?.get?.('PropertyKind');
        (kind === 'Output' || kind === 'OutputFunction' ? outputs : inputs)[String(p.key?.value ?? p.key)] = {};
      }
      byApp.get(app).set(String(pair.key?.value ?? pair.key), { inputs, outputs });
    }
  }
  return (file) => byApp.get(file.replace(/[\\/]Src[\\/].*$/, '')) ?? new Map();
}

function checker(file, doc, lineCounter, components = new Map()) {
  const diagnostics = [];
  const lineOfNode = (node) => (node?.range ? lineCounter.linePos(node.range[0]).line : 1);
  const report = (node, rule, message, severity = 'error') => diagnostics.push({ file, line: lineOfNode(node), severity, rule, message });
  const pairs = (map) => (isMap(map) ? map.items : []);
  const scalar = (map, key) => {
    const v = isMap(map) ? map.get(key, true) : undefined;
    return v === undefined ? undefined : { node: v, value: v.value ?? v.toJSON?.() };
  };

  // Propriétés d'un élément : inputs autorisés (avec ceux de la variante et du conteneur), sorties en lecture seule
  function checkProperties(where, props, { inputs, outputs = {}, others = {} }) {
    for (const pair of pairs(props)) {
      const name = String(pair.key?.value ?? pair.key);
      const def = inputs[name];
      if (!def) {
        if (outputs[name]) report(pair.key, 'readonly', tr`${where} : propriété '${name}' en lecture seule`);
        else if (others[name]) report(pair.key, 'context', tr`${where} : propriété '${name}' ${others[name]}`, 'warning');
        else report(pair.key, 'property', tr`${where} : propriété '${name}' inconnue`);
        continue;
      }
      if (def.type !== 'Enum' || !def.values) continue;
      const literal = enumLiteral(pair.value?.value ?? '');
      if (literal && literal.name === def.enum && !def.values.includes(literal.member)) {
        report(pair.value, 'enum', tr`${where}.${name} : '${literal.member}' n'est pas une valeur de ${def.enum} (${def.values.join(', ')})`);
      }
    }
  }

  // parent : { control, variant } du contrôle parent, null pour un écran
  function checkControl(name, node, parent) {
    const where = name;
    const type = scalar(node, 'Control');
    if (!type?.value) return;
    const typeName = String(type.value).replace(/@.*$/, '');
    const children = node.get('Children', true);
    if (UNCHECKED.has(typeName.toLowerCase())) return;
    // Instance d'un composant local : propriétés d'après sa définition (bibliothèque de composants : non vérifiée)
    if (typeName === 'CanvasComponent') {
      if (node.get('ComponentLibraryUniqueName')) return;
      const componentName = String(node.get('ComponentName') ?? '');
      const component = components.get(componentName);
      if (!component) report(type.node, 'component', tr`${where} : composant '${componentName}' introuvable dans l'app`, 'warning');
      else checkProperties(where, node.get('Properties', true), component);
      return;
    }
    const control = loadCatalog().controls.get(typeName.toLowerCase());
    if (!control) {
      report(type.node, 'control', tr`${where} : contrôle '${typeName}' inconnu du catalogue`, 'warning');
      return;
    }
    if (control.deprecated) report(type.node, 'deprecated', `${where} : ${control.deprecated}`, 'warning');

    // Variant et Layout
    const variant = scalar(node, 'Variant');
    if (control.variant) {
      if (!variant && control.variant.required) report(type.node, 'variant', tr`${where} : Variant obligatoire pour ${control.name} (${control.variant.values.join(', ')})`);
      if (variant && !control.variant.values.includes(variant.value)) {
        // Liste filtrée par Microsoft (« variantes attendues pour les agents ») : d'autres existent
        if (control.variant.filtered) report(variant.node, 'variant', tr`${where} : variante '${variant.value}' absente du catalogue (liste partielle : ${control.variant.values.join(', ')})`, 'warning');
        else report(variant.node, 'variant', tr`${where} : variante '${variant.value}' inconnue pour ${control.name} (${control.variant.values.join(', ')})`);
      }
    } else if (variant) {
      report(variant.node, 'variant', tr`${where} : ${control.name} n'a pas de variante`);
    }
    const layout = scalar(node, 'Layout');
    if (control.layout) {
      if (!layout && control.layout.required) report(type.node, 'layout', tr`${where} : Layout obligatoire pour ${control.name} (${control.layout.values.join(', ')})`);
      if (layout && !control.layout.values.includes(layout.value)) report(layout.node, 'layout', tr`${where} : Layout '${layout.value}' inconnu (${control.layout.values.join(', ')})`);
    } else if (layout) {
      report(layout.node, 'layout', tr`${where} : ${control.name} n'a pas de Layout`);
    }

    // Imbrication
    const nesting = control.nesting ?? {};
    const parentName = parent ? parent.control.name : 'Screen';
    if (nesting.parents && !lower(nesting.parents).has(parentName.toLowerCase())) {
      report(type.node, 'nesting', tr`${where} : ${control.name} ne peut pas être dans ${parentName} (parents possibles : ${nesting.parents.join(', ')})`);
    }
    if (parent?.control.nesting?.children && !lower(parent.control.nesting.children).has(control.name.toLowerCase())) {
      report(type.node, 'nesting', tr`${where} : ${parentName} n'accepte pas ${control.name} (enfants possibles : ${parent.control.nesting.children.join(', ')})`);
    }
    if (isSeq(children) && children.items.length && nesting.yamlChildren === false) {
      report(children, 'nesting', tr`${where} : ${control.name} ne peut pas avoir d'enfants`);
    }

    // Propriétés : celles du contrôle, de sa variante, et du conteneur parent (auto-layout ou grille)
    const variantInputs = (variant && control.variantInputs?.[variant.value]) ?? {};
    const parentVariant = parent?.variant;
    const inGroup = parent?.control.name === 'GroupContainer';
    const container = inGroup && parentVariant === 'AutoLayout' ? control.autoLayoutInputs
      : inGroup && parentVariant === 'GridLayout' ? control.gridLayoutInputs : {};
    const others = {};
    for (const p of keys(control.autoLayoutInputs)) others[p] = tr`réservée aux enfants d'un conteneur AutoLayout`;
    for (const p of keys(control.gridLayoutInputs)) others[p] ??= tr`réservée aux enfants d'un conteneur GridLayout`;
    for (const [v, props] of Object.entries(control.variantInputs ?? {})) for (const p of keys(props)) others[p] ??= tr`propre à d'autres variantes (ex. ${v})`;
    checkProperties(where, node.get('Properties', true), { inputs: { ...control.inputs, ...variantInputs, ...container }, outputs: control.outputs, others });

    checkChildren(children, { control, variant: variant?.value });
  }

  function checkChildren(children, parent) {
    if (!isSeq(children)) return;
    for (const item of children.items) for (const pair of pairs(item)) checkControl(String(pair.key?.value ?? pair.key), pair.value, parent);
  }

  return {
    diagnostics,
    run() {
      const { App, Screen } = loadCatalog();
      const root = doc.contents;
      const app = isMap(root) ? root.get('App', true) : undefined;
      if (isMap(app)) checkProperties('App', app.get('Properties', true), App);
      const screens = isMap(root) ? root.get('Screens', true) : undefined;
      for (const pair of pairs(screens)) {
        const name = String(pair.key?.value ?? pair.key);
        checkProperties(name, pair.value?.get?.('Properties', true), Screen);
        checkChildren(pair.value?.get?.('Children', true), null);
      }
      // Contrôles d'une définition de composant, vérifiés comme ceux d'un écran
      const definitions = isMap(root) ? root.get('ComponentDefinitions', true) : undefined;
      for (const pair of pairs(definitions)) checkChildren(pair.value?.get?.('Children', true), null);
      return diagnostics;
    },
  };
}

export default {
  id: 'pa-controls',
  description: tr`Sources canvas : contrôles, variantes, propriétés, enums et imbrication d'après reference/controls/`,
  match: (file) => file.endsWith('.pa.yaml'),
  run(files) {
    const components = componentsOf(files);
    return files.flatMap((file) => {
      const { doc, lineCounter } = parseYaml(file);
      // Erreurs de syntaxe : signalées par pa-yaml-schema
      if (doc.errors.length) return [];
      return checker(file, doc, lineCounter, components(file)).run();
    });
  },
};
