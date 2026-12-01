import { normalizeConfig, colorKeys } from './config.mjs';
import palettes from '../styles/palettes.mjs';
import { safeURL } from './shared.mjs';
export function normalizeDestination(value,mail=false){
  const raw=String(value??'').trim();if(!raw)return '';
  const url=/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:raw.startsWith('//')?`https:${raw}`:`https://${raw}`;
  return safeURL(url,'Destination',mail);
}
const clean=(value,max,fallback='')=>String(value??'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,max)||fallback;
const draftURL=(value,mail=false)=>{try{return normalizeDestination(value,mail);}catch{return '';}};
export function normalizeDraft(raw,resolveImage=()=>null){
  const c=structuredClone(raw);c.style=Object.hasOwn(palettes,c.style)?c.style:'comic';
  c.name=clean(c.name,40,'Your name');c.username=clean(c.username,39,'your-handle');
  if(!/^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(c.username)||c.username.includes('--'))c.username='your-handle';
  c.headline=clean(c.headline,85,'Your introduction goes here.');
  c.colors=Object.fromEntries(Object.entries(c.colors||{}).filter(([k,v])=>colorKeys.includes(k)&&/^#[a-f\d]{6}$/i.test(v)));
  c.hero={...c.hero,url:draftURL(c.hero?.url)};
  c.moreProjects={...c.moreProjects,url:draftURL(c.moreProjects?.url)};
  c.footer={...c.footer,url:draftURL(c.footer?.url,true)};
  const projects=Array.isArray(c.projects)?c.projects:[];
  c.projects=(projects.length?projects:[{id:'empty-preview',name:'',description:'',tags:[]}]).map((p,i)=>({...p,id:p.id||`draft-${i+1}`,name:clean(p.name,36,'New project'),description:clean(p.description,90,'Add a short description.'),category:clean(p.category,30),tags:(p.tags||[]).filter(t=>String(t).trim()).slice(0,3).map(t=>clean(t,16)),url:draftURL(p.url),artwork:p.artwork||'none'}));
  const normalized=normalizeConfig(c,resolveImage);if(!projects.length)normalized.projects=[];return normalized;
}
export function scopeSVG(source,prefix){
  const ids=new Map([...source.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],`${prefix}-${m[1]}`]));
  return source.replace(/\bid="([^"]+)"/g,(_,id)=>`id="${ids.get(id)}"`).replace(/url\(#([^)]*)\)/g,(_,id)=>`url(#${ids.get(id)||id})`).replace(/aria-labelledby="([^"]+)"/g,(_,value)=>`aria-labelledby="${value.split(' ').map(id=>ids.get(id)||id).join(' ')}"`);
}
