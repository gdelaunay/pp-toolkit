// Diagramme entité-relation Mermaid depuis tables/*.yaml, hors ligne : noms sans préfixe, tels qu'écrits dans le YAML.

// Thème à la place de celui de Mermaid, criard
const theme = `---
config:
  theme: base
  themeVariables:
    primaryColor: '#dbeafe'
    primaryBorderColor: '#3b82f6'
    primaryTextColor: '#1e293b'
    lineColor: '#3b82f6'
    attributeBackgroundColorOdd: '#ffffff'
    attributeBackgroundColorEven: '#f1f5f9'
    fontFamily: 'Segoe UI, sans-serif'
---`;

const types = {
  String: 'texte', Memo: 'texte', Integer: 'entier', BigInt: 'entier', Decimal: 'decimal', Double: 'decimal',
  Money: 'devise', DateTime: 'date', Boolean: 'booleen', Picklist: 'choix', MultiSelectPicklist: 'choix_multiple',
  Lookup: 'lookup', File: 'fichier', Image: 'image',
};

const label = (value) => (value && typeof value === 'object' ? Object.values(value)[0] : value);
const quote = (text) => `"${String(text).replaceAll('"', "'")}"`;
const id = (name) => name.replace(/\W/g, '_');

export function erd(specs, { detailed = false } = {}) {
  const tables = specs.flatMap(({ data }) => data.Tables ?? []);
  const names = new Map(tables.map((t) => [(t.SchemaName ?? t.LogicalName).toLowerCase(), t.SchemaName ?? t.LogicalName]));
  // Cible écrite sans préfixe, avec préfixe (pptst_projet) ou par nom logique d'une table hors YAML (account)
  const resolve = (target) => names.get(target.toLowerCase()) ?? names.get(target.toLowerCase().replace(/^[a-z0-9]+_/, '')) ?? target;

  const entities = new Map();
  const relations = [];
  const entity = (name) => entities.get(name) ?? entities.set(name, { name, attributes: [] }).get(name);

  for (const t of tables) {
    const name = t.SchemaName ?? t.LogicalName;
    const e = entity(name);
    e.label = label(t.DisplayName);
    const keys = new Set((t.Keys ?? []).flatMap((k) => k.KeyAttributes ?? []));
    if (t.PrimaryName) e.attributes.push({ type: 'texte', name: t.PrimaryName.SchemaName, key: keys.has(t.PrimaryName.SchemaName) ? 'UK' : '' });
    for (const a of t.Attributes ?? []) {
      const lookup = a.AttributeType === 'Lookup';
      e.attributes.push({ type: types[a.AttributeType] ?? a.AttributeType, name: a.SchemaName, key: [lookup && 'FK', keys.has(a.SchemaName) && 'UK'].filter(Boolean).join(', ') });
      if (!lookup) continue;
      const required = /Required/.test(a.RequiredLevel ?? '');
      for (const target of a.Targets ?? []) {
        entity(resolve(target));
        relations.push(`  ${id(resolve(target))} ${required ? '||' : '|o'}--o{ ${id(name)} : ${quote(label(a.DisplayName) ?? a.SchemaName)}`);
      }
    }
    for (const m of t.ManyToMany ?? []) {
      entity(resolve(m.Target));
      relations.push(`  ${id(name)} }o--o{ ${id(resolve(m.Target))} : ${quote(m.SchemaName ?? 'N:N')}`);
    }
  }

  const lines = [theme, 'erDiagram'];
  for (const e of entities.values()) {
    const head = `  ${id(e.name)}${e.label ? `[${quote(e.label)}]` : ''}`;
    if (!detailed || !e.attributes.length) { lines.push(head); continue; }
    lines.push(`${head} {`);
    for (const a of e.attributes) lines.push(`    ${a.type} ${id(a.name)}${a.key ? ` ${a.key}` : ''}`);
    lines.push('  }');
  }
  return [...lines, ...relations].join('\n');
}
