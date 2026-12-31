import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const { recordings } = JSON.parse(fs.readFileSync('film/audio/provenance.json'));
const known = new Map(recordings.flatMap((r) => Object.entries(r.files).map(([f, h]) => [f, { ...r, hash: h }])));
const SOUND = /\.(mp3|wav|ogg|flac|m4a|opus|aac)$/i;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.posix.join(d, e.name)) : [path.posix.join(d, e.name)]);
// Working files that are never committed.
const LOCAL = /^film\/audio\/(old\/|mix\.wav$|vo\d)/;

test('every recording has a source, terms decision and matching hash', () => {
  const found = ['assets', 'film/audio', 'public/world'].flatMap(walk).filter((f) => SOUND.test(f) && !LOCAL.test(f));
  assert.deepEqual(found.filter((f) => !known.has(f)), [], 'recordings with no entry in film/audio/provenance.json');
  for (const f of found) assert.equal(createHash('sha256').update(fs.readFileSync(f)).digest('hex'), known.get(f).hash, `${f} changed`);
  for (const r of recordings) {
    assert.ok(['cc0', 'not-cleared'].includes(r.status), r.name);
    assert.ok(r.model && r.provider && r.generated && r.input, r.name);
  }
});
