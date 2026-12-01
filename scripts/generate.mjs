#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import { normalizeConfig } from './config.mjs';
import { fail, text } from './shared.mjs';
import { renderFiles } from './render.mjs';
export { palettes, renderFiles, hero, projectCard, moreCard, footer, estimatedWidth } from './render.mjs';
export { escapeXML, safeURL } from './shared.mjs';
const LIMIT = 2 * 1024 * 1024;
function raster(file, base, field) {
  if (file === undefined) return null;
  const input = text(file, field, 1024);
  if (/^[a-z]+:\/\//i.test(input)) fail(`${field}: use a local image, not a remote URL.`);
  const absolute = path.resolve(base, input);
  const stat = fs.statSync(absolute);
  if (!stat.isFile() || stat.size > LIMIT) fail(`${field}: image must be a file of at most 2 MiB.`);
  const bytes = fs.readFileSync(absolute);
  let mime;
  if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mime = 'image/png';
  else if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) mime = 'image/jpeg';
  else if (bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP') mime = 'image/webp';
  else fail(`${field}: expected a PNG, JPEG, or WebP file. SVG inputs are intentionally not embedded.`);
  return { uri: `data:${mime};base64,${bytes.toString('base64')}`, bytes: bytes.length };
}
export function readConfig(filename) {
  const absolute = path.resolve(filename);
  const raw = JSON.parse(fs.readFileSync(absolute, 'utf8').replace(/^\uFEFF/, ''));
  return normalizeConfig(raw, (file, field) => raster(file, path.dirname(absolute), field));
}

function noSymlinks(target) {
  let current=path.resolve(target);
  while (true) {
    if (fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink()) fail(`Refusing output through a symlink: ${current}`);
    const parent=path.dirname(current);if(parent===current) break;current=parent;
  }
}
export function generate(configPath,outPath,{force=false}={}) {
  const c=readConfig(configPath);const files=renderFiles(c);const out=path.resolve(outPath);
  noSymlinks(out);
  if (fs.existsSync(out) && !fs.statSync(out).isDirectory()) fail('Output path must be a directory.');
  const manifestPath=path.join(out,'.readme-studio.json');
  noSymlinks(manifestPath);
  let owned=[];
  if (force && fs.existsSync(manifestPath)) {
    const old=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
    if(old.generator!=='readme-studio' || !Array.isArray(old.files)) fail('Output manifest is invalid; choose a fresh directory.');
    owned=old.files;
  }
  for(const [name] of files) {
    const dest=path.join(out,name);noSymlinks(dest);
    if (fs.existsSync(dest) && (!force || !owned.includes(name))) fail(`Refusing to overwrite ${dest}. Use a fresh output directory, or --force for existing generated files.`);
  }
  if (fs.existsSync(manifestPath) && !force) fail('Output already contains a generation manifest. Use --force or a fresh directory.');
  fs.mkdirSync(path.join(out,'assets'),{recursive:true});
  for(const [name,content] of files) fs.writeFileSync(path.join(out,name),content,'utf8');
  const entries=[...files].map(([name,content])=>({name,sha256:createHash('sha256').update(content).digest('hex')}));
  fs.writeFileSync(manifestPath,JSON.stringify({generator:'readme-studio',version:1,style:c.style,files:[...files.keys()],checksums:entries},null,2)+'\n');
  return {out,files:files.size,style:c.style,embeddedBytes:(c.portrait?.bytes??0)+c.projects.reduce((n,p)=>n+(p.image?.bytes??0),0)};
}
export function parseArgs(args,allowed) {
  const result={};
  for(let i=0;i<args.length;i++) {
    const arg=args[i];
    if (!allowed.includes(arg)) fail(`Unknown option: ${arg}`);
    if (Object.hasOwn(result,arg)) fail(`Duplicate option: ${arg}`);
    if(['--help','--force'].includes(arg)) result[arg]=true;
    else { const value=args[++i];if(!value || value.startsWith('--')) fail(`Missing value for ${arg}`);result[arg]=value; }
  }
  return result;
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const args=parseArgs(process.argv.slice(2),['--config','--out','--force','--help']);
    if(args['--help']) console.log('Usage: node scripts/generate.mjs --config profile.json [--out output] [--force]\nGenerates a README, self-contained SVG assets, and preview.html. Node.js 22+.');
    else {
      if(!args['--config']) fail('Supply --config profile.json. Use --help for usage.');
      const result=generate(args['--config'],args['--out']??'output',{force:!!args['--force']});
      console.log(`Generated ${result.files} files (${result.style}) in ${result.out}`);
      if(result.embeddedBytes>3*1024*1024) console.warn('Large embedded images: consider compressing originals before regenerating.');
      console.log('Open preview.html to review desktop and narrow layouts. Links have not been checked.');
    }
  } catch(error) { console.error(`README Studio: ${error.message}`);process.exitCode=1; }
}
