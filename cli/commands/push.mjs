import { styleText } from 'node:util';
import { environmentId } from '../../core/connections.mjs';
import { connect } from '../../core/dataverse.mjs';
import { ensureConnectors } from '../../core/flows-connectors.mjs';
import { localFlows } from '../../core/flows.mjs';
import { pac } from '../../core/pac.mjs';
import { activate } from './flows.mjs';
import { confirmWrite } from '../apply.mjs';
import { build } from '../build.mjs';
import { tr } from '../../core/i18n.mjs';

export const online = true;

export default async function push(project, options) {
  const question = tr`Importer et publier la solution '${project.solution}' dans ${project.envUrl} (${project.env}) ?`;
  if (!(await confirmWrite(project, question, { yes: options.yes, strict: true }))) return;
  const flows = localFlows(project);
  await ensureConnectors(project, flows, async () => environmentId(await connect(project)));
  const zip = await build(project, options);
  await pac('solution', 'import', '--path', zip, '--environment', project.envUrl, '--publish-changes');
  console.log(styleText('green', tr`\nImporté et publié sur '${project.env}'.`));
  // Exigence pac : une canvas packée depuis le YAML doit être rouverte en édition dans Studio
  console.log(styleText('yellow', tr`Ouvre chaque canvas app modifiée dans Power Apps Studio pour la valider, puis refais un pull.`));
  if (!flows.length) return;
  if (options.activate) await activate(project, []);
  else console.log(styleText('gray', tr`\`pp flows\` montre l'état des flows, \`pp flows activate\` (ou \`pp push --activate\`) active ceux qui sont désactivés.`));
}
