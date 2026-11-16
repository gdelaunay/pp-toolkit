import { azAccount } from '../../core/auth.mjs';
import { pac } from '../../core/pac.mjs';
import { paAccount } from '../../core/pa.mjs';
import { tr } from '../../core/i18n.mjs';

export const online = true;

export default async function status(project) {
  await pac('auth', 'who');
  const az = await azAccount(project.tenant);
  console.log(`az : ${az ?? tr`non connecté sur ce tenant (az login --allow-no-subscriptions --tenant ${project.tenant}), requis pour pp tables`}`);
  console.log(`pa : ${await paAccount() ?? tr`non connecté (pa auth login), requis pour pp connections link`}`);
  console.log(tr`\nProjet : ${project.root}\nSolution : ${project.solution}  |  Env '${project.env}' : ${project.envUrl}`);
}
