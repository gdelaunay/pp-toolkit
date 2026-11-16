import { pac } from '../../core/pac.mjs';

export const online = true;

export default async function maker(project) {
  await pac('tool', 'maker', '--environment', project.envUrl);
}
