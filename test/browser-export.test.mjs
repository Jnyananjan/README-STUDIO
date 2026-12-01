import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeZip, crc32 } from '../scripts/zip.mjs';
import { normalizeConfig } from '../scripts/config.mjs';
import { renderFiles } from '../scripts/render.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function entries(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),files=new Map();let offset=0;
  while(view.getUint32(offset,true)===0x04034b50){
    const size=view.getUint32(offset+18,true),nameLength=view.getUint16(offset+26,true),extra=view.getUint16(offset+28,true);
    assert.equal(view.getUint16(offset+8,true),0);
    assert.equal(view.getUint16(offset+6,true),0x800);
    const name=new TextDecoder().decode(bytes.slice(offset+30,offset+30+nameLength));
    const start=offset+30+nameLength+extra,data=bytes.slice(start,start+size);
    assert.equal(crc32(data),view.getUint32(offset+14,true));files.set(name,data);offset=start+size;
  }
  assert.equal(view.getUint32(offset,true),0x02014b50);
  const end=bytes.length-22;assert.equal(view.getUint32(end,true),0x06054b50);assert.equal(view.getUint32(end+16,true),offset);assert.equal(view.getUint16(end+10,true),files.size);
  return files;
}
test('ZIP CRC-32 agrees with the standard check vector',()=>{assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);});
test('ZIP preserves UTF-8 text and arbitrary image bytes',()=>{
  const image=Uint8Array.from([0,255,1,128,0,13,10]),input=new Map([['README.md','Hello ♥'],['images/portrait.png',image]]);
  const files=entries(makeZip(input));assert.equal(new TextDecoder().decode(files.get('README.md')),'Hello ♥');assert.deepEqual(files.get('images/portrait.png'),image);
});
test('ZIP refuses traversal and ambiguous filenames',()=>{for(const name of ['../x','/x','a/../x','a\\x','a//x'])assert.throws(()=>makeZip(new Map([[name,'x']])));});
test('browser-safe modules produce the same demo artifacts as CLI output',()=>{
  const raw=JSON.parse(fs.readFileSync(path.join(root,'examples/configs/comic.json'),'utf8'));
  const files=renderFiles(normalizeConfig(raw));
  const decoded=entries(makeZip(files));
  for(const [file,expected] of files)assert.equal(new TextDecoder().decode(decoded.get(file)),expected);
  assert.equal(files.get('README.md'),fs.readFileSync(path.join(root,'examples/generated/comic/README.md'),'utf8'));
});
test('browser renderer has no Node or external dependency imports',()=>{
  for(const file of ['config','render','shared','zip','draft','onboarding']){
    const source=fs.readFileSync(path.join(root,`scripts/${file}.mjs`),'utf8');
    assert.ok(!/from ['"](?:node:|https?:|[a-z@])/.test(source),file);
  }
});
