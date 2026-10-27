// Lecture d'une entrée d'archive zip (.msapp, .msapr), sans dépendance : répertoire central, puis inflate
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

const normalize = (path) => path.replace(/\\/g, '/').toLowerCase();

// Contenu de la première entrée dont le chemin (séparateurs / ou \) se termine par suffix, undefined sinon
export function readZipEntry(file, suffix) {
  const buf = readFileSync(file);
  // Fin du répertoire central : signature 0x06054b50, dans les derniers 64 Ko (commentaire d'archive)
  let end = buf.length - 22;
  while (end >= Math.max(0, buf.length - 65557) && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || buf.readUInt32LE(end) !== 0x06054b50) throw new Error(`${file} : archive zip illisible`);
  const count = buf.readUInt16LE(end + 10);
  let pos = buf.readUInt32LE(end + 16);
  const wanted = normalize(suffix);
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(pos + 10);
    const size = buf.readUInt32LE(pos + 20);
    const nameLength = buf.readUInt16LE(pos + 28);
    const extraLength = buf.readUInt16LE(pos + 30);
    const commentLength = buf.readUInt16LE(pos + 32);
    const local = buf.readUInt32LE(pos + 42);
    const name = normalize(buf.toString('utf8', pos + 46, pos + 46 + nameLength));
    pos += 46 + nameLength + extraLength + commentLength;
    if (!name.endsWith(wanted)) continue;
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    return method === 0 ? data : inflateRawSync(data);
  }
  return undefined;
}
