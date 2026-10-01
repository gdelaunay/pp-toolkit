import { resolve } from 'node:path';
import { validate } from '../../validators/index.mjs';
import { scopeOf } from '../build.mjs';

// pp validate [chemins...] | --file f | (rien = tout le projet)
export default async function (project, { file, args }) {
  const scope = args.length ? args.map((a) => resolve(a)) : scopeOf(project, file);
  if (await validate(project, scope)) process.exitCode = 1;
}
