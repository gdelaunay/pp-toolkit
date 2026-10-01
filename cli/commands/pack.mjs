import { styleText } from 'node:util';
import { build } from '../build.mjs';

export default async function pack(project, options) {
  const zip = await build(project, options);
  console.log(styleText('green', `\nSolution packée : ${zip}`));
}
