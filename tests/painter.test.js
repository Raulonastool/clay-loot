import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; globalThis.self = globalThis;
const P = await import('../src/painter/index.js'), M = JSON.parse(fs.readFileSync('assets/manifest.json'));
test('every tool can be carved', () => { for (const n of Object.keys(P.THINGS)) for (const p of P.carveThing(n, 0.3)) assert.ok(p.index.length && p.position.every(Number.isFinite), `${n}/${p.name}`); });
test('Lohmen can stand and sit', () => { const r = P.assembleLohmen(P.carveLohmen(0.25), { detail: 0.3 }), up = r.userData.bones.head.getWorldPosition(r.position.clone()).y; P.sit(r); const down = r.userData.bones.head.getWorldPosition(r.position.clone()).y; assert.ok(down < up * 0.75 && down > 0.8); });
test('every painter file is where the manifest says', () => { for (const x of Object.values(M.painter)) assert.equal(fs.statSync(`assets/${x.file}`).size, x.bytes); });
