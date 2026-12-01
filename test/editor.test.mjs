import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDraft, normalizeDestination, scopeSVG } from '../scripts/draft.mjs';
import { normalizeConfig } from '../scripts/config.mjs';
import { renderFiles } from '../scripts/render.mjs';
const source=()=>({style:'comic',name:'Alex Rivera',username:'alex-rivera',headline:'Making useful things.',projects:[{id:'sample',name:'Sample',description:'A project.',tags:[]}]});
test('blank new cards stay visible in draft while export requires real content',()=>{
 const raw=source();raw.projects.push({id:'new-card',name:'',description:'',tags:[],url:''});
 const draft=normalizeDraft(raw);assert.equal(draft.projects.length,2);assert.equal(draft.projects[1].name,'New project');
 assert.ok(renderFiles(draft).get('assets/project-new-card.svg').includes('New project'));
 assert.throws(()=>normalizeConfig(raw),/projects\[1\].name/);
});
test('in-progress invalid destinations do not freeze draft rendering',()=>{
 const raw=source();raw.projects[0].url='javascript:alert(1)';
 assert.equal(normalizeDraft(raw).projects[0].url,null);assert.ok(renderFiles(normalizeDraft(raw)).has('assets/project-sample.svg'));
 assert.throws(()=>normalizeConfig(raw),/scripts or data URLs/);
});
test('empty project lists preview without a ghost card but cannot export',()=>{
 const raw=source();raw.projects=[];const draft=normalizeDraft(raw);assert.equal(draft.projects.length,0);assert.ok(![...renderFiles(draft).keys()].some(n=>n.startsWith('assets/project-')));assert.throws(()=>normalizeConfig(raw),/1–8/);
});
test('default cards have no preset artwork or standalone link sections',()=>{
 const config=normalizeConfig(source()),files=renderFiles(config),card=files.get('assets/project-sample.svg'),hero=files.get('assets/hero.svg'),md=files.get('README.md');
 assert.equal(config.projects[0].artwork,'none');assert.ok(!card.includes('<image'));assert.ok(!hero.includes('<image'));assert.ok(!hero.includes('rotate(-8'));assert.ok(!md.includes('<a '));assert.ok(!md.includes('<details>'));assert.ok(!md.includes('GitHub</a>'));assert.ok(!md.includes('Portfolio</a>'));
});
test('the global color override reaches every generated SVG',()=>{
 const raw=source();raw.colors={paper:'#101122',accent:'#77eeaa',ink:'#eeeeff'};raw.moreProjects={url:'https://example.com/'};const files=renderFiles(normalizeConfig(raw));
 for(const [name,svg]of files)if(name.endsWith('.svg')){assert.ok(svg.includes('#77eeaa'),name);assert.ok(svg.includes('#101122'),name);}
 assert.throws(()=>normalizeConfig({...raw,colors:{accent:'url(https://evil.example)'}}),/six-digit hex/);
});
test('footer and view-more contents, links, and visibility round-trip',()=>{
 const raw=source();raw.footer={text:'Made by someone else',url:'mailto:hello@example.com'};raw.moreProjects={title:'OTHER BUILDS',subtitle:'Find everything here.',label:'Visit archive',url:'https://example.com/#work'};
 const files=renderFiles(normalizeConfig(raw)),md=files.get('README.md');assert.ok(files.get('assets/footer.svg').includes('Made by someone else'));assert.ok(files.get('assets/view-all.svg').includes('OTHER BUILDS'));assert.ok(md.includes('mailto:hello@example.com'));assert.ok(md.includes('https://example.com/#work'));
 raw.hero={enabled:false};raw.footer.enabled=false;raw.moreProjects.enabled=false;const hidden=renderFiles(normalizeConfig(raw));assert.ok(!hidden.has('assets/footer.svg'));assert.ok(!hidden.has('assets/view-all.svg'));assert.ok(!hidden.has('assets/hero.svg'));
});
test('destinations accept missing https but never script or data schemes',()=>{
 assert.equal(normalizeDestination('example.com/work'),'https://example.com/work');assert.equal(normalizeDestination('github.com/alex/repo'),'https://github.com/alex/repo');assert.equal(normalizeDestination(''),'');assert.equal(normalizeDestination('mailto:a@example.com',true),'mailto:a@example.com');for(const url of ['javascript:alert(1)','data:text/html,test'])assert.throws(()=>normalizeDestination(url));
});
test('inline previews have isolated SVG IDs and exports omit editor outlines',()=>{
 const files=renderFiles(normalizeConfig(source())),svg=files.get('assets/project-sample.svg'),scoped=scopeSVG(svg,'card-3');
 assert.ok(scoped.includes('id="card-3-card-clip"'));assert.ok(scoped.includes('url(#card-3-card-clip)'));assert.ok(scoped.includes('aria-labelledby="card-3-title card-3-description"'));assert.ok(svg.includes('data-edit="projects.0.name"'));assert.ok(!svg.includes('edit-outline'));
});
