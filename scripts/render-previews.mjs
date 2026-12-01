#!/usr/bin/env node
// Optional maintainer utility. Core generation and tests have no dependencies.
// Supply an absolute path to a local sharp installation; it is not bundled here.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
try {
  const modulePath=process.argv[2];
  if(!modulePath || !path.isAbsolute(modulePath)) throw new Error('Usage: node scripts/render-previews.mjs /absolute/path/to/sharp');
  const sharp=createRequire(import.meta.url)(modulePath);
  fs.mkdirSync(path.join(root,'docs/previews'),{recursive:true});
  for(const style of ['comic','blueprint','minimal']) {
    const source=fs.readFileSync(path.join(root,`examples/generated/${style}/assets/project-shortcut-lab.svg`),'utf8');
    await sharp(Buffer.from(source)).png().toFile(path.join(root,`docs/previews/${style}.png`));
    const hero=fs.readFileSync(path.join(root,`examples/generated/${style}/assets/hero.svg`),'utf8');
    const card=fs.readFileSync(path.join(root,`examples/generated/${style}/assets/project-pocket-assistant.svg`),'utf8');
    const strip=fs.readFileSync(path.join(root,`examples/generated/${style}/assets/view-all.svg`),'utf8');
    const svgHeight=source=>Number(/<svg[^>]+\bheight="(\d+)"/.exec(source)[1]);
    const cardY=svgHeight(hero)+16;
    const stripY=cardY+svgHeight(card)+16;
    const height=stripY+svgHeight(strip)+8;
    const mini=`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="${height}" viewBox="0 0 840 ${height}"><rect width="840" height="${height}" fill="${style==='blueprint'?'#0b2024':style==='minimal'?'#eef1f5':'#f3efdf'}"/><svg y="0">${hero.replace(/<\?xml[^>]+>/,'')}</svg><svg y="${cardY}">${card}</svg><svg y="${stripY}">${strip}</svg></svg>`;
    await sharp(Buffer.from(mini)).png().toFile(path.join(root,`docs/previews/${style}-collection.png`));
    console.log(`Rendered ${style} previews`);
  }
} catch(error) {console.error(error.message);process.exitCode=1;}
