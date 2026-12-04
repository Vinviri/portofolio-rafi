// Copies youtube.json from the youtube-data branch into the app before a build.
// Missing data never fails the build: the Side B pill is simply not shown.
//
// Usage: node scripts/pull-youtube-data.mjs   (also: npm run youtube:pull)

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const defaultRun = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

function defaultWrite(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

function reasonOf(err) {
  const text = String(err.stderr || err.message || err).trim();
  return text.split('\n')[0];
}

export function pullYoutubeData({ out, run = defaultRun, write = defaultWrite, log = console.warn }) {
  try {
    // No --depth: the branch is always one commit, and --depth would make a full local clone shallow.
    run('git', ['fetch', 'origin', 'youtube-data']);
    const text = run('git', ['show', 'FETCH_HEAD:youtube.json']);
    JSON.parse(text);
    write(out, text);
    return true;
  } catch (err) {
    log(`Side B data not found (${reasonOf(err)}); building without it.`);
    return false;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (pullYoutubeData({ out: 'src/data/youtube.json' })) console.log('Side B data written to src/data/youtube.json');
}
