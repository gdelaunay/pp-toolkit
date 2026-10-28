// Lecture et remplacement d'une entrée d'archive zip (.msapp, .msapr), sans dépendance : répertoire central, puis inflate / deflate
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

const normalize = (path) => path.replace(/\\/g, '/').toLowerCase();

// Entrées du répertoire central : { name, method, crc, size, rawSize, local (position de l'en-tête local), central (en-tête brut) }
function entries(buf, file) {
  let end = buf.length - 22;
  while (end >= Math.max(0, buf.length - 65557) && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || buf.readUInt32LE(end) !== 0x06054b50) throw new Error(`${file} : archive zip illisible`);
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
    if ([entry.size, entry.rawSize, entry.local].includes(0xffffffff)) throw new Error(`${file} : archive zip64 non prise en charge`);
    list.push(entry);
    pos += length;
  }
  return list;
}

// Noms des entrées de l'archive, tels que stockés (séparateurs \ possibles)
export function zipEntryNames(file) {
  return entries(readFileSync(file), file).map((e) => e.name);
}

// Ajoute une entrée à l'archive (chemin exact, séparateurs /), ou remplace la première dont le chemin se termine par suffix
export function upsertZipEntry(file, suffix, content) {
  writeEntries(file, suffix, content, true);
}

// Remplace le contenu de la première entrée dont le chemin se termine par suffix (erreur si absente), archive réécrite.
// Les autres entrées sont recopiées telles quelles ; en-têtes locaux reconstruits d'après le répertoire central.
export function writeZipEntry(file, suffix, content) {
  writeEntries(file, suffix, content, false);
}

function writeEntries(file, suffix, content, addIfMissing) {
  const buf = readFileSync(file);
  const list = entries(buf, file);
  const target = list.find((e) => normalize(e.name).endsWith(normalize(suffix)));
  if (!target && !addIfMissing) throw new Error(`${file} : entrée ${suffix} absente`);
  const added = { name: suffix, local: 0, size: 0, central: newCentral(suffix) };
  if (!target) list.push(added);
  const write = target ?? added;

  const parts = [];
  const centrals = [];
  let offset = 0;
  for (const e of list) {
    let data = Buffer.alloc(0);
    if (e.size > 0) {
      const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
      data = buf.subarray(start, start + e.size);
    }
    const central = e.central;
    if (e === write) {
      data = deflateRawSync(content);
      central.writeUInt16LE(8, 10);
      central.writeUInt32LE(crc32(content), 16);
      central.writeUInt32LE(data.length, 20);
      central.writeUInt32LE(content.length, 24);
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
  end.writeUInt16LE(list.length, 8);
  end.writeUInt16LE(list.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  writeFileSync(file, Buffer.concat([...parts, directory, end]));
}

// En-tête central minimal pour une entrée ajoutée : deflate, version 20, date fixe
function newCentral(name) {
  const nameBuf = Buffer.from(name, 'utf8');
  const central = Buffer.alloc(46 + nameBuf.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(nameBuf.length, 28);
  nameBuf.copy(central, 46);
  return central;
}

// Contenu de la première entrée dont le chemin (séparateurs / ou \) se termine par suffix, undefined sinon
export function readZipEntry(file, suffix) {
  const buf = readFileSync(file);
  const entry = entries(buf, file).find((e) => normalize(e.name).endsWith(normalize(suffix)));
  if (!entry) return undefined;
  const start = entry.local + 30 + buf.readUInt16LE(entry.local + 26) + buf.readUInt16LE(entry.local + 28);
  const data = buf.subarray(start, start + entry.size);
  return entry.method === 0 ? data : inflateRawSync(data);
}
