// node film/sound/score.mjs [out.wav]   The score of An Inheritance of Ages: one folk tune in D, told five ways, cut to the film.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
import { R, random, Tape, hold, pluck, strike, drum, air, room, smooth } from './synth.mjs';
const OUT = process.argv[2] ?? new URL('../audio/score.wav', import.meta.url).pathname, W = '/tmp/clay-score/', END = 217; fs.mkdirSync(W, { recursive: true });
const T = new Tape(END), r = random(1307), hum = (s) => (r() - 0.5) * s;
// The tune: [note, beats], in three. Minor for what was lost, major for what is made again.
const A = [[62, 1.5], [64, .5], [65, 1], [69, 2], [67, 1], [65, 1], [64, 1], [60, 1], [62, 3]], B = [[65, 1.5], [67, .5], [69, 1], [72, 2], [69, 1], [70, 1], [69, 1], [67, 1], [69, 3]], C = [[74, 1.5], [72, .5], [69, 1], [70, 1], [69, 1], [65, 1], [67, 1], [65, .5], [64, .5], [60, 1], [62, 3]];
const major = (n) => n + ({ 5: 1, 10: 1, 0: 1 }[n % 12] ?? 0), low = (n, o = 12) => n - o;
const play = (tune, at, beat, fn) => { for (const [n, b] of tune) { fn(n, at, b * beat); at += b * beat; } return at; };
const psaltery = (n, at, gain = 0.2, o = {}) => pluck(T, r, { at: at + hum(.018), note: n, gain: gain * 1.55 * (0.9 + r() * .2), pan: -0.22, soft: 0.26, ring: 7, ...o });
const dulcimer = (n, at, gain = 0.12, o = {}) => pluck(T, r, { at: at + hum(.012), note: n, gain: gain * (0.85 + r() * .3), pan: 0.32, soft: 0.2, ring: 3, strings: 3, point: 0.12, ...o });
const strings = (notes, at, len, gain = 0.05, o = {}) => notes.forEach((n, i) => hold(T, r, { at, len, note: n, gain, pan: (i / Math.max(1, notes.length - 1) - 0.5) * 0.9, body: n < 55 ? 'cello' : 'viola', many: 3, attack: 0.9, release: 1.4, bright: 0.4, swell: 0.35, ...o }));
const choir = (notes, at, len, gain = 0.05, o = {}) => notes.forEach((n, i) => hold(T, r, { at, len, note: n, gain, pan: (i / Math.max(1, notes.length - 1) - 0.5) * 0.6, body: 'ooh', many: 5, sung: true, attack: 0.8, release: 1.3, vib: 0.2, rate: 5.4, noise: 0.035, bright: 0.5, wet: 0.75, swell: 0.45, ...o }));
const cello = (n, at, len, gain = 0.09, o = {}) => hold(T, r, { at, len, note: n, gain, pan: 0.18, body: 'cello', attack: 0.35, release: 0.7, noise: 0.03, ...o });
const nyckel = (n, at, len, gain = 0.075, o = {}) => { hold(T, r, { at, len: len * .96, note: n, gain, pan: -0.08, body: 'nyckel', attack: 0.12, release: 0.35, vib: 0.1, noise: 0.035, bright: 0.6, swell: 0.3, glide: 0.25, ...o }); };
const bowl = (at, hz = 220, gain = 0.16, o = {}) => strike(T, r, { at, hz, gain, ring: 6, wet: 0.6, pan: hum(.6), ...o }), tap = (at, gain = 0.05) => strike(T, r, { at, hz: 620 + r() * 700, gain, ring: 0.09, modes: [1, 2.3, 3.9], amps: [1, .5, .25], click: .5, pan: hum(1.4), wet: .7 }), beat = (at, gain = 0.25, o = {}) => drum(T, r, { at: at + hum(.01), gain, ...o });

// I. Discovery. Almost nothing: a low string, a bowl, wood and bone.
for (const [n, t, l, g] of [[38, 0.5, 11, .1], [38, 10, 11, .085], [45, 13, 9, .035], [38, 20, 10, .09], [36, 29, 5, .075], [38, 33.5, 10, .095], [45, 35, 8, .045]]) cello(n, t, l, g, { attack: 2.6, release: 2.6, vib: .06, bright: .3, pan: hum(.4) });
bowl(2.2); bowl(12.2, 196, .1); bowl(23.1, 220, .14); bowl(30.8, 293.7, .12); bowl(36.9, 220, .13);
for (const t of [5.1, 5.45, 9.3, 16.2, 16.9, 17.1, 26.2, 27.6, 27.95, 33.1, 39.2]) tap(t, .035 + r() * .03);
for (const [n, t] of [[62, 14.4], [65, 15.5], [69, 19], [67, 24.9], [65, 26.8], [62, 31.6], [64, 32.7], [65, 33.8], [69, 37.4], [67, 39.2], [64, 40.8]]) psaltery(n, t, .1, { wet: .7 });
for (const t of [7, 20.5, 34.5]) air(T, r, { at: t, len: 5, hz: 900, q: .7, gain: .012, wet: .8, level: (s) => Math.sin(Math.PI * s / 5) ** 2 });

// II. The lives of objects. The tune, plain, then carried by more hands as it travels.
const b2 = .65, bar = b2 * 3, at2 = 42.5, CH = { Dm: [38, 57, 62, 65], F: [41, 57, 60, 65], C: [36, 55, 60, 64], Bb: [34, 58, 62, 65], Gm: [43, 58, 62, 67], A: [33, 57, 61, 64], D: [38, 57, 62, 66], G: [43, 59, 62, 67], AM: [33, 57, 61, 64], Bm: [35, 59, 62, 66], DD: [38, 54, 57, 62] };
const HA = ['Dm', 'F', 'C', 'Dm'], HB = ['F', 'F', 'Gm', 'A'], HC = ['Bb', 'Gm', 'C', 'Dm'];
const comp = (names, at, step, { pad = 0, bass = .1, arp = .06, hand = 0 } = {}) => names.forEach((c, i) => { const [lo, ...up] = CH[c], t = at + i * step, q = step / 3; if (bass) psaltery(lo + 12, t, bass, { ring: 5, soft: .65, pan: 0 }); if (arp) up.forEach((n, k) => psaltery(n, t + q * (k + .5) * .85, arp, { pan: .15, soft: .6 })); if (pad) { strings(up, t, step, pad); cello(lo, t, step, pad * 1.5, { attack: .6, release: 1 }); } if (hand) { beat(t, hand); beat(t + q * 2, hand * .45, { hz: 92, ring: .3 }); if (i % 2) beat(t + q * 2.5, hand * .3, { hz: 105, ring: .25 }); } });
let t = play(A, at2, b2, (n, s) => psaltery(n + 12, s, .24)); comp(HA, at2, bar, { arp: 0, bass: .15 }); cello(38, at2, 7.6, .05, { attack: 1.5, release: 1.5, bright: .25 });
play(B, t, b2, (n, s) => psaltery(n + 12, s, .19)); comp(HB, t, bar, { pad: .012, arp: .045 }); t += bar * 4;
play(C, t, b2, (n, s, l) => { nyckel(n, s, l, .085); psaltery(n + 12, s, .08); }); comp(HC, t, bar, { pad: .03, hand: .2, arp: .06 }); t += bar * 4;
comp(['Dm'], t, bar, { pad: .03, hand: .2 }); t += bar;
play(A, t, b2, (n, s, l) => { cello(low(n), s, l * .97, .1, { glide: .2 }); }); comp(HA, t, bar, { pad: .016, hand: .11, arp: .07 }); t += bar * 4;
play(B, t, b2, (n, s, l) => { nyckel(n, s, l, .06); cello(low(n), s, l * .97, .06); }); comp(HB, t, bar, { pad: .026, hand: .13, arp: .07 }); t += bar * 4;
strings([50, 57, 62, 65], t, 4.4, .028, { release: 2.5 }); psaltery(74, t, .12); psaltery(69, t + 1.3, .1); bowl(86.9, 146.8, .15);

// III. Sixteen Orders. Low voices and high voices answer; neither is complete alone.
const HO = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'Bb', 'A', 'Dm', 'F', 'Gm', 'Bb', 'A'], LOW = [[50, 53], [50, 46], [53, 48], [48, 52], [50, 55], [50, 57], [53, 58], [52, 57], [50, 53], [53, 57], [55, 58], [53, 58], [52, 57]], HIGH = [[69, 74], [70, 74], [72, 77], [72, 76], [70, 74], [69, 77], [70, 77], [69, 73], [69, 74], [72, 77], [74, 79], [74, 77], [73, 76]];
HO.forEach((c, i) => { const s = 87 + i * 3, up = CH[c].slice(1), hot = smooth(115, 120, s), pat = [0, 1, 2, 1, 0, 2]; if (i % 2) choir(HIGH[i], s, 3.1, .034, { body: 'aah', bright: .35 }); else choir(LOW[i], s, 3.2, .06); if (i > 5) (i % 2 ? choir(LOW[i], s, 3.1, .03) : choir(HIGH[i], s, 3.1, .018, { body: 'aah', bright: .3 }));
  pat.forEach((k, j) => dulcimer(up[k] + 12, s + j * .5, j ? .06 : .1)); cello(CH[c][0], s, 3, .07, { attack: .8, release: 1.2 }); beat(s, .22 + hot * .12, { hz: 58, ring: 1 }); beat(s + 2, .1 + hot * .1, { hz: 58 });
  if (hot) for (let j = 0; j < 18; j++) hold(T, r, { at: s + j / 6, len: .13, note: CH[c][0] + 12, gain: .045 * hot, pan: .4 * (j % 2 ? 1 : -1), body: 'cello', attack: .03, release: .08, vib: 0, noise: .06, swell: .1 }); });
// Day and night at once: the tune and its shadow, in contrary motion.
play(A.slice(0, 5), 126.1, 1, (n, s, l) => { choir([n + 12], s, l, .04, { body: 'aah', bright: .3 }); choir([124 - n - 12], s, l, .05); psaltery(n + 12, s, .1); }); strings([50, 57, 62], 126, 7.4, .024);

// IV. Calamity. The tune loses its notes, then its voice.
beat(135, .7, { hz: 44, ring: 2.4, slap: .3 }); beat(135.35, .4, { hz: 38, ring: 2.6 });
for (const [n, g] of [[62, .035], [63, .032], [68, .03], [69, .026], [74.4, .02]]) hold(T, r, { at: 135, len: 12, note: n, gain: g, pan: hum(1.4), body: 'viola', many: 2, attack: .06, release: 6, vib: .3, noise: .08, bright: .8, swell: .1 });
air(T, r, { at: 133.5, len: 27, hz: 70, q: .9, kind: 'low', gain: .34, wet: .1, level: (s) => smooth(0, 2, s) * (1 - smooth(9, 27, s)) });
for (const [n, s, g] of [[74, 138.6, .15], [76, 139.5, .13], [77, 140.2, .14], [80.7, 142.3, .11], [79, 144.9, .1], [76.6, 145.4, .09], [72, 149.2, .09], [73.6, 153.1, .07]]) psaltery(n, s, g, { wet: .9, soft: .3 });
for (const [n, s, l] of [[86, 141, 9], [87.1, 143.5, 9], [93, 146, 8], [80, 148.5, 8]]) hold(T, r, { at: s, len: l, note: n, gain: .011, pan: hum(1.6), body: 'viola', many: 2, attack: 3, release: 3, vib: .08, noise: .12, bright: .1, wet: .9 });
choir([50, 51, 57, 58], 142, 13, .038, { attack: 4, release: 5, bright: .3 });
play([[62, 2.4], [64, .8], [65, 1.6], [69, 3.4]], 155.6, .92, (n, s, l) => hold(T, r, { at: s, len: l * .94, note: n, gain: .085, pan: .1, body: 'viola', attack: .4, release: 1, vib: .16, noise: .05, bright: .4, wet: .7 }));
play([[67, 1.6], [65, 1.4], [64, 2.8]], 164.2, .95, (n, s, l) => hold(T, r, { at: s, len: l * .94, note: n, gain: .07, pan: .1, body: 'viola', attack: .5, release: 1.4, vib: .13, noise: .06, bright: .3, wet: .8 })); cello(38, 157, 12, .04, { attack: 4, release: 3, vib: .04, bright: .15 });

// V. The second firing. Hands, clay, heat, and the tune in the light.
bowl(175.2, 293.7, .15); const b5 = .8, bar5 = 2.4, MA = ['D', 'Bm', 'AM', 'D'], MB = ['D', 'D', 'G', 'AM'], MC = ['Bm', 'G', 'AM', 'D'];
t = play(A, 176.6, b5, (n, s) => psaltery(major(n) + 12, s, .18)); comp(MA, 176.6, bar5, { arp: .05, bass: .09 }); strings([50, 57, 62, 66], 182.4, 4.2, .038, { attack: 2.4 }); choir([62, 66], 183, 3.4, .03, { attack: 2 }); air(T, r, { at: 182, len: 5, hz: 240, q: .6, gain: .04, level: (s) => Math.sin(Math.PI * s / 5) ** 2 });
play(B, t, b5, (n, s, l) => { nyckel(major(n), s, l, .075); psaltery(major(n) + 12, s, .1); }); comp(MB, t, bar5, { pad: .03, hand: .15, arp: .075 }); choir([57, 62, 66], t, 9, .02, { attack: 2 }); t += bar5 * 4;
play(C, t, b5, (n, s, l) => { nyckel(major(n), s, l, .06); cello(low(major(n)), s, l * .97, .075); psaltery(major(n) + 12, s, .11); }); comp(MC, t, bar5, { pad: .028, hand: .09, arp: .07 }); choir([62, 66, 69], t, 9.4, .018, { body: 'aah', bright: .25, attack: 2.5, release: 3 }); t += bar5 * 4;
bowl(208.3, 293.7, .18); bowl(208.35, 146.8, .16); strings([38, 50, 57, 62, 66], 205.6, 7.2, .034, { attack: 2.2, release: 3.6 }); choir([57, 62, 66, 69], 207.6, 5, .026, { attack: 1.6, release: 3.5 });
[[74, 208.4], [78, 209.6], [81, 210.8], [86, 212.3]].forEach(([n, s]) => psaltery(n, s, .13, { wet: .7, len: 4.4 }));

T.save(W + 'dry.f32'); T.save(W + 'send.f32', T.sL, T.sR); room(W + 'room.f32'); const raw = ['-f', 'f32le', '-ar', String(R), '-ac', '2'];
const ff = (...a) => execFileSync('ffmpeg', ['-nostdin', '-y', '-v', 'error', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
ff(...raw, '-i', W + 'send.f32', ...raw, '-i', W + 'room.f32', '-lavfi', '[0:a][1:a]afir=irnorm=-1:dry=1:wet=1[o]', '-map', '[o]', '-c:a', 'pcm_f32le', W + 'wet.wav');
ff(...raw, '-i', W + 'dry.f32', '-i', W + 'wet.wav', '-filter_complex', `[0:a][1:a]amix=inputs=2:normalize=0,highpass=f=28,volume=${process.env.GAIN ?? 5.5}dB,alimiter=limit=0.89:attack=5:release=150:level=false,afade=t=out:st=214.5:d=2.4`, '-t', String(END), '-c:a', 'pcm_s16le', OUT); if (!process.env.KEEP) fs.rmSync(W, { recursive: true }); console.log('score', OUT);
