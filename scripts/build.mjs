import { build } from 'esbuild'; import fs from 'node:fs';
fs.mkdirSync('dist', { recursive: true });
const o = { bundle: true, format: 'esm', minify: true, target: 'es2022', legalComments: 'linked', logLevel: 'info' };
await build({ ...o, entryPoints: { gallery: 'src/gallery/gallery.js' }, outdir: 'dist' }); await build({ ...o, entryPoints: { carver: 'src/gallery/carver.worker.js' }, outdir: 'dist' });
for (const f of ['index.html', 'gallery.css']) fs.copyFileSync(`src/gallery/${f}`, `dist/${f}`);
fs.copyFileSync('node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff2', 'dist/young-serif.woff2'); fs.copyFileSync('node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2', 'dist/instrument-sans.woff2');
if (!fs.existsSync('dist/stills')) fs.symlinkSync('../public/stills', 'dist/stills'); // one copy while working; `npm run build -- --copy` makes a folder to publish
if (process.argv.includes('--copy')) { fs.rmSync('dist/stills', { recursive: true }); fs.cpSync('public/stills', 'dist/stills', { recursive: true }); }
if (!fs.existsSync('dist/film') && fs.existsSync('public/film')) fs.symlinkSync('../public/film', 'dist/film');
if (process.argv.includes('--copy') && fs.existsSync('public/film')) { fs.rmSync('dist/film', { recursive: true }); fs.cpSync('public/film', 'dist/film', { recursive: true }); }
if (!fs.existsSync('dist/land')) fs.symlinkSync('../public/land', 'dist/land'); if (process.argv.includes('--copy')) { fs.rmSync('dist/land', { recursive: true }); fs.cpSync('public/land', 'dist/land', { recursive: true }); }
if (!fs.existsSync('dist/world')) fs.symlinkSync('../public/world', 'dist/world'); if (process.argv.includes('--copy')) { fs.rmSync('dist/world', { recursive: true }); fs.cpSync('public/world', 'dist/world', { recursive: true }); }
