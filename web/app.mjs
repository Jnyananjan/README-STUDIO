import { normalizeConfig, colorKeys } from '../scripts/config.mjs';
import { renderFiles, palettes } from '../scripts/render.mjs';
import { normalizeDestination, normalizeDraft, scopeSVG } from '../scripts/draft.mjs';
import { escapeXML } from '../scripts/shared.mjs';
import { makeZip } from '../scripts/zip.mjs';
const $=id=>document.getElementById(id),form=$('builder'),projects=$('projects'),uploads=new Map();
let nextId=1,timer,revision=0,pending=0,activeKey='',hoverKey='',testLinks=false,footerCustomized=false;
const types={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
const samples=[{name:'Shortcut Lab',description:'A tiny control deck for everyday workflows.',category:'Hardware / prototype',tags:'Microcontroller, Desktop tools, PCB design',demo:true},{name:'Pocket Assistant',description:'An experimental assistant for notes and ideas.',category:'Software / AI',tags:'TypeScript, AI APIs, Open source',demo:true}];
const colorLabels={paper:'Card background',ink:'Text & borders',muted:'Secondary text',accent:'Accent',accentInk:'Accent text',art:'Image panel',artInk:'Illustration detail',secondary:'Secondary accent'};
function setStatus(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function field(label,name,value='',options=''){return `<label>${label}<input data-field="${name}" value="${escapeXML(value)}" ${options}></label>`;}
function setColors(style){$('colorControls').innerHTML=colorKeys.map(key=>`<label class="color-control">${colorLabels[key]}<span><input type="color" data-color="${key}" value="${palettes[style][key]}" aria-label="${colorLabels[key]} picker"><input type="text" data-color-hex="${key}" value="${palettes[style][key]}" maxlength="7" spellcheck="false" aria-label="${colorLabels[key]} hex"></span></label>`).join('');}
function addProject(data={}, {activate=true}={}){
  if(projects.children.length>=8)return;
  if(activate){for(const existing of projects.children)existing.open=false;revealSection('projects');}
  const editor=document.createElement('details');editor.open=activate||projects.children.length===0;editor.className='project-editor';editor.dataset.uid=String(nextId++);editor.setAttribute('aria-label','Project details');
  editor.innerHTML=`
    <summary class="project-heading">
      <span class="project-identity"><strong></strong><span class="project-name">${escapeXML(data.name||'New project')}</span></span>
      <span class="project-disclosure" aria-hidden="true"></span>
    </summary>
    <div class="project-body">
      ${field('Project name','name',data.name,'maxlength="36" required')}
      ${field('Short description','description',data.description,'maxlength="90" required')}
      <details class="optional-details editor-disclosure">
        <summary>Link &amp; button</summary>
        <div class="details-content">
          <div class="visibility-row">${field('Project link','url',data.url,'type="text" inputmode="url" placeholder="github.com/you/project"')}<label class="visibility-check"><input data-field="linkEnabled" type="checkbox" checked aria-label="Enable project link"> Link</label></div>
          <div class="visibility-row">${field('Button label','buttonLabel',data.buttonLabel??'Explore project','maxlength="24"')}<label class="visibility-check"><input data-field="showButton" type="checkbox" ${data.showButton===false?'':'checked'} aria-label="Show project button"> Show</label></div>
          <p class="hint">The button appears when the project has a link.</p>
        </div>
      </details>
      <details class="optional-details editor-disclosure">
        <summary>Category &amp; tags</summary>
        <div class="details-content">
          <div class="visibility-row">${field('Category','category',data.category,'maxlength="30"')}<label class="visibility-check"><input data-field="showCategory" type="checkbox" checked aria-label="Show category"> Show</label></div>
          <div class="visibility-row">${field('Tech tags (up to 3)','tags',data.tags,'placeholder="React, TypeScript, APIs"')}<label class="visibility-check"><input data-field="showTags" type="checkbox" checked aria-label="Show tech tags"> Show</label></div>
          <p class="hint">Separate tags with commas, for example React, TypeScript, APIs.</p>
          <label class="check-label"><input data-field="demo" type="checkbox" ${data.demo?'checked':''}>Mark as demo work</label>
        </div>
      </details>
      <details class="optional-details editor-disclosure">
        <summary>Project image</summary>
        <div class="details-content">
          <div class="visibility-row"><label class="upload">Upload an image<input data-field="image" type="file" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG or WebP, up to 2 MB.</small></label><label class="visibility-check"><input data-field="showImage" type="checkbox" checked aria-label="Show project image"> Show</label></div>
          <label>Image framing<select data-field="imageFit"><option value="contain">Show full image</option><option value="cover">Fill &amp; crop</option></select></label>
          <button class="text-button" data-action="remove-image" type="button" hidden>Remove image</button>
        </div>
      </details>
      <div class="project-tools">
        <button type="button" class="text-button" data-action="up" aria-label="Move project up">↑ Move up</button>
        <button type="button" class="text-button" data-action="remove">Remove project</button>
      </div>
    </div>`;
  projects.append(editor);
  renumber();
  update();
  return editor;
}
function renumber(){[...projects.children].forEach((p,i)=>{p.querySelector('.project-heading strong').textContent=`Project ${i+1}`;p.querySelector('[data-action=up]').disabled=i===0;});$('projectCount').textContent=`${projects.children.length} / 8`;$('addProject').disabled=projects.children.length>=8;}
function currentRaw(){
  const list=[...projects.children].map(editor=>{const checked=name=>editor.querySelector("[data-field="+name+"]").checked;const value=name=>editor.querySelector(`[data-field=${name}]`).value.trim();return {id:`project-${editor.dataset.uid}`,name:value('name'),description:value('description'),category:checked('showCategory')?value('category'):'',tags:checked('showTags')?value('tags').split(',').map(s=>s.trim()).filter(Boolean):[],url:checked('linkEnabled')?value('url'):'',buttonLabel:value('buttonLabel'),showButton:editor.querySelector('[data-field=showButton]').checked,artwork:'none',imageFit:value('imageFit'),demo:editor.querySelector('[data-field=demo]').checked,...(editor.dataset.image&&checked('showImage')?{image:editor.dataset.image}:{})};});
  const visible=(toggle,id)=>$(toggle).checked?$(id).value.trim():'';
  return {style:form.querySelector('[name=style]:checked').value,name:$('name').value.trim(),username:$('username').value.trim(),headline:$('headline').value.trim(),colors:Object.fromEntries(colorKeys.map(key=>[key,form.querySelector(`[data-color-hex=${key}]`).value.trim()])),seriesLabel:visible('showSeries','seriesLabel'),showNumbers:$('showNumbers').checked,hero:{enabled:$('showHero').checked,eyebrow:visible('showHeroEyebrow','heroEyebrow'),showUsername:$('showUsername').checked,url:visible('linkHero','heroUrl')},projects:list,moreProjects:{enabled:$('showMore').checked,title:visible('showMoreTitle','moreTitle'),subtitle:visible('showMoreSubtitle','moreSubtitle'),label:visible('showMoreButton','moreLabel'),url:visible('linkMore','moreUrl')},footer:{enabled:$('showFooter').checked,text:$('footerText').value.trim(),url:visible('linkFooter','footerUrl')},...($('portrait').dataset.image&&$('showPortrait').checked?{portrait:$('portrait').dataset.image}:{})};
}
function resolveImage(key,field){if(key===undefined)return null;const file=uploads.get(key);if(!file)throw new Error(`${field}: please choose the image again.`);return {uri:file.uri,bytes:file.bytes.length};}
function normalizeURLs(raw){
  const c=structuredClone(raw);const url=(value,label,mail=false)=>{try{return normalizeDestination(value,mail);}catch{throw new Error(`${label}: enter a valid website address, or leave it empty.`);}};
  c.projects.forEach((p,i)=>p.url=url(p.url,`Project ${i+1} destination`));
  c.hero.url=c.hero.enabled?url(c.hero.url,'Header destination'):'';c.moreProjects.url=c.moreProjects.enabled?url(c.moreProjects.url,'View-more destination'):'';c.footer.url=c.footer.enabled?url(c.footer.url,'Footer destination',true):'';return c;
}
function compile(){if(pending)throw new Error('Opening your image…');const raw=normalizeURLs(currentRaw()),config=normalizeConfig(raw,resolveImage);return {raw,config,files:renderFiles(config)};}
function schedule(){clearTimeout(timer);timer=setTimeout(update,100);}
function moduleDefinitions(config){const result=[];if(config.hero.enabled)result.push({key:'hero',file:'assets/hero.svg',url:config.hero.url});config.projects.forEach((p,i)=>result.push({key:`projects.${i}`,file:`assets/project-${p.id}.svg`,url:p.url}));if(config.moreProjects.enabled)result.push({key:'more',file:'assets/view-all.svg',url:config.moreProjects.url});if(config.footer.enabled)result.push({key:'footer',file:'assets/footer.svg',url:config.footer.url});return result;}
function renderPreview(config,files){
  const oldScroll=$('preview').parentElement.scrollTop,fragment=document.createDocumentFragment();
  for(const [i,module]of moduleDefinitions(config).entries()){
    const node=document.createElement('div');node.className='preview-module';node.dataset.module=module.key;
    const art=document.createElement('div');art.innerHTML=scopeSVG(files.get(module.file),`preview-${i}`);
    if(module.url){const a=document.createElement('a');a.href=module.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',`Open ${module.key==='hero'?config.name:module.key==='footer'?'footer link':module.key==='more'?(config.moreProjects.label||config.moreProjects.title||'more work link'):config.projects[Number(module.key.split('.')[1])].name}`);a.append(...art.childNodes);node.append(a);}else node.append(...art.childNodes);
    fragment.append(node);
  }
  $('emptyPreview').hidden=fragment.childElementCount>0;
  $('preview').replaceChildren(fragment);$('preview').parentElement.scrollTop=oldScroll;drawHighlight();
}
function update(){
  const raw=currentRaw();
  try{const draft=normalizeDraft(raw,resolveImage);renderPreview(draft,renderFiles(draft));}catch(error){setStatus(error.message,true);$('download').disabled=true;return;}
  const demo=raw.projects.some(p=>p.demo);$('demoBadge').textContent=demo?'Includes demo work':'';$('demoBadge').hidden=!demo;
  try{compile();$('download').disabled=false;setStatus(`${raw.projects.length} project ${raw.projects.length===1?'card':'cards'} · Ready to download`);}
  catch(error){$('download').disabled=true;setStatus(`Preview updated. ${error.message.replace(/projects\[(\d+)\]\./g,(_,i)=>`Project ${Number(i)+1} `)}`,!pending);}
}
const fieldMap={name:'profile.name',username:'profile.username',headline:'profile.headline',portrait:'profile.portrait',heroEyebrow:'hero.eyebrow',heroUrl:'hero.url',showHero:'hero.enabled',showUsername:'profile.username',seriesLabel:'seriesLabel',showNumbers:'seriesLabel',moreTitle:'more.title',moreSubtitle:'more.subtitle',moreLabel:'more.label',moreUrl:'more.url',showMore:'more.enabled',footerText:'footer.text',footerUrl:'footer.url',showFooter:'footer.enabled'};
function keyFor(input){if(input.dataset.color||input.dataset.colorHex||input.name==='style')return 'colors';const editor=input.closest('.project-editor');if(editor)return `projects.${[...projects.children].indexOf(editor)}.${input.dataset.field}`;return fieldMap[input.id]||'';}
function drawHighlight(scroll=false){
  for(const rect of $('preview').querySelectorAll('.edit-outline'))rect.remove();
  $('preview').classList.toggle('testing-links',testLinks);
  const selectedKey=hoverKey||activeKey;
  if(!selectedKey||testLinks){$('editingLabel').textContent=testLinks?'Linked cards open in a new tab.':'Select preview text to edit.';return;}
  let key=selectedKey.replace(/\.(url|showButton)$/u,'.buttonLabel').replace(/\.imageFit$/u,'.image');if(selectedKey==='hero.url')key='profile.name';if(selectedKey==='footer.url')key='footer.text';if(selectedKey==='more.url')key='more.label';
  let targets=[...$('preview').querySelectorAll('[data-edit]')].filter(el=>el.dataset.edit===key);
  if(!targets.length){const moduleKey=selectedKey.startsWith('projects.')?selectedKey.split('.').slice(0,2).join('.'):selectedKey.startsWith('profile.')||selectedKey.startsWith('hero.')?'hero':selectedKey.split('.')[0];targets=[...$('preview').querySelectorAll('.preview-module')].filter(el=>selectedKey==='colors'||el.dataset.module===moduleKey);}
  for(const target of targets){const root=target.closest('svg')||target.querySelector('svg');if(!root)continue;let box;try{box=target.classList.contains('preview-module')?{x:12,y:12,width:812,height:root.viewBox.baseVal.height-26}:target.getBBox();}catch{continue;}if(!box.width||!box.height)continue;const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');for(const [k,v]of Object.entries({x:box.x-4,y:box.y-4,width:box.width+8,height:box.height+8,rx:3}))rect.setAttribute(k,String(v));rect.setAttribute('class','edit-outline');rect.setAttribute('fill','#285bd416');rect.setAttribute('stroke','#285bd4');rect.setAttribute('stroke-width','2');rect.setAttribute('vector-effect','non-scaling-stroke');rect.setAttribute('pointer-events','none');root.append(rect);}
  $('editingLabel').textContent=hoverKey?editingDescription(selectedKey).replace(/^Editing /,'Click to edit '):editingDescription(selectedKey);
  if(scroll&&targets[0]&&matchMedia('(min-width: 900px)').matches){const stage=$('preview').parentElement,node=targets[0].closest('.preview-module'),a=stage.getBoundingClientRect(),b=node.getBoundingClientRect();if(b.top<a.top)stage.scrollTop+=b.top-a.top-8;else if(b.bottom>a.bottom)stage.scrollTop+=b.bottom-a.bottom+8;}
}
form.addEventListener('focusin',event=>{hoverKey='';activeKey=keyFor(event.target);drawHighlight(true);});
$('preview').addEventListener('pointerover',event=>{if(testLinks||event.pointerType==='touch')return;const target=event.target.closest('[data-edit]');const key=target?.dataset.edit||'';if(key!==hoverKey){hoverKey=key;drawHighlight();}});
$('preview').addEventListener('pointerleave',()=>{hoverKey='';drawHighlight();});
$('preview').addEventListener('click',event=>{
  hoverKey='';
  if(testLinks)return;event.preventDefault();const element=event.target.closest('[data-edit]'),module=event.target.closest('.preview-module');if(!module)return;const key=element?.dataset.edit||`${module.dataset.module}.${module.dataset.module==='hero'?'name':'url'}`;
  let input;
  if(key.startsWith('projects.')){const [,index,field]=key.split('.');input=projects.children[Number(index)]?.querySelector(`[data-field="${field}"]`);}
  else{const normalized=key==='hero.name'?'profile.name':key;const id=Object.keys(fieldMap).find(id=>fieldMap[id]===normalized);input=id?$(id):null;}
  if(input){activateFor(input);input.focus();input.scrollIntoView({block:'nearest'});}
});
async function upload(file,key){
  if(file.size>2*1024*1024)throw new Error('Please use an image smaller than 2 MB.');
  const bytes=new Uint8Array(await file.arrayBuffer());let mime;
  if([137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))mime='image/png';
  else if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)mime='image/jpeg';
  else if(new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP')mime='image/webp';
  else throw new Error('Choose a PNG, JPG, or WebP image.');
  const objectURL=URL.createObjectURL(new Blob([bytes],{type:mime}));
  try{const image=new Image();image.src=objectURL;await image.decode();}catch{throw new Error('This image could not be opened. Try another export.');}finally{URL.revokeObjectURL(objectURL);}
  const reader=new FileReader();const uri=await new Promise((resolve,reject)=>{reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Could not read this image.'));reader.readAsDataURL(new Blob([bytes],{type:mime}));});
  return {path:`images/${key}.${types[mime]}`,uri,bytes};
}

form.addEventListener('input',event=>{
  const input=event.target;
  if(input.dataset.color){form.querySelector(`[data-color-hex=${input.dataset.color}]`).value=input.value;}
  if(input.dataset.colorHex&&/^#[a-f\d]{6}$/i.test(input.value)){form.querySelector(`[data-color=${input.dataset.colorHex}]`).value=input.value;}
  if(input.dataset.field==='name'){const editor=input.closest('.project-editor');if(editor)editor.querySelector('.project-name').textContent=input.value.trim()||'New project';}
  if(input.id==='footerText')footerCustomized=true;
  if(input.id==='name'&&!footerCustomized)$('footerText').value=`Made with love by ${input.value.trim()||'your name'}`;
  schedule();
});
form.addEventListener('submit',event=>event.preventDefault());
form.addEventListener('change',async event=>{
  const input=event.target;if(input.name==='style'){setColors(input.value);activeKey='colors';update();return;}
  if(input.type!=='file'){schedule();return;}const file=input.files?.[0];if(!file)return;
  const editor=input.closest('.project-editor'),version=revision,ticket=String(Number(input.dataset.ticket||0)+1);input.dataset.ticket=ticket;pending++;update();let uploadError;
  try{
    const result=await upload(file,editor?`project-${editor.dataset.uid}`:'portrait');
    if(version!==revision||input.dataset.ticket!==ticket||!input.isConnected)return;
    const old=editor?editor.dataset.image:input.dataset.image;if(old)uploads.delete(old);uploads.set(result.path,result);
    if(editor){editor.dataset.image=result.path;editor.querySelector('[data-action=remove-image]').hidden=false;}else{input.dataset.image=result.path;$('removePortrait').hidden=false;}
  }catch(error){if(version===revision&&input.dataset.ticket===ticket){input.value='';uploadError=error;}}
  finally{pending--;update();if(uploadError)setStatus(uploadError.message,true);}
});
projects.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');if(!button)return;const editor=button.closest('.project-editor');
  if(button.dataset.action==='remove'){if(editor.dataset.image)uploads.delete(editor.dataset.image);editor.remove();activeKey='';}
  if(button.dataset.action==='up'&&editor.previousElementSibling){projects.insertBefore(editor,editor.previousElementSibling);activeKey='';}
  if(button.dataset.action==='remove-image'){uploads.delete(editor.dataset.image);delete editor.dataset.image;const input=editor.querySelector('[data-field=image]');input.value='';input.dataset.ticket=String(Number(input.dataset.ticket||0)+1);button.hidden=true;}
  renumber();update();
});
$('removePortrait').addEventListener('click',()=>{const input=$('portrait');uploads.delete(input.dataset.image);delete input.dataset.image;input.value='';input.dataset.ticket=String(Number(input.dataset.ticket||0)+1);$('removePortrait').hidden=true;update();});
$('addProject').addEventListener('click',()=>{const editor=addProject();editor?.querySelector('[data-field=name]').focus();});
$('resetColors').addEventListener('click',()=>{setColors(form.querySelector('[name=style]:checked').value);activeKey='colors';update();});
$('clear').addEventListener('click',()=>{$('resetDialog').returnValue='';$('resetDialog').showModal();});
$('resetDialog').addEventListener('close',()=>{
  if($('resetDialog').returnValue!=='reset')return;
  revision++;uploads.clear();form.reset();footerCustomized=false;for(const id of ['name','username','headline','heroUrl','moreUrl','footerUrl'])$(id).value='';
  $('footerText').value='Made with love by your name';delete $('portrait').dataset.image;$('removePortrait').hidden=true;projects.replaceChildren();setColors('comic');addProject();revealSection('profile');setWorkspaceView('editor');$('name').focus();update();
});
for(const mode of ['desktop','mobile'])$(mode).addEventListener('click',()=>{for(const id of ['desktop','mobile'])$(id).setAttribute('aria-pressed',String(id===mode));$('preview').classList.toggle('mobile',mode==='mobile');});
for(const mode of ['edit','test'])$(mode+'Mode').addEventListener('click',()=>{testLinks=mode==='test';$('editMode').setAttribute('aria-pressed',String(!testLinks));$('testMode').setAttribute('aria-pressed',String(testLinks));drawHighlight();update();});
function save(name,bytes,type){const url=URL.createObjectURL(new Blob([bytes],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('download').addEventListener('click',()=>{
  try{
    const {raw,config,files}=compile();for(const key of [raw.portrait,...raw.projects.map(p=>p.image)].filter(Boolean))files.set(key,uploads.get(key).bytes);
    files.set('profile.json',JSON.stringify(raw,null,2)+'\n');
    files.set('START-HERE.txt','Your README is ready.\n\n1. Copy README.md and assets/ into your public GitHub profile repository.\n2. Review content and destinations before committing.\n3. Keep a backup of your previous README.\n\nOnly cards are included: no automatic navigation links or project directory. Cards without destinations are not linked.\nprofile.json and images/ allow optional CLI regeneration. Preview edit highlights are not exported.\nGenerated locally in your browser. Nothing was uploaded.\n');
    save(`${config.username}-readme.zip`,makeZip(files),'application/zip');setStatus('ZIP prepared. Your exported cards have no editor highlights.');
  }catch(error){setStatus(error.message,true);}
});

function revealSection(name){
  const pane=form.querySelector(`[data-pane="${name}"]`),scroll=form.querySelector('.editor-scroll');
  if(!pane||!scroll)return;
  if(getComputedStyle(scroll).overflowY==='auto'){
    scroll.scrollTop+=pane.getBoundingClientRect().top-scroll.getBoundingClientRect().top;
  }else{
    pane.scrollIntoView({block:'start'});
  }
}
function setWorkspaceView(mode){
  $('workspace').dataset.mobileView=mode;
  $('toggleWorkspace').textContent=mode==='editor'?'Show preview':'Back to editor';
  $('toggleWorkspace').setAttribute('aria-pressed',String(mode==='preview'));
  if(matchMedia('(max-width: 899px)').matches)window.scrollTo(0,0);
  drawHighlight();
}
function activateFor(input){
  for(let node=input.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  setWorkspaceView('editor');
}
function editingDescription(key){
  if(key==='colors')return 'Editing the global palette';
  const names={'profile.name':'name','profile.username':'username','profile.headline':'introduction','profile.portrait':'portrait','hero.eyebrow':'header strip','hero.url':'header destination','hero.enabled':'header visibility','seriesLabel':'project strip','more.title':'view-more heading','more.subtitle':'view-more description','more.label':'view-more button','more.url':'view-more destination','more.enabled':'view-more visibility','footer.text':'footer message','footer.url':'footer destination','footer.enabled':'footer visibility'};
  const fields={name:'name',description:'description',category:'category',tags:'tech labels',url:'destination',buttonLabel:'button text',showButton:'button visibility',image:'image',imageFit:'image framing',demo:'demo label'};
  const match=/^projects\.(\d+)\.(.+)$/.exec(key);return match?`Editing project ${Number(match[1])+1}: ${fields[match[2]]||'details'}`:`Editing ${names[key]||'selection'}`;
}
$('toggleWorkspace').addEventListener('click',()=>setWorkspaceView($('workspace').dataset.mobileView==='editor'?'preview':'editor'));
$('openAgent').addEventListener('click',()=>{
  $('agentDialog').showModal();
  $('agentUsername').focus();
});
$('openHelp').addEventListener('click',()=>$('helpDialog').showModal());
$('emptyAdd').addEventListener('click',()=>{
  setWorkspaceView('editor');
  $('addProject').click();
});
for(const link of document.querySelectorAll('[data-jump]')){
  link.addEventListener('click',event=>{
    event.preventDefault();
    revealSection(link.dataset.jump);
    $(link.hash.slice(1)).focus({preventScroll:true});
  });
}


$('name').value='Alex Rivera';$('username').value='alex-rivera';$('headline').value='Building small tools with a little personality.';$('footerText').value='Made with love by Alex Rivera';
setColors('comic');for(const project of samples)addProject(project,{activate:false});update();
