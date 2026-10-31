import { styleText } from 'node:util';
import { localFlows } from '../../core/flows.mjs';
import { pac } from '../../core/pac.mjs';
import { activate } from './flows.mjs';
import { build } from '../build.mjs';

export default async function push(project, options) {
  const zip = await build(project, options);
  await pac('solution', 'import', '--path', zip, '--environment', project.envUrl, '--publish-changes');
  console.log(styleText('green', `\nImporté et publié sur '${project.env}'.`));
  // Exigence pac : une canvas packée depuis le YAML doit être rouverte en édition dans Studio
  console.log(styleText('yellow', 'Ouvre chaque canvas app modifiée dans Power Apps Studio pour la valider, puis refais un pull.'));
  if (!localFlows(project).length) return;
  if (options.activate) await activate(project, []);
  else console.log(styleText('gray', '`pp flows` montre l\'état des flows, `pp flows activate` (ou `pp push --activate`) active ceux qui sont désactivés.'));
}
