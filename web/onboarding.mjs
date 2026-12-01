import { agentPrompt, inferRepository, githubProfile, localAgentPrompt } from '../scripts/onboarding.mjs';
const $=id=>document.getElementById(id),input=$('agentUsername'),repo=$('agentRepo'),output=$('agentPrompt'),button=$('copyAgentPrompt'),status=$('agentStatus');
const inferred=document.querySelector('meta[name="readme-studio-repository"]')?.content||inferRepository(location.hostname,location.pathname)||'';
repo.value=inferred;$('agentRepoFallback').hidden=Boolean(inferred);
function refresh(){try{const profile=githubProfile(input.value);const published=Boolean(repo.value.trim());output.value=published?agentPrompt(repo.value,profile):localAgentPrompt(profile);button.disabled=false;status.textContent=published?`Ready for ${profile}. Copy and paste into your coding agent.`:`Ready for ${profile}. This prompt uses your local README Studio folder. Add a repository address only when sharing it with someone else.`;return true;}catch(error){output.value='';button.disabled=true;status.textContent=error.message;return false;}}
input.addEventListener('input',refresh);repo.addEventListener('input',refresh);
input.addEventListener('change',()=>{try{sessionStorage.setItem('readme-studio-agent-profile',input.value);}catch{}});
try{input.value=sessionStorage.getItem('readme-studio-agent-profile')||'';}catch{}
$('username').addEventListener('input',event=>{input.value=event.target.value;refresh();});
$('openAgent').addEventListener('click',()=>{if(!input.value&&$('username').value!=='alex-rivera')input.value=$('username').value;refresh();});
button.addEventListener('click',async()=>{if(!refresh())return;try{await navigator.clipboard.writeText(output.value);status.textContent='Copied. Paste it into your coding agent to begin.';}catch{output.closest('details').open=true;output.focus();output.select();status.textContent='Copy the selected prompt, then paste it into your coding agent.';}});
refresh();
