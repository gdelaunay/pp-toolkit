// Contrôles QA des sources canvas (*.pa.yaml), d'après _upstream/canvas-apps/references/QAChecks.md (identifiants QACHK-*) :
// pièges de mise en page et d'accessibilité que Studio compile sans rien dire. Seuls les contrôles qui se décident sur le YAML
// sont ici, en avertissements ; ceux qui demandent un jugement (lisibilité, budget de hauteur, intention) restent à l'IA.
// Déjà couverts ailleurs : QACHK-MISSING-FORMULA-PREFIX (schéma, pa-yaml-schema), QACHK-DUPLICATE-PROPERTY-KEY (syntaxe YAML),
// QACHK-ENUM-LITERAL et QACHK-MISSING-VARIANT (pa-controls).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMap, isSeq } from 'yaml';
import { parseYaml } from '../../core/yaml-schema.mjs';
import { catalogPath } from '../../engine/fx/index.mjs';
import { tr } from '../../core/i18n.mjs';

let catalog;
const controlsOf = () => (catalog ??= new Map(Object.values(JSON.parse(readFileSync(catalogPath('controls.json'), 'utf8'))).map((c) => [c.name, c])));

// --- Arbre des contrôles d'un fichier ---

// { name, type, variant, props: Map(nom → { text, node }), node, parent, children }
function controlTree(doc) {
  const screens = [];
  const pairs = (map) => (isMap(map) ? map.items : []);
  const build = (name, node, parent) => {
    const props = new Map(pairs(node.get?.('Properties', true)).map((p) => [String(p.key?.value ?? p.key), { text: String(p.value?.value ?? ''), node: p.key }]));
    const item = { name, type: String(node.get?.('Control') ?? '').replace(/@.*$/, ''), variant: node.get?.('Variant'), props, node: node.get?.('Control', true) ?? node, parent, children: [] };
    const children = node.get?.('Children', true);
    if (isSeq(children)) for (const c of children.items) for (const p of pairs(c)) item.children.push(build(String(p.key?.value ?? p.key), p.value, item));
    return item;
  };
  for (const p of pairs(isMap(doc.contents) ? doc.contents.get('Screens', true) : undefined)) screens.push(build(String(p.key?.value ?? p.key), p.value, null));
  return screens;
}

const all = (item) => [item, ...item.children.flatMap(all)];
const value = (item, prop) => item.props.get(prop)?.text.replace(/^=\s*/, '').trim();
// Valeur littérale d'enum (LayoutDirection.Vertical → Vertical), undefined pour une formule
const member = (item, prop) => value(item, prop)?.match(/^'?[A-Za-z.]+'?\.([A-Za-z]+)$/)?.[1];
const number = (item, prop) => {
  const v = value(item, prop);
  return v !== undefined && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : undefined;
};
const isContainer = (item) => item.type === 'GroupContainer';
// Enfant d'un conteneur AutoLayout ; axe principal du parent (Vertical, Horizontal, ou undefined si formule)
const inAutoLayout = (item) => item.parent && isContainer(item.parent) && item.parent.variant === 'AutoLayout';
const mainAxis = (item) => member(item.parent, 'LayoutDirection') ?? (item.parent?.props.has('LayoutDirection') ? undefined : 'Horizontal');

const INTERACTIVE = /Button|TextInput|NumberInput|Toggle|Checkbox|CheckBox|Combobox|ComboBox|Dropdown|DropDown|DatePicker|Radio|Slider|Rating|Link|TabList|Switch/;
const LABELLED = new Set(['ModernText', 'ModernCard', 'ModernBadge', 'Gallery', 'Image', 'ModernIcon', 'Classic/Icon']);
const LIGHT_SURFACES = {
  ModernButton: { Appearance: ['Secondary', 'Outline', 'Subtle', 'Transparent'] },
  ModernTextInput: { Appearance: ['Outline', 'FilledLighter'] },
  ModernNumberInput: { Appearance: ['Outline', 'FilledLighter'] },
  ModernDropdown: { Appearance: ['Outline', 'FilledLighter'] },
  ModernBadge: { Appearance: ['Tint', 'Ghost', 'Outline'], ThemeColor: ['Informative', 'Warning'] },
};

// Couleur claire : RGBA(r, g, b, a) ou ColorValue("#rrggbb") dont la moyenne des canaux dépasse 180
function isLight(text) {
  const rgba = text.match(/^=\s*RGBA\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  const hex = text.match(/^=\s*ColorValue\(\s*"#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);
  const channels = rgba ? rgba.slice(1, 4).map(Number) : hex ? hex.slice(1, 4).map((h) => parseInt(h, 16)) : null;
  return channels ? channels.reduce((a, b) => a + b, 0) / 3 > 180 : /^=\s*Color\.White\s*$/i.test(text);
}

// --- Contrôles ---

const CHECKS = [
  ['QACHK-CONTAINER-MIN-SIZE', (item, report) => {
    if (!isContainer(item) || !inAutoLayout(item)) return;
    const missing = ['LayoutMinWidth', 'LayoutMinHeight'].filter((p) => !item.props.has(p));
    if (missing.length) report(item, tr`${missing.join(' et ')} absent(s) : défauts 250 × 100, le conteneur peut déborder (ajouter =0)`);
  }],
  ['QACHK-SCROLL-TRAP', (item, report) => {
    if (!isContainer(item) || member(item, 'LayoutOverflowY') !== 'Scroll') return;
    for (const child of item.children) if (number(child, 'FillPortions') > 0) report(child, tr`FillPortions > 0 dans un conteneur qui défile : l'enfant est figé à la hauteur visible, le contenu est coupé (FillPortions: =0)`);
  }],
  ['QACHK-NO-HEIGHT-TRAP', (item, report) => {
    if (!isContainer(item) || !inAutoLayout(item)) return;
    const axis = mainAxis(item);
    const size = axis === 'Vertical' ? 'Height' : axis === 'Horizontal' ? 'Width' : null;
    if (size && !(number(item, 'FillPortions') > 0) && !item.props.has(size)) report(item, tr`FillPortions absent ou 0 sans ${size} : taille par défaut de 200 px sur l'axe ${axis === 'Vertical' ? 'vertical' : 'horizontal'}`);
  }],
  ['QACHK-FILLPORTIONS-SIZE-CONFLICT', (item, report) => {
    if (!inAutoLayout(item) || !(number(item, 'FillPortions') > 0)) return;
    const size = { Vertical: 'Height', Horizontal: 'Width' }[mainAxis(item)];
    if (size && item.props.has(size) && !/\bParent\b/.test(value(item, size))) report(item, tr`FillPortions > 0 et ${size} fixe : rendu différent entre Studio et l'exécution (retirer ${size})`);
  }],
  ['QACHK-GALLERY-TEMPLATE-LAYOUT', (item, report) => {
    if (item.type !== 'Gallery') return;
    if (item.children.length > 1) report(item, tr`${item.children.length} enfants directs positionnés en absolu : la ligne ne s'adapte pas à la largeur (un seul GroupContainer AutoLayout)`);
    else if (item.children.some((c) => c.props.has('X') || c.props.has('Y'))) report(item, tr`enfant direct positionné par X / Y : la ligne ne s'adapte pas à la largeur`);
  }],
  ['QACHK-FIXED-LAYOUT-WIDTH', (item, report) => {
    if (!['GroupContainer', 'Gallery'].includes(item.type)) return;
    if (number(item, 'Width') > 400) report(item, tr`Width fixe de ${number(item, 'Width')} px : coupé sur un écran plus étroit (Parent.Width ou FillPortions)`);
  }],
  ['QACHK-ITEM-DISPLAY-TEXT', (item, report) => {
    for (const p of ['ItemDisplayText', 'ItemKey']) {
      if (/^"[^"]*"$/.test(value(item, p) ?? '')) report(item, tr`${p} est un texte constant, pas une colonne : options vides (ThisItem.<colonne>)`);
    }
  }],
  ['QACHK-ACCESSIBLE-LABEL-MISSING', (item, report) => {
    const control = controlsOf().get(item.type);
    if (!control?.inputs.AccessibleLabel || item.props.has('AccessibleLabel')) return;
    if (LABELLED.has(item.type) || INTERACTIVE.test(item.type)) report(item, tr`AccessibleLabel absent : contrôle inutilisable au lecteur d'écran`);
  }],
  ['QACHK-ROOT-NOT-SCROLLABLE', (item, report) => {
    // Conteneur racine : seul enfant de l'écran
    if (!isContainer(item) || !item.parent || item.parent.parent || item.parent.children.length !== 1 || item.parent.type) return;
    const heavy = all(item).some((d) => d !== item && ['Gallery', 'Form', 'ModernDataGrid'].includes(d.type)) || item.children.length > 3;
    if (heavy && member(item, 'LayoutOverflowY') !== 'Scroll') report(item, tr`conteneur racine sans LayoutOverflowY Scroll : le contenu sous l'écran est inaccessible`);
  }],
  ['QACHK-LOW-CONTRAST-TEXT', (item, report) => {
    if (!isContainer(item) || !item.props.has('Fill')) return;
    const visit = (node) => {
      for (const child of node.children) {
        if (isContainer(child) && child.props.has('Fill')) continue;
        const control = controlsOf().get(child.type);
        const colorProp = child.type === 'ModernCard' ? 'TitleColor' : control?.inputs.FontColor ? 'FontColor' : 'Color';
        const isText = ['ModernText', 'Label', 'ModernBadge', 'ModernCard'].includes(child.type);
        if (isText && control?.inputs[colorProp] && !child.props.has(colorProp)) report(child, tr`texte sans ${colorProp} sur le fond coloré de ${item.name}`);
        visit(child);
      }
    };
    visit(item);
  }],
  ['QACHK-VARIANT-SURFACE-CONTRAST', (item, report) => {
    const surfaces = LIGHT_SURFACES[item.type];
    if (!surfaces) return;
    const color = item.props.get('Color') ?? item.props.get('FontColor');
    if (!color || !isLight(color.text)) return;
    // Appearance absent : défaut du catalogue (ex. ButtonAppearance.Primary)
    for (const [prop, light] of Object.entries(surfaces)) {
      const current = member(item, prop) ?? controlsOf().get(item.type)?.inputs[prop]?.default?.split('.').pop();
      if (light.includes(current)) report(item, tr`texte clair sur la surface claire de ${prop} ${current} : invisible`);
    }
  }],
  ['QACHK-CARD-PLACEHOLDER', (item, report) => {
    if (item.type !== 'ModernCard') return;
    const missing = ['Image', 'HeaderImage', 'Title'].filter((p) => !item.props.has(p));
    if (missing.length) report(item, tr`${missing.join(', ')} absent(s) : la carte affiche une photo ou un texte d'exemple (Blank() pour une image voulue vide)`);
  }],
  ['QACHK-GRID-CONTRACT', (item, report) => {
    if (!isContainer(item) || item.variant !== 'GridLayout') return;
    const missing = ['LayoutGridColumns', 'LayoutGridRows', 'LayoutGridColumnMinWidth', 'LayoutGridRowMinHeight'].filter((p) => !item.props.has(p));
    if (missing.length) report(item, tr`grille sans ${missing.join(', ')}`);
    const placed = item.children.filter((c) => [...c.props.keys()].some((p) => /^LayoutGrid(Row|Column)(Start|End)$/.test(p)));
    if (placed.length && placed.length < item.children.length) report(item, tr`${placed.length} enfant(s) placé(s) sur ${item.children.length} : placer tous les enfants ou aucun`);
  }],
  ['QACHK-READ-ONLY-ANCESTOR', (item, report) => {
    if (!['View', 'Disabled'].includes(member(item, 'DisplayMode')) || !item.children.length) return;
    const interactive = all(item).filter((d) => d !== item && INTERACTIVE.test(d.type));
    if (interactive.length) report(item, tr`DisplayMode ${member(item, 'DisplayMode')} hérité par ${interactive.length} contrôle(s) interactif(s) (ex. ${interactive[0].name}) : clics sans effet`);
  }],
  ['QACHK-HIDDEN-BOUNDED-LIST', (item, report) => {
    if (item.type !== 'Gallery') return;
    const height = value(item, 'Height') ?? '';
    if (/CountRows\s*\(/.test(height) && /Self\.Template(Height|Size|Padding)/.test(height)) report(item, tr`Height calculée par CountRows et Self.Template* : la galerie peut rester à 0 ligne`);
    for (const p of ['Height', 'Visible']) if (/\.AllItems(Count)?\b/.test(value(item, p) ?? '')) report(item, tr`${p} lit AllItems : dépend des lignes déjà affichées, peut bloquer la galerie à 0`);
  }],
  ['QACHK-SEMANTIC-VALUE-BINDING', (item, report) => {
    const required = { ModernBadge: 'Content', ModernAvatar: 'Name' }[item.type];
    if (required && !item.props.has(required) && !(item.type === 'ModernAvatar' && item.props.has('Image'))) report(item, tr`${required} absent : affiche une valeur d'exemple`);
  }],
];

export default {
  id: 'pa-qa',
  description: tr`Sources canvas : contrôles QA de QAChecks.md (mise en page, accessibilité) décidables sur le YAML`,
  match: (file) => file.endsWith('.pa.yaml'),
  run(files) {
    return files.flatMap((file) => {
      const { doc, lineCounter } = parseYaml(file);
      if (doc.errors.length) return [];
      const diagnostics = [];
      for (const screen of controlTree(doc)) {
        for (const item of all(screen).filter((i) => i.parent)) {
          for (const [rule, check] of CHECKS) {
            check(item, (target, message) => diagnostics.push({
              file, line: lineCounter.linePos(target.node.range?.[0] ?? 0).line, severity: 'warning', rule, message: `${target.name} : ${message}`,
            }));
          }
        }
      }
      return diagnostics;
    });
  },
};
