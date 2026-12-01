import test from 'node:test';
import assert from 'node:assert/strict';
import { repositoryURL, inferRepository, agentPrompt, githubProfile, localAgentPrompt } from '../scripts/onboarding.mjs';
test('agent prompt carries the supplied repo and provider-neutral workflow',()=>{
  const prompt=agentPrompt('https://github.com/alex/readme-studio.git');
  assert.match(prompt,/https:\/\/github.com\/alex\/readme-studio/);
  assert.match(prompt,/START-HERE.md/);assert.match(prompt,/few questions/);assert.match(prompt,/do the setup and generation for me/);
  assert.ok(!prompt.includes('api_key'));assert.ok(!prompt.includes('jnyananjan'));
});
test('repository URL rejects script schemes, credentials, and non-repo links',()=>{
  for(const url of ['javascript:alert(1)','https://github.com/alex','https://github.com/alex/repo/issues','https://github.com/alex/repo?x=1','https://user:pass@github.com/alex/repo','https://github.com:123/alex/repo','https://github.com/alex/.git'])assert.throws(()=>repositoryURL(url));
});
test('GitHub Pages repo inference respects project subpaths and avoids inventing localhost URLs',()=>{
  assert.equal(inferRepository('alex.github.io','/readme-studio/'),'https://github.com/alex/readme-studio');
  assert.equal(inferRepository('alex.github.io','/'),'https://github.com/alex/alex.github.io');
  assert.equal(inferRepository('localhost','/'),'');assert.equal(inferRepository('custom.example','/'),'');
});

test('personal setup prompt accepts a username or GitHub profile and rejects other destinations',()=>{
  assert.equal(githubProfile('@alex'),'https://github.com/alex');
  assert.equal(githubProfile('github.com/alex/'),'https://github.com/alex');
  for(const value of ['https://example.com/alex','alex/repo','bad--name',''])assert.throws(()=>githubProfile(value));
  const prompt=agentPrompt('https://github.com/owner/studio','https://github.com/alex');
  assert.match(prompt,/My GitHub profile: https:\/\/github.com\/alex/);
  assert.match(prompt,/https:\/\/github.com\/owner\/studio/);
});

test('local setup prompt works without inventing a published repository',()=>{
  const prompt=localAgentPrompt('jnyananjan');
  assert.match(prompt,/https:\/\/github.com\/jnyananjan/);
  assert.match(prompt,/local README Studio/);
  assert.match(prompt,/ask me where it is/);
  assert.ok(!prompt.includes('github.com/owner'));
  assert.throws(()=>localAgentPrompt(''));
});
