import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as L from '../src/protocol/index.js';
const live = JSON.parse(fs.readFileSync(new URL('../data/og-live-getters.json', import.meta.url)));
test('there are exactly 73,387 valid descriptors, each its own identity', () => { const all = new Set(); for (const s of L.SLOTS) for (const d of L.enumerateValidDescriptors(s)) all.add(L.identity(d)); assert.equal(all.size, 73387); });
test('every contract getter string on record is reproduced', () => { for (const g of live.getters) assert.equal(L.decodeOgSlot(g.slot, g.tokenId).descriptor.displayName, g.text); assert.equal(live.getters.length, 72); });
test('all 64,000 minted positions decode to valid descriptors', () => { for (const s of L.SLOTS) for (let i = 1; i <= 8000; i++) { const { descriptor: d } = L.decodeOgSlot(s, i); assert.ok(L.validateDescriptor(d).valid); assert.equal(L.parseIdentity(L.identity(d)).displayName, d.displayName); } });
test('impossible combinations are refused', () => { assert.equal(L.parseIdentity('WEAPON.0.20.0.0.0'), null); assert.equal(L.parseIdentity('RING.0.3.4'), null); assert.throws(() => L.decodeOgBag(8001)); });
