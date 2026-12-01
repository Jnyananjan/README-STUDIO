// Pure helpers used by the static onboarding UI and its tests.
export function repositoryURL(value) {
  let url;try{url=new URL(value.trim());}catch{throw new Error('Paste the GitHub repository URL first.');}
  const parts=url.pathname.replace(/\/$/,'').split('/').filter(Boolean);
  if(url.protocol!=='https:'||url.hostname!=='github.com'||url.username||url.password||url.port||url.search||url.hash||parts.length!==2||!/^[-a-z0-9]+$/i.test(parts[0])||!/^[-a-z0-9_.]+$/i.test(parts[1]))throw new Error('Use a repository URL such as https://github.com/owner/readme-studio.');
  const repo=parts[1].replace(/\.git$/,'');
  if(!repo || repo==='.' || repo==='..')throw new Error('Use a valid repository name.');
  return `https://github.com/${parts[0]}/${repo}`;
}
export function inferRepository(hostname,pathname) {
  const match=/^([a-z0-9-]+)\.github\.io$/i.exec(hostname);
  if(!match)return '';
  const repo=pathname.split('/').filter(Boolean)[0]||`${match[1]}.github.io`;
  try{return repositoryURL(`https://github.com/${match[1]}/${repo}`);}catch{return '';}
}
export function githubProfile(value) {
  const input=value.trim().replace(/^@/,'');
  const match=/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)\/?$/i.exec(input);
  const username=match?match[1]:input;
  if(!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(username)||username.includes('--'))throw new Error('Enter your GitHub username or profile URL.');
  return `https://github.com/${username}`;
}
export function agentPrompt(value, profile='') {
  const url=repositoryURL(value);
  return `Use README Studio from ${url} to create my GitHub profile README.${profile?`\nMy GitHub profile: ${githubProfile(profile)}. Use this username for the generated profile repository and README.`:""}\n\nRead README.md and START-HERE.md, then use SKILL.md for the generation workflow. Download or clone the repo into a new local folder if your tools allow it. Ask me a few questions at a time about my profile, style, featured projects, images, and links. Recommend choices when I am unsure, and do the setup and generation for me. Show me a preview and give me the finished README.md and SVG assets. Do not overwrite my existing profile or publish anything unless I ask.`;
}

export function localAgentPrompt(profile) {
  const url=githubProfile(profile);
  return `Create my GitHub profile README using the local README Studio project folder.\nMy GitHub profile: ${url}. Use this username for the generated profile repository and README.\n\nFind the local README Studio folder in the current workspace or ask me where it is. This copy has not supplied a published repository URL; do not invent one. Read README.md, START-HERE.md, and SKILL.md in that folder. Ask me a few questions at a time about my profile, style, featured projects, images, and links. Recommend choices when I am unsure, and do the setup and generation for me. Show me a preview and give me the finished README.md and SVG assets. If you cannot access local files, ask me to provide the project folder or its published repository URL. Do not overwrite my existing profile or publish anything unless I ask.`;
}
