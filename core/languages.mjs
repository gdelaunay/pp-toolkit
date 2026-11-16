// Langues de Dataverse : code court du YAML (fr, en, pt-BR…) ↔ LCID de la Web API (1036, 1033, 1046…).
// Code sans région : la variante principale (fr = France, en = États-Unis, pt = Portugal, zh = chinois simplifié).
import { tr } from './i18n.mjs';
export const LANGUAGES = {
  ar: 1025, bg: 1026, ca: 1027, cs: 1029, da: 1030, de: 1031, el: 1032, en: 1033, 'en-GB': 2057,
  es: 3082, et: 1061, eu: 1069, fi: 1035, fr: 1036, 'fr-CA': 3084, gl: 1110, he: 1037, hi: 1081,
  hr: 1050, hu: 1038, id: 1057, it: 1040, ja: 1041, kk: 1087, ko: 1042, lt: 1063, lv: 1062,
  ms: 1086, nb: 1044, nl: 1043, pl: 1045, pt: 2070, 'pt-BR': 1046, ro: 1048, ru: 1049, sk: 1051,
  sl: 1060, sr: 2074, 'sr-Cyrl': 3098, sv: 1053, th: 1054, tr: 1055, uk: 1058, vi: 1066,
  zh: 2052, 'zh-HK': 3076, 'zh-TW': 1028,
};

const CODES = Object.fromEntries(Object.entries(LANGUAGES).map(([code, lcid]) => [lcid, code]));

// Code du YAML → LCID. Un LCID écrit tel quel est accepté aussi.
export function lcid(code) {
  const value = LANGUAGES[code] ?? (/^\d+$/.test(code) ? Number(code) : undefined);
  if (value === undefined) throw new Error(tr`Langue inconnue : '${code}' (codes acceptés : ${Object.keys(LANGUAGES).join(', ')}).`);
  return value;
}

// LCID → code du YAML (le LCID lui-même s'il n'est pas dans la table)
export const languageCode = (value) => CODES[value] ?? String(value);
