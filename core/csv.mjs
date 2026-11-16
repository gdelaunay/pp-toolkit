// CSV de l'import / export natif du maker : RFC 4180 (guillemets doublés, sauts de ligne dans les guillemets), UTF-8 avec ou sans BOM
import { stripBom } from './fs.mjs';

// Séparateur détecté sur la ligne d'en-tête : `,` (export du maker) ou `;` (Excel en français)
function separatorOf(text) {
  const header = text.slice(0, text.search(/\r?\n|$/));
  return (header.match(/;/g)?.length ?? 0) > (header.match(/,/g)?.length ?? 0) ? ';' : ',';
}

// Lignes de cellules, avec le numéro de ligne (1 = en-tête) de chacune
export function parseCsv(text) {
  text = stripBom(text);
  const sep = separatorOf(text);
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let start = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') cell += text[++i];
      else if (c === '"') quoted = false;
      else {
        if (c === '\n') line++;
        cell += c;
      }
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push({ line: start, cells: row });
      row = [];
      cell = '';
      start = ++line;
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push({ line: start, cells: row });
  }
  // Lignes vides (fin de fichier, lignes blanches d'Excel) ignorées
  return rows.filter((r) => r.cells.some((c) => c !== ''));
}

const quoteCell = (value) => (/[",\r\n]/.test(value) || /^\s|\s$/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

// Comme l'export du maker : virgule, CRLF, UTF-8 avec BOM (ouvert correctement par Excel)
export function stringifyCsv(header, rows) {
  const lines = [header, ...rows].map((cells) => cells.map((c) => quoteCell(c ?? '')).join(','));
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
