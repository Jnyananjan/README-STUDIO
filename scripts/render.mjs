import palettes from '../styles/palettes.mjs';
import { escapeXML, fail } from './shared.mjs';
const FONT = 'Arial,Helvetica,sans-serif';
export { palettes };
// Conservative glyph estimates keep generated text within a known box without a browser.
export function estimatedWidth(value, size) {
  return [...value].reduce((sum,ch) => sum + (/\s/.test(ch) ? .32 : /[ilI1.,:;'|!]/.test(ch) ? .32 : /[MW@%]/.test(ch) ? .94 : ch.codePointAt(0) > 0x2fff ? 1 : .64),0) * size;
}
function fit(value, size, max, min = 12) {
  while (size > min && estimatedWidth(value,size) > max) size -= .5;
  if (estimatedWidth(value,size) > max) fail(`Text will not fit: "${value}". Shorten it.`);
  return size;
}
function wrap(value,size,max){
  const words=[];for(const word of value.split(/\s+/)){let chunk='';for(const ch of word){if(chunk&&estimatedWidth(chunk+ch,size)>max){words.push(chunk);chunk='';}chunk+=ch;}if(chunk)words.push(chunk);}
  const result=[];let line='';for(const word of words){const next=line?`${line} ${word}`:word;if(line&&estimatedWidth(next,size)>max){result.push(line);line=word;}else line=next;}if(line)result.push(line);return result;
}
const edit=(key,content)=>`<g data-edit="${escapeXML(key)}">${content}</g>`;
const palette=c=>({...palettes[c.style],...(c.colors||{})});
const label = (x,y,value,size=12,fill='currentColor',extra='') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${escapeXML(value)}</text>`;
function lines(x,y,items,size,fill,lineHeight=22,extra='') { return items.map((s,i) => label(x,y+i*lineHeight,s,size,fill,extra)).join(''); }
function pattern(p) {
  if (p.pattern === 'none') return '';
  return p.pattern === 'grid' ? '<pattern id="texture" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-width=".5" opacity=".18"/></pattern>' : '<pattern id="texture" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" opacity=".16"/></pattern>';
}
function frame(p,height) {
  return `${p.shadow ? `<rect x="${10+p.shadow}" y="${10+p.shadow}" width="816" height="${height-24}" fill="${p.ink}"/>` : ''}<g clip-path="url(#card-clip)"><rect x="10" y="10" width="816" height="${height-24}" rx="${p.radius}" fill="${p.paper}" stroke="${p.ink}" stroke-width="${p.border}"/>`;
}
function svg(p,height,title,description,body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="840" height="${height}" viewBox="0 0 840 ${height}" role="img" aria-labelledby="title description"><title id="title">${escapeXML(title)}</title><desc id="description">${escapeXML(description)}</desc><defs>${pattern(p)}<clipPath id="card-clip"><rect x="10" y="10" width="816" height="${height-24}" rx="${p.radius}"/></clipPath></defs><g font-family="${FONT}" color="${p.ink}" fill="${p.ink}">${body}</g><rect x="10" y="10" width="816" height="${height-24}" rx="${p.radius}" fill="none" stroke="${p.ink}" stroke-width="${p.border}"/></g></svg>\n`;
}
function texture(p,x,y,w,h) { return p.pattern === 'none' ? '' : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#texture)"/>`; }
function arrow(x,y,p) { return `<path d="M${x} ${y+12}l12-12m-10 0h10v10" fill="none" stroke="${p.accentInk}" stroke-width="2"/>`; }
function art(p,type) {
  const a = p.accent, b = p.secondary, ink = p.ink, paper = p.paper;
  const keypad = `<g transform="rotate(-8 130 84)"><rect x="56" y="29" width="156" height="117" rx="8" fill="${paper}" stroke="${ink}" stroke-width="3"/>${Array.from({length:9},(_,i)=>`<rect x="${68+i%3*29}" y="${41+Math.floor(i/3)*29}" width="21" height="21" rx="2" fill="${b}" stroke="${ink}" stroke-width="2"/>`).join('')}<rect x="163" y="42" width="35" height="36" fill="${ink}"/><path d="M168 67l7-9 7 6 9-15" fill="none" stroke="${a}" stroke-width="2"/><circle cx="181" cy="107" r="15" fill="${a}" stroke="${ink}" stroke-width="3"/></g>`;
  const terminal = `<g transform="rotate(-5 130 84)"><rect x="30" y="24" width="206" height="130" rx="6" fill="${paper}" stroke="${ink}" stroke-width="3"/><path d="M30 49H236" stroke="${ink}" stroke-width="2"/><circle cx="44" cy="37" r="4" fill="${a}"/><circle cx="58" cy="37" r="4" fill="${b}"/><rect x="43" y="62" width="163" height="29" rx="3" fill="${b}"/><path d="M55 76H174" stroke="${paper}" stroke-width="3"/><rect x="74" y="104" width="148" height="29" rx="3" fill="${a}"/><path d="M85 119H197" stroke="${p.accentInk}" stroke-width="3"/></g>`;
  const robot = `<path d="M15 144Q70 90 134 133T255 113" fill="none" stroke="${p.artInk}" stroke-width="5" opacity=".6"/><g transform="rotate(-9 130 83)"><rect x="57" y="62" width="154" height="68" rx="9" fill="${paper}" stroke="${ink}" stroke-width="3"/><rect x="46" y="75" width="24" height="58" rx="6" fill="${ink}"/><rect x="199" y="75" width="24" height="58" rx="6" fill="${ink}"/><rect x="105" y="74" width="56" height="41" fill="${b}" stroke="${ink}" stroke-width="2"/><path d="M132 74V39H179" fill="none" stroke="${ink}" stroke-width="4"/><rect x="75" y="26" width="113" height="24" fill="${a}" stroke="${ink}" stroke-width="2"/>${[0,1,2,3,4].map(i=>`<circle cx="${87+i*22}" cy="38" r="4" fill="${p.accentInk}"/>`).join('')}</g>`;
  const web = `<g transform="rotate(-4 130 84)"><rect x="25" y="23" width="216" height="135" rx="5" fill="${paper}" stroke="${ink}" stroke-width="3"/><path d="M25 47H241" stroke="${ink}" stroke-width="2"/><circle cx="40" cy="35" r="4" fill="${a}"/><path d="M53 35H104" stroke="${ink}" stroke-width="3"/><rect x="39" y="60" width="74" height="81" fill="${b}"/><rect x="126" y="60" width="100" height="17" fill="${a}"/><path d="M126 92H218M126 105H204M126 118H213M126 131H186" stroke="${ink}" stroke-width="3" opacity=".7"/></g>`;
  return ({keypad,terminal,robot,web})[type];
}
function image(picture,x,y,width,height,fitMode='contain') {
  return `<image x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid ${fitMode === 'cover' ? 'slice' : 'meet'}" xlink:href="${picture.uri}"/>`;
}
export function hero(c){
  const p=palette(c),hasImage=!!c.portrait,width=hasImage?515:758;
  const nameSize=fit(c.name,48,width,13);let headlineSize=19,headline=wrap(c.headline,headlineSize,width);while(headline.length>(hasImage?3:2)&&headlineSize>12){headlineSize-=.5;headline=wrap(c.headline,headlineSize,width);}
  const body=`${frame(p,hasImage?280:248)}<rect x="12" y="12" width="812" height="37" rx="${Math.min(p.radius,6)}" fill="${p.accent}"/>${edit('hero.eyebrow',label(30,36,c.hero.eyebrow,fit(c.hero.eyebrow,11,760,8),p.accentInk,'font-weight="700" letter-spacing="1"'))}${c.hero.showUsername?edit('profile.username',label(30,87,`@${c.username}`,14,p.muted)):''}${edit('profile.name',label(28,145,c.name,nameSize,p.ink,'font-weight="900" letter-spacing="-1"'))}${edit('profile.headline',lines(30,182,headline,headlineSize,p.muted,25))}${hasImage?edit('profile.portrait',`<rect x="584" y="62" width="224" height="184" rx="${p.radius}" fill="${p.art}"/><svg x="584" y="62" width="224" height="184" viewBox="0 0 266 180">${image(c.portrait,0,0,266,180)}</svg>`):''}`;
  return svg(p,hasImage?280:248,`${c.name} — ${c.headline}`,`GitHub profile for ${c.name}. ${c.headline}`,body);
}
export function projectCard(c,project,index){
  const p=palette(c),prefix=`projects.${index}`,hasArt=!!project.image||project.artwork!=='none',x=hasArt?298:30,width=hasArt?498:766;
  const category=[project.demo?'DEMO':'',project.category.toUpperCase()].filter(Boolean).join(' / ');
  let descSize=17,desc=wrap(project.description,descSize,width);while(desc.length>2&&descSize>10){descSize-=.5;desc=wrap(project.description,descSize,width);}
  const number=String(index+1).padStart(3,'0'),tagWidth=width/Math.max(1,project.tags.length);
  const drawing=hasArt?edit(`${prefix}.image`,`<rect x="12" y="44" width="264" height="182" fill="${project.image?p.paper:p.art}"/>${project.image?'':texture(p,12,44,264,182)}<svg x="12" y="44" width="264" height="182" viewBox="0 0 266 180">${project.image?image(project.image,0,0,266,180,project.fit):art(p,project.artwork)}</svg><path d="M277 44V226" stroke="${p.ink}" stroke-width="${p.border}"/>`):'';
  const hasButton=Boolean(project.url&&project.showButton&&project.buttonLabel);
  const height=hasButton?264:240;
  const buttonText=project.buttonLabel.toUpperCase();
  const buttonWidth=Math.min(width,Math.max(144,Math.ceil(estimatedWidth(buttonText,13))+58));
  const button=hasButton?edit(`${prefix}.buttonLabel`,`<rect x="${x}" y="199" width="${buttonWidth}" height="36" rx="${Math.min(p.radius,5)}" fill="${p.accent}" stroke="${p.ink}" stroke-width="1.5"/>${label(x+14,222,buttonText,fit(buttonText,13,buttonWidth-51,8),p.accentInk,'font-weight="700"')}${arrow(x+buttonWidth-26,211,p)}`):'';
  return svg(p,height,`${project.name}${project.demo?' — demo project':''}`,`${project.description} ${project.tags.join(', ')}.`,`${frame(p,height)}<rect x="12" y="12" width="812" height="31" fill="${p.accent}"/>${edit('seriesLabel',label(27,33,c.seriesLabel,fit(c.seriesLabel,10,690,7),p.accentInk,'font-weight="700" letter-spacing="1"'))}${c.showNumbers?label(775,33,`#${number}`,10,p.accentInk,'font-weight="700"'):''}${drawing}${edit(`${prefix}.category`,label(x,66,category,fit(category,10,width,8),p.muted,'font-weight="700" letter-spacing="1"'))}${edit(`${prefix}.name`,label(x-2,108,project.name,fit(project.name,34,width,12),p.ink,'font-weight="900" letter-spacing="-.5"'))}${edit(`${prefix}.description`,lines(x,136,desc,descSize,p.muted,22))}${edit(`${prefix}.tags`,project.tags.map((tag,i)=>label(x+i*tagWidth,188,tag.toUpperCase(),fit(tag.toUpperCase(),11,tagWidth-10,7),p.muted,'font-weight="700"')).join(''))}${button}`);
}
export function moreCard(c){
  const p=palette(c),m=c.moreProjects,button=m.url&&m.label?edit('more.label',`<rect x="570" y="26" width="230" height="33" rx="${Math.min(p.radius,5)}" fill="${p.accent}" stroke="${p.ink}" stroke-width="1.5"/>${label(585,48,m.label.toUpperCase(),fit(m.label.toUpperCase(),12,175,8),p.accentInk,'font-weight="700"')}${arrow(773,36,p)}`):'';
  return svg(p,92,m.title||m.label,m.subtitle,`${frame(p,92)}${edit('more.title',label(30,40,m.title,fit(m.title,21,m.url?510:765,10),p.ink,'font-weight="900"'))}${edit('more.subtitle',label(31,62,m.subtitle,fit(m.subtitle,14,m.url?510:765,9),p.muted))}${button}`);
}
export function footer(c){
  const p=palette(c),value=c.footer.text;
  return svg(p,68,value,'README credit footer.',`${frame(p,68)}<rect x="12" y="12" width="25" height="40" rx="${Math.min(p.radius,3)}" fill="${p.accent}"/><rect x="799" y="12" width="25" height="40" rx="${Math.min(p.radius,3)}" fill="${p.accent}"/>${edit('footer.text',label(418,38,value,fit(value,14,720,8),p.ink,'font-weight="700" text-anchor="middle"'))}`);
}
function readme(c){
  const img=(name,alt)=>`<img src="./assets/${name}.svg" width="840" alt="${escapeXML(alt)}">`;
  const link=(url,content)=>url?`<a href="${escapeXML(url)}">${content}</a>`:content;
  const parts=[];
  if(c.hero.enabled)parts.push(link(c.hero.url,img('hero',`${c.name}. ${c.headline}`)));
  for(const project of c.projects)parts.push(link(project.url,img(`project-${project.id}`,`${project.demo?'Demo project: ':''}${project.name}. ${project.description} ${project.tags.join(', ')}`)));
  if(c.moreProjects.enabled)parts.push(link(c.moreProjects.url,img('view-all',c.moreProjects.title||c.moreProjects.label)));
  if(c.footer.enabled)parts.push(link(c.footer.url,img('footer',c.footer.text)));
  return `<p align="center">\n${parts.join('<br>\n')}\n</p>\n`;
}
function preview(c,readmeBody) {
  const artwork=readmeBody.replace('<details>','<details open>');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>README Studio preview</title><style>body{margin:0;background:#0d1117;color:#e6edf3;font:16px Arial,sans-serif}main{max-width:900px;margin:auto;padding:24px}h1{font-size:20px}a{color:#80bfff}img{max-width:100%;height:auto;vertical-align:middle}p{margin:12px 0}details{line-height:1.6}summary{cursor:pointer}.note{color:#b6bec8;font-size:13px}.narrow{width:375px;max-width:100%;border:1px solid #53606d;padding:12px;box-sizing:border-box}.narrow h2{font-size:16px}</style><main><h1>${escapeXML(c.name)} / ${escapeXML(c.style)} preview</h1><p class="note">Local visual approximation, not GitHub's renderer. External destinations are not checked. Below: full width, followed by a narrow 375px frame.</p>${artwork}<hr><section class="narrow"><h2>Narrow preview</h2>${artwork}</section></main></html>\n`;
}
export function renderFiles(c){
  const md=readme(c),files=new Map([['README.md',md],['preview.html',preview(c,md)]]);
  if(c.hero.enabled)files.set('assets/hero.svg',hero(c));
  c.projects.forEach((p,i)=>files.set(`assets/project-${p.id}.svg`,projectCard(c,p,i)));
  if(c.moreProjects.enabled)files.set('assets/view-all.svg',moreCard(c));
  if(c.footer.enabled)files.set('assets/footer.svg',footer(c));
  return files;
}
