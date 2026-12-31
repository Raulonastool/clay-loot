// Put in the place of Math.hypot by scripts/build.mjs.
export function __hypot(a, b = 0, c = 0, d = 0) { return Math.sqrt(a * a + b * b + c * c + d * d); }
