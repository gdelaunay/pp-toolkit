import { join } from 'node:path';
import { localFlows } from '../../core/flows.mjs';
import { pac } from '../../core/pac.mjs';
import { plan as flowsPlan } from './flows.mjs';
import { build } from '../build.mjs';

export const online = true;

export default async function check(project, options) {
  const zip = await build(project, options);
  const geo = project.config.checkerGeo ?? 'Europe';
  await pac('solution', 'check', '--path', zip, '--geo', geo, '--outputDirectory', join(project.paths.out, 'checker'));
  // Flows désactivés ou en erreur dans l'environnement
  if (localFlows(project).length) await flowsPlan(project);
}
