// Messages en français (langue de référence, écrits dans le code) ou en anglais (i18n/en.json).
// tr`texte ${a} et ${b}` : la clé est le texte français, valeurs remplacées par {0}, {1}… ; texte absent de en.json : français.
// Langue : PP_LANG (fr ou en), sinon celle du système ; anglais si ce n'est pas le français.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const system = () => process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale;
export const lang = /^fr/i.test(process.env.PP_LANG || system()) ? 'fr' : 'en';

export const catalogFile = join(import.meta.dirname, '..', 'i18n', 'en.json');
let catalog;

export const keyOf = (strings) => strings.reduce((key, s, i) => key + `{${i - 1}}` + s);

export function tr(strings, ...values) {
  if (lang === 'en') {
    catalog ??= JSON.parse(readFileSync(catalogFile, 'utf8'));
    const text = catalog[keyOf(strings)];
    if (text) return text.replace(/\{(\d+)\}/g, (_, i) => String(values[i]));
  }
  return strings.reduce((out, s, i) => out + String(values[i - 1]) + s);
}

// Fichier livré dans la langue des messages : en anglais, sa variante .en (exemple.en.yaml, gitignore.en) si elle existe
export function localized(file) {
  if (lang === 'fr') return file;
  const en = file.replace(/(\.[^./\\]*)?$/, '.en$1');
  return existsSync(en) ? en : file;
}

// Nom des exemples copiés par pp init (ignorés par les commandes tant qu'il commence par _)
export const EXAMPLE = lang === 'fr' ? '_exemple.yaml' : '_example.yaml';
