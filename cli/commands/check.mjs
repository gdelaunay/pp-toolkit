import { join } from 'node:path';
import { pac } from '../../core/pac.mjs';
import { build } from '../build.mjs';

export default async function check(project, options) {
  const zip = await build(project, options);
  const geo = project.config.checkerGeo ?? 'Europe';
  await pac('solution', 'check', '--path', zip, '--geo', geo, '--outputDirectory', join(project.paths.out, 'checker'));
}
