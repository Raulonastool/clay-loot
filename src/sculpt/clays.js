// The clay box: named bodies of clay, each with the finish it is worked to. A finish is a way of working the
// surface (chalked, waxed, burnished with the back of a spoon), never a metal shader.
export const CLAYS = {
  iron: [0x5f6874, 'burnish'], steel: [0x98a4af, 'burnish'], pewter: [0x7d868c, 'burnish'], silver: [0xc6ccd0, 'burnish'], platinum: [0xe4e2dc, 'burnish'], titanium: [0x6b7690, 'burnish'],
  gold: [0xe8b23c, 'burnish'], brass: [0xcfa145, 'burnish'], bronze: [0xb97a48, 'burnish'], copper: [0xc26a45, 'burnish'], verdigris: [0x6fa391, 'chalk'],
  bone: [0xead9b4, 'wax'], horn: [0x4a3b38, 'wax'], ivory: [0xf2e8d2, 'wax'], tooth: [0xf6efdc, 'wax'],
  oak: [0xa67a4e, 'matte'], walnut: [0x6b432b, 'matte'], ebony: [0x3a2f33, 'matte'], birch: [0xd8b98a, 'matte'], bark: [0x7c5a41, 'chalk'],
  leather: [0xa3643f, 'wax'], tan: [0xc98d55, 'wax'], hardleather: [0x71382a, 'wax'], strap: [0x563226, 'wax'], buff: [0xd7ab72, 'matte'],
  linen: [0xdcc9a1, 'chalk'], cotton: [0xe9e0cc, 'chalk'], wool: [0xc9b08f, 'chalk'], woad: [0x47698c, 'chalk'], madder: [0xb4523e, 'chalk'], moss: [0x7b8450, 'chalk'], russet: [0x9c5a3a, 'chalk'], umber: [0x6f5444, 'chalk'],
  silk: [0x2a8a88, 'silk'], silkrose: [0xd4688a, 'silk'], brightsilk: [0xf3bd2b, 'silk'], silkplum: [0x7b3f7d, 'silk'],
  divine: [0xf3ead6, 'silk'], lapis: [0x2f55a4, 'matte'], sky: [0x7fb2d6, 'matte'],
  demon: [0xa5313a, 'wax'], demondark: [0x5a1d2c, 'wax'], ember: [0xf07a2c, 'wax'], dragon: [0x3e8a60, 'wax'], dragonbelly: [0xd7c27a, 'wax'], dragondark: [0x245a48, 'wax'],
  ink: [0x2b2933, 'matte'], paper: [0xf0e4c6, 'chalk'], chalkw: [0xf5f0e6, 'chalk'], rose: [0xe79aa6, 'matte'], blood: [0xb3202f, 'silk'], ghost: [0xdfeae6, 'wax'], stone: [0x9a968c, 'chalk'], slate: [0x59626c, 'chalk'], earth: [0x5c4334, 'chalk'],
  acid: [0x9dbb2f, 'wax'], fox: [0xd9692b, 'chalk'], teal: [0x2c7f86, 'matte'], marble: [0xe6e0d6, 'wax'], plum: [0x5b3a63, 'matte'], kintsugi: [0xf2c14a, 'bead'], night: [0x2c3358, 'matte'], sick: [0x8f9a52, 'chalk'], flesh: [0xd9a07c, 'wax'],
  ruby: [0xc4183c, 'bead'], emerald: [0x118a5c, 'bead'], sapphire: [0x2050b8, 'bead'], amber: [0xe58a17, 'bead'], pearl: [0xf4ece0, 'bead'], onyx: [0x17151c, 'bead'], opal: [0x9fd0d2, 'bead'], amethyst: [0x7a3fb0, 'bead'],
};
export const FINISH = {
  chalk: { shine: 0.05, wax: 0.35, grip: 0.4, tint: 0.7, detail: 1.15 },
  matte: { shine: 0.25, wax: 0.9, grip: 0.4, tint: 0.6, detail: 1.05 },
  wax: { shine: 0.55, wax: 1.1, grip: 0.45, tint: 0.55, detail: 1 },
  silk: { shine: 0.85, wax: 1.2, grip: 0.2, tint: 0.35, detail: 0.6 },
  burnish: { shine: 1.0, wax: 0.6, grip: 0.55, tint: 0.5, detail: 0.85 },
};
/** A clay name, a hex number or [hex, finish] -> { color, finish } */
export function clayOf(c) {
  if (typeof c === 'string') { const k = CLAYS[c]; if (!k) throw new Error(`No clay called ${c}`); return { color: k[0], finish: k[1] }; }
  return Array.isArray(c) ? { color: c[0], finish: c[1] } : { color: c, finish: 'matte' };
}
export const rgb = (c) => { const h = clayOf(c).color; return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; };
/** Mix two clays by hand: t of b into a. Gives a hex colour. */
export function knead(a, b, t) { const A = rgb(a), B = rgb(b); return A.reduce((n, v, i) => (n << 8) | Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, t))), 0); }
