// Serves dist/ and the register of inhabitants. The collection alone will run on any static host.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { peopleApi, bashVerifier } from '../server/people.mjs';
const root = path.resolve('dist'), T = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', woff2: 'font/woff2', webp: 'image/webp', txt: 'text/plain', json: 'application/json', mp4: 'video/mp4', jpg: 'image/jpeg', vtt: 'text/vtt; charset=utf-8', srt: 'application/x-subrip', mp3: 'audio/mpeg' }, port = +(process.env.PORT || 4173);
const people = peopleApi({ dir: path.resolve(process.env.LOOTVERSE_DIR || 'var'), verify: bashVerifier(port), keepers: (process.env.KEEPERS || '03gg2x8w2ocufzcwwto9p2669').split(',') });
// Files named for their contents never change. Pictures may be made again, so they are used at once and checked now and then.
const kept = (url, p) => (/-[0-9A-Za-z]{8}\.(js|css|woff2)$/.test(p) || url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : /\.(webp|jpg|mp3)$/.test(p) ? 'public, max-age=3600, stale-while-revalidate=604800' : 'no-cache');
http.createServer(async (q, s) => {
  if (await people(q, s)) return;
  let url, p; try { url = new URL(q.url, 'http://x'); p = path.join(root, decodeURIComponent(url.pathname)); } catch { s.writeHead(400).end(); return; }
  if (p !== root && !p.startsWith(root + path.sep)) { s.writeHead(403).end(); return; } if (p.endsWith('/') || p === root) p = path.join(root, 'index.html');
  fs.stat(p, (e, st) => {
    if (e || !st.isFile()) { s.writeHead(404).end('Not found'); return; }
    const x = p.split('.').pop(), tag = `"${st.size}-${st.mtimeMs | 0}"`, h = { 'content-type': T[x] ?? 'application/octet-stream', etag: tag, 'cache-control': kept(url, p) };
    if (q.headers['if-none-match'] === tag) { s.writeHead(304, h).end(); return; }
    const send = (code, head, f, o) => { s.writeHead(code, head); if (q.method === 'HEAD') { s.end(); return; } const r = fs.createReadStream(f, o); r.on('error', () => s.destroy()); r.pipe(s); s.on('close', () => r.destroy()); };
    if (/^(html|js|css|bin)$/.test(x)) { const can = q.headers['accept-encoding'] ?? ''; h.vary = 'accept-encoding';
      if (/\bbr\b/.test(can)) return fs.stat(`${p}.br`, (no, b) => (no || b.mtimeMs < st.mtimeMs ? zipped() : send(200, { ...h, 'content-encoding': 'br', 'content-length': b.size }, `${p}.br`)));
      return zipped();
      function zipped() { if (!/gzip/.test(can) || q.method === 'HEAD') return send(200, { ...h, 'content-length': st.size }, p); s.writeHead(200, { ...h, 'content-encoding': 'gzip' }); const f = fs.createReadStream(p); f.on('error', () => s.destroy()); f.pipe(zlib.createGzip()).pipe(s); } }
    h['accept-ranges'] = 'bytes'; const g = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range ?? '');
    if (g && (g[1] || g[2])) { const from = g[1] ? +g[1] : Math.max(0, st.size - +g[2]), to = g[1] && g[2] ? Math.min(+g[2], st.size - 1) : st.size - 1; if (from > to || from >= st.size) { s.writeHead(416, { 'content-range': `bytes */${st.size}` }).end(); return; } return send(206, { ...h, 'content-range': `bytes ${from}-${to}/${st.size}`, 'content-length': to - from + 1 }, p, { start: from, end: to }); }
    send(200, { ...h, 'content-length': st.size }, p);
  });
}).listen(port, '0.0.0.0', () => console.log(`Clay Loot on ${port}`));
