import palettes from '../styles/palettes.mjs';
import { fail, record, keys, text, safeURL } from './shared.mjs';
export const colorKeys=['paper','ink','muted','accent','accentInk','art','artInk','secondary'];
const bool=(value,field,fallback=true)=>{if(value===undefined)return fallback;if(typeof value!=='boolean')fail(`${field} must be true or false.`);return value;};
const optional=(value,field,max,fallback='')=>value===undefined?fallback:value===''?'':text(value,field,max);
const optionalURL=(value,field,mail=false)=>value===undefined||value===''?null:safeURL(value,field,mail);
export function normalizeConfig(raw, resolveImage = (file,field) => {if(file!==undefined)fail(`${field}: no image resolver supplied.`);return null;}) {
  record(raw,'config');
  keys(raw,['$schema','style','name','username','headline','portrait','projects','moreProjects','credit','footer','hero','colors','seriesLabel','showNumbers'],'config');
  const style=raw.style??'comic';if(!Object.hasOwn(palettes,style))fail(`style must be one of: ${Object.keys(palettes).join(', ')}.`);
  const name=text(raw.name,'name',40),username=text(raw.username,'username',39);
  if(!/^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(username)||username.includes('--'))fail('username must be a GitHub-style handle.');
  const headline=text(raw.headline,'headline',85),colors={};
  if(raw.colors!==undefined){record(raw.colors,'colors');keys(raw.colors,colorKeys,'colors');for(const [key,value]of Object.entries(raw.colors)){if(typeof value!=='string'||!/^#[a-f\d]{6}$/i.test(value))fail(`colors.${key} must be a six-digit hex color.`);colors[key]=value;}}
  const hero=raw.hero??{};record(hero,'hero');keys(hero,['enabled','eyebrow','showUsername','url'],'hero');
  const heroEnabled=bool(hero.enabled,'hero.enabled');
  if(!Array.isArray(raw.projects)||raw.projects.length<1||raw.projects.length>8)fail('projects must contain 1–8 projects.');
  const seen=new Set();
  const projects=raw.projects.map((p,i)=>{
    const field=`projects[${i}]`;record(p,field);keys(p,['id','name','description','category','tags','url','image','imageFit','artwork','demo','buttonLabel','showButton'],field);
    const id=text(p.id,`${field}.id`,48);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||seen.has(id))fail(`${field}.id must be a unique lowercase slug.`);seen.add(id);
    if(!Array.isArray(p.tags)||p.tags.length>3)fail(`${field}.tags must contain up to three labels.`);
    const artwork=p.artwork??'none';if(!['none','keypad','terminal','robot','web'].includes(artwork))fail(`${field}.artwork must be none, keypad, terminal, robot, or web.`);
    const fit=p.imageFit??'contain';if(!['contain','cover'].includes(fit))fail(`${field}.imageFit must be contain or cover.`);
    return {id,name:text(p.name,`${field}.name`,36),description:text(p.description,`${field}.description`,90),category:optional(p.category,`${field}.category`,30),tags:p.tags.map((t,j)=>text(t,`${field}.tags[${j}]`,16)),url:optionalURL(p.url,`${field}.url`),image:resolveImage(p.image,`${field}.image`),fit,artwork,demo:bool(p.demo,`${field}.demo`,false),showButton:bool(p.showButton,`${field}.showButton`),buttonLabel:optional(p.buttonLabel,`${field}.buttonLabel`,24,'Explore project')};
  });
  const more=raw.moreProjects??{};record(more,'moreProjects');keys(more,['enabled','label','title','subtitle','url'],'moreProjects');
  const moreEnabled=bool(more.enabled,'moreProjects.enabled');
  const credit=optional(raw.credit,'credit',40,name);
  const footer=raw.footer??{};record(footer,'footer');keys(footer,['enabled','text','url'],'footer');
  const footerEnabled=bool(footer.enabled,'footer.enabled');
  return {style,name,username,headline,portrait:resolveImage(raw.portrait,'portrait'),colors,seriesLabel:optional(raw.seriesLabel,'seriesLabel',48,'FEATURED PROJECTS'),showNumbers:bool(raw.showNumbers,'showNumbers'),projects,hero:{enabled:heroEnabled,eyebrow:optional(hero.eyebrow,'hero.eyebrow',48,'SELECTED WORK / PROFILE'),showUsername:bool(hero.showUsername,'hero.showUsername'),url:heroEnabled?optionalURL(hero.url,'hero.url'):null},moreProjects:{enabled:moreEnabled,label:optional(more.label,'moreProjects.label',22,'View all work'),title:optional(more.title,'moreProjects.title',46,'MORE IDEAS. MORE BUILDS.'),subtitle:optional(more.subtitle,'moreProjects.subtitle',80,'Explore the full collection.'),url:moreEnabled?optionalURL(more.url,'moreProjects.url'):null},credit,footer:{enabled:footerEnabled,text:optional(footer.text,'footer.text',100,`Made with love by ${credit}`),url:footerEnabled?optionalURL(footer.url,'footer.url',true):null}};
}
