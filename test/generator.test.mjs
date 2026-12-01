import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readConfig, renderFiles, generate, safeURL, estimatedWidth } from '../scripts/generate.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base=JSON.parse(fs.readFileSync(path.join(root,'examples/configs/comic.json'),'utf8'));
function fixture(t,edit=()=>{}) {
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'readme-studio-test-'));
  t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  const config=structuredClone(base);edit(config);
  const file=path.join(temp,'profile.json');fs.writeFileSync(file,JSON.stringify(config));
  return {temp,file,config};
}
test('all three styles generate linked, self-contained vector profiles',t=>{
  for(const style of ['comic','blueprint','minimal']) {
    const {temp,file}=fixture(t,c=>c.style=style); const out=path.join(temp,'output');
    generate(file,out);
    const md=fs.readFileSync(path.join(out,'README.md'),'utf8');
    assert.ok(!md.includes('<details>'));assert.ok(!md.includes('Project links and descriptions'));assert.match(md,/Demo project/);
    for(const match of md.matchAll(/src="\.\/([^" ]+)"/g)) assert.ok(fs.existsSync(path.join(out,match[1])));
    for(const p of base.projects) {assert.ok(md.includes(`href="${p.url}"`)); const svg=fs.readFileSync(path.join(out,`assets/project-${p.id}.svg`),'utf8');assert.ok(svg.includes('DEMO /'));assert.ok(!svg.includes('data:'));assert.ok(!svg.includes('<script'));}
    assert.ok(fs.existsSync(path.join(out,'preview.html')));
  }
});
test('config-relative raster files are embedded byte-for-byte',t=>{
  const {temp,file,config}=fixture(t);
  const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4XcAAAAASUVORK5CYII=','base64');
  fs.mkdirSync(path.join(temp,'images'));fs.writeFileSync(path.join(temp,'images/pixel.png'),bytes);
  config.portrait='images/pixel.png';config.projects[0].image='images/pixel.png';
  fs.writeFileSync(file,JSON.stringify(config));
  const files=renderFiles(readConfig(file));
  for(const name of ['assets/hero.svg','assets/project-shortcut-lab.svg']) {
    const payload=files.get(name).match(/data:image\/png;base64,([^" ]+)/)[1];
    assert.deepEqual(Buffer.from(payload,'base64'),bytes);
    assert.ok(!files.get(name).includes(temp));
  }
});
test('untrusted text is escaped in SVG and README',t=>{
  const {file}=fixture(t,c=>{c.name='Alex <&> "R"';c.projects[0].name='<script>&';});
  const files=renderFiles(readConfig(file));
  assert.ok(files.get('assets/hero.svg').includes('Alex &lt;&amp;&gt; &quot;R&quot;'));
  assert.ok(!files.get('README.md').includes('<script>'));
  assert.ok(files.get('README.md').includes('&lt;script&gt;&amp;'));
});
test('link schemes and URL credentials are restricted',()=>{
  for(const url of ['javascript:alert(1)','data:text/html,x','file:///private','https://user:pass@example.com']) assert.throws(()=>safeURL(url));
  assert.throws(()=>safeURL('mailto:hello@example.com'));
  assert.equal(safeURL('mailto:hello@example.com','contact',true),'mailto:hello@example.com');
  assert.equal(safeURL('https://example.com/?a=1&b=2'),'https://example.com/?a=1&b=2');
});
test('duplicate and unsafe project filenames are rejected',t=>{
  const a=fixture(t,c=>c.projects[1].id=c.projects[0].id);assert.throws(()=>readConfig(a.file),/unique lowercase slug/);
  const b=fixture(t,c=>c.projects[0].id='../README');assert.throws(()=>readConfig(b.file),/unique lowercase slug/);
});
test('unknown styles, keys, and invalid demo flags fail early',t=>{
  for(const edit of [c=>c.style='unknown',c=>c.headlne='typo',c=>c.projects[0].demo='yes']) {
    const {file}=fixture(t,edit);assert.throws(()=>readConfig(file));
  }
});
test('unsupported or oversized local images are rejected',t=>{
  const {temp,file,config}=fixture(t);
  fs.writeFileSync(path.join(temp,'unsafe.svg'),'<svg><script/></svg>');config.projects[0].image='unsafe.svg';
  fs.writeFileSync(file,JSON.stringify(config));assert.throws(()=>readConfig(file),/PNG, JPEG, or WebP/);
  fs.writeFileSync(path.join(temp,'huge.png'),Buffer.alloc(2*1024*1024+1));config.projects[0].image='huge.png';
  fs.writeFileSync(file,JSON.stringify(config));assert.throws(()=>readConfig(file),/2 MiB/);
});
test('remote image URLs are never fetched',t=>{
  const {file}=fixture(t,c=>c.projects[0].image='https://example.com/picture.png');
  assert.throws(()=>readConfig(file),/local image/);
});
test('overlong descriptions fail before output writes',t=>{
  const {temp,file}=fixture(t,c=>c.projects[0].description='W'.repeat(91));
  const out=path.join(temp,'out');assert.throws(()=>generate(file,out),/1–90/);assert.ok(!fs.existsSync(out));
});
test('existing files are preserved without an ownership manifest',t=>{
  const {temp,file}=fixture(t);const out=path.join(temp,'out');fs.mkdirSync(out);fs.writeFileSync(path.join(out,'README.md'),'keep me');
  assert.throws(()=>generate(file,out),/Refusing to overwrite/);
  assert.throws(()=>generate(file,out,{force:true}),/Refusing to overwrite/);
  assert.equal(fs.readFileSync(path.join(out,'README.md'),'utf8'),'keep me');
  assert.ok(!fs.existsSync(path.join(out,'assets')));
});
test('force replaces owned files and leaves unrelated files intact',t=>{
  const {temp,file,config}=fixture(t);const out=path.join(temp,'out');generate(file,out);
  fs.writeFileSync(path.join(out,'notes.txt'),'keep');config.headline='A refreshed introduction.';fs.writeFileSync(file,JSON.stringify(config));
  assert.throws(()=>generate(file,out),/Refusing to overwrite/);
  generate(file,out,{force:true});
  assert.match(fs.readFileSync(path.join(out,'assets/hero.svg'),'utf8'),/refreshed introduction/);
  assert.equal(fs.readFileSync(path.join(out,'notes.txt'),'utf8'),'keep');
});
test('preflight refuses a newly colliding unowned asset before writing',t=>{
  const {temp,file,config}=fixture(t);const out=path.join(temp,'out');generate(file,out);
  const original=fs.readFileSync(path.join(out,'README.md'),'utf8');
  config.projects[0].id='new-project';fs.writeFileSync(file,JSON.stringify(config));
  fs.writeFileSync(path.join(out,'assets/project-new-project.svg'),'private');
  assert.throws(()=>generate(file,out,{force:true}),/Refusing to overwrite/);
  assert.equal(fs.readFileSync(path.join(out,'README.md'),'utf8'),original);
});
test('output junctions and symlinks are refused',t=>{
  const {temp,file}=fixture(t);const actual=path.join(temp,'actual');fs.mkdirSync(actual);
  const link=path.join(temp,'linked');
  try {fs.symlinkSync(actual,link,process.platform==='win32'?'junction':'dir');}catch(e){if(['EPERM','EACCES'].includes(e.code)){t.skip('No symlink privilege');return;}throw e;}
  assert.throws(()=>generate(file,link),/symlink/);assert.deepEqual(fs.readdirSync(actual),[]);
});
test('CLI errors have non-zero exit codes and useful output',t=>{
  const {file}=fixture(t);
  const bad=spawnSync(process.execPath,[path.join(root,'scripts/generate.mjs'),'--config',file,'--wat'],{encoding:'utf8'});
  assert.equal(bad.status,1);assert.match(bad.stderr,/Unknown option/);
  const help=spawnSync(process.execPath,[path.join(root,'scripts/generate.mjs'),'--help'],{encoding:'utf8'});
  assert.equal(help.status,0);assert.match(help.stdout,/Usage:/);
});
test('schema hint and BOM configs are accepted',t=>{
  const {file,config}=fixture(t,c=>c.$schema='../../config.schema.json');
  fs.writeFileSync(file,'\uFEFF'+JSON.stringify(config));assert.equal(readConfig(file).style,'comic');
});
test('text width estimates account for wide glyphs',()=>{
  assert.ok(estimatedWidth('WWW',20)>estimatedWidth('iii',20));
  assert.ok(estimatedWidth('界界界',20)>estimatedWidth('abc',20));
});
