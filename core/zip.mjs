// Lecture et remplacement d'entrées d'archive zip (.msapp, .msapr), sans dépendance : répertoire central, puis inflate / deflate.
// ZipArchive ouvre le fichier une fois et garde les entrées en mémoire : les lectures ne relisent pas le disque et flush()
// réécrit l'archive une seule fois, quel que soit le nombre d'entrées modifiées. Les fonctions readZipEntry / writeZipEntry /
// upsertZipEntry / zipEntryNames sont des raccourcis à un accès pour les appelants qui ne touchent qu'une entrée.
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';
import { tr } from './i18n.mjs';

const normalize = (path) => path.replace(/\\/g, '/').toLowerCase();

// Entrées du répertoire central : { name, method, crc, size, rawSize, local (position de l'en-tête local), central (en-tête brut) }
function entries(buf, file) {
  let end = buf.length - 22;
  while (end >= Math.max(0, buf.length - 65557) && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || buf.readUInt32LE(end) !== 0x06054b50) throw new Error(tr`${file} : archive zip illisible`);
  const count = buf.readUInt16LE(end + 10);
  let pos = buf.readUInt32LE(end + 16);
  const list = [];
  for (let i = 0; i < count; i++) {
    const nameLength = buf.readUInt16LE(pos + 28);
    const length = 46 + nameLength + buf.readUInt16LE(pos + 30) + buf.readUInt16LE(pos + 32);
    const entry = {
      name: buf.toString('utf8', pos + 46, pos + 46 + nameLength),
      method: buf.readUInt16LE(pos + 10),
      crc: buf.readUInt32LE(pos + 16),
      size: buf.readUInt32LE(pos + 20),
      rawSize: buf.readUInt32LE(pos + 24),
      local: buf.readUInt32LE(pos + 42),
      central: Buffer.from(buf.subarray(pos, pos + length)),
    };
    if ([entry.size, entry.rawSize, entry.local].includes(0xffffffff)) throw new Error(tr`${file} : archive zip64 non prise en charge`);
    list.push(entry);
    pos += length;
  }
  return list;
}

// En-tête central minimal pour une entrée ajoutée : deflate, version 20, date fixe
function newCentral(name) {
  const nameBuf = Buffer.from(name, 'utf8');
  const central = Buffer.alloc(46 + nameBuf.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(0x21, 14); // 1980-01-01, plus petite date DOS valide
  central.writeUInt16LE(nameBuf.length, 28);
  nameBuf.copy(central, 46);
  return central;
}

export class ZipArchive {
  // Ouvre l'archive : un seul readFileSync, un seul parcours du répertoire central
  static open(file) {
    const buf = readFileSync(file);
    return new ZipArchive(file, buf, entries(buf, file));
  }

  // Archive vide, écrite sur le disque au premier flush()
  static create(file) {
    return new ZipArchive(file, Buffer.alloc(0), []);
  }

  constructor(file, buf, list) {
    this.file = file;
    this.buf = buf;
    this.list = list;
    this.dirty = false;
  }

  // Noms des entrées, tels que stockés (séparateurs \ possibles)
  names() {
    return this.list.map((e) => e.name);
  }

  find(suffix) {
    return this.list.find((e) => normalize(e.name).endsWith(normalize(suffix)));
  }

  // Contenu de la première entrée dont le chemin (séparateurs / ou \) se termine par suffix, undefined sinon.
  // Une entrée écrite mais pas encore flushée renvoie son nouveau contenu.
  read(suffix) {
    const entry = this.find(suffix);
    if (!entry) return undefined;
    if (entry.content !== undefined) return entry.content;
    const data = this.raw(entry);
    return entry.method === 0 ? data : inflateRawSync(data);
  }

  // Remplace le contenu de la première entrée dont le chemin se termine par suffix (erreur si absente,
  // sauf addIfMissing). L'écriture est gardée en mémoire ; flush() réécrit l'archive.
  write(suffix, content, { addIfMissing = false } = {}) {
    let entry = this.find(suffix);
    if (!entry) {
      if (!addIfMissing) throw new Error(tr`${this.file} : entrée ${suffix} absente`);
      entry = { name: suffix, local: 0, size: 0, central: newCentral(suffix) };
      this.list.push(entry);
    }
    entry.content = Buffer.isBuffer(content) ? content : Buffer.from(content);
    entry.raw = deflateRawSync(entry.content);
    this.dirty = true;
  }

  // Données compressées d'une entrée : celles d'une écriture en cours, sinon celles de l'archive d'origine
  raw(entry) {
    if (entry.content !== undefined) return entry.raw;
    if (entry.size === 0) return Buffer.alloc(0);
    const start = entry.local + 30 + this.buf.readUInt16LE(entry.local + 26) + this.buf.readUInt16LE(entry.local + 28);
    return this.buf.subarray(start, start + entry.size);
  }

  // Réécrit l'archive si une entrée a été modifiée : les autres sont recopiées telles quelles, en-têtes locaux
  // reconstruits d'après le répertoire central. Sans écriture, rien n'est touché sur le disque.
  flush() {
    if (!this.dirty) return;
    const parts = [];
    const centrals = [];
    let offset = 0;
    for (const e of this.list) {
      const data = this.raw(e);
      const central = e.central;
      if (e.content !== undefined) {
        central.writeUInt16LE(8, 10);
        central.writeUInt32LE(crc32(e.content), 16);
        central.writeUInt32LE(e.raw.length, 20);
        central.writeUInt32LE(e.content.length, 24);
      }
      // Pas de descripteur de données après le contenu : tailles et CRC dans l'en-tête local
      central.writeUInt16LE(central.readUInt16LE(8) & ~0x8, 8);
      const name = central.subarray(46, 46 + central.readUInt16LE(28));
      const local = Buffer.alloc(30);
      local.writeUInt32LE(0x04034b50, 0);
      central.copy(local, 4, 6, 26); // version requise, drapeaux, méthode, heure, date, CRC, tailles
      local.writeUInt16LE(name.length, 26);
      central.writeUInt32LE(offset, 42);
      parts.push(local, name, data);
      centrals.push(central);
      offset += local.length + name.length + data.length;
    }
    const directory = Buffer.concat(centrals);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(this.list.length, 8);
    end.writeUInt16LE(this.list.length, 10);
    end.writeUInt32LE(directory.length, 12);
    end.writeUInt32LE(offset, 16);
    // Fichier provisoire puis renommage : une interruption ne laisse pas d'archive tronquée
    const partial = `${this.file}.partial`;
    writeFileSync(partial, Buffer.concat([...parts, directory, end]));
    renameSync(partial, this.file);
    this.dirty = false;
  }
}

// Raccourcis à un accès : ouvrent, font l'opération, referment. Pour plusieurs accès au même fichier,
// ouvrir une ZipArchive une fois (voir core/canvas-libraries.mjs).
export function zipEntryNames(file) {
  return ZipArchive.open(file).names();
}

// Ajoute une entrée (chemin exact, séparateurs /), ou remplace la première dont le chemin se termine par suffix
export function upsertZipEntry(file, suffix, content) {
  const archive = ZipArchive.open(file);
  archive.write(suffix, content, { addIfMissing: true });
  archive.flush();
}

// Remplace le contenu de la première entrée dont le chemin se termine par suffix (erreur si absente)
export function writeZipEntry(file, suffix, content) {
  const archive = ZipArchive.open(file);
  archive.write(suffix, content);
  archive.flush();
}

// Contenu de la première entrée dont le chemin (séparateurs / ou \) se termine par suffix, undefined sinon
export function readZipEntry(file, suffix) {
  return ZipArchive.open(file).read(suffix);
}
