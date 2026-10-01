import { pac } from '../../core/pac.mjs';

export default async function maker(project) {
  await pac('tool', 'maker', '--environment', project.envUrl);
}
