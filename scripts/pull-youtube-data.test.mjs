import test from 'node:test';
import assert from 'node:assert/strict';
import { pullYoutubeData } from './pull-youtube-data.mjs';

test('writes the file from the data branch and returns true', () => {
  const calls = [];
  let written;
  const run = (cmd, args) => {
    calls.push([cmd, ...args].join(' '));
    return args[0] === 'show' ? '{"videos":[]}' : '';
  };
  const ok = pullYoutubeData({ out: 'x.json', run, write: (p, t) => { written = [p, t]; }, log: () => {} });
  assert.equal(ok, true);
  assert.deepEqual(calls, ['git fetch --depth 1 origin youtube-data', 'git show FETCH_HEAD:youtube.json']);
  assert.deepEqual(written, ['x.json', '{"videos":[]}']);
});

test('missing branch: returns false, writes nothing, does not throw', () => {
  let written = false;
  const logs = [];
  const run = () => { throw new Error("couldn't find remote ref youtube-data"); };
  assert.equal(pullYoutubeData({ out: 'x.json', run, write: () => { written = true; }, log: (m) => logs.push(m) }), false);
  assert.equal(written, false);
  assert.match(logs.join(' '), /building without/i);
});

test('invalid JSON on the branch: returns false, writes nothing', () => {
  let written = false;
  const logs = [];
  const run = (cmd, args) => (args[0] === 'show' ? 'not json' : '');
  assert.equal(pullYoutubeData({ out: 'x.json', run, write: () => { written = true; }, log: (m) => logs.push(m) }), false);
  assert.equal(written, false);
  assert.match(logs.join(' '), /building without/i);
});
