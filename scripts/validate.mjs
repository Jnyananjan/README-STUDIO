#!/usr/bin/env node
import { readConfig, renderFiles, parseArgs } from './generate.mjs';
try {
  const args=parseArgs(process.argv.slice(2),['--config','--help']);
  if(args['--help']) console.log('Usage: node scripts/validate.mjs --config profile.json');
  else {
    if(!args['--config']) throw new Error('Supply --config profile.json.');
    const config=readConfig(args['--config']);
    const files=renderFiles(config);
    console.log(`Valid config and renderable layout: ${config.style}, ${config.projects.length} projects, ${files.size} output files.`);
    console.log('Validation checks input and text bounds, not link availability or actual raster decoding.');
  }
} catch(error) { console.error(`README Studio: ${error.message}`);process.exitCode=1; }
