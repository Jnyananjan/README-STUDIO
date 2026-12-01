#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readConfig, renderFiles } from './generate.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
for(const style of ['comic','blueprint','minimal']) {
  const files=renderFiles(readConfig(path.join(root,`examples/configs/${style}.json`)));
  for(const [file,expected] of files) assert.equal(fs.readFileSync(path.join(root,`examples/generated/${style}`,file),'utf8'),expected,`Stale example: ${style}/${file}; run npm run examples.`);
  console.log(`${style}: generated examples are current`);
}
