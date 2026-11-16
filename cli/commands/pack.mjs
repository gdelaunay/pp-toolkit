import { styleText } from 'node:util';
import { build } from '../build.mjs';
import { tr } from '../../core/i18n.mjs';

export default async function pack(project, options) {
  const zip = await build(project, options);
  console.log(styleText('green', tr`\nSolution packée : ${zip}`));
}
