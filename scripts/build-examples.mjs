#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate } from './generate.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
for (const style of ['comic','blueprint','minimal']) {
  const result=generate(path.join(root,`examples/configs/${style}.json`),path.join(root,`examples/generated/${style}`),{force:true});
  console.log(`${style}: ${result.files} files`);
}
