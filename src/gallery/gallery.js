import { SLOTS, catalog, CONTRACT, parseIdentity, identity, enumerateValidDescriptors, decodeOgBag } from '../protocol/index.js';
import { createRecipe } from '../recipe/index.js';
import { exportGLB } from '../export/index.js';
import { ORDERS } from '../sculpt/motifs.js';
import { baseId, orderId } from './picks.js';
import { Stage, still_, snap, PAPER } from './stage.js';
import { ask } from './pool.js';
import { variants, change } from '../protocol/variants.js';
import { openCast, openPerson, closeCast } from './cast.js';
import { begin, hills, leaveHills, world, onWorld, faces, face, carriers, wearers, SKY } from './people.js';
import { onCapture } from './capture.js';
import { openWorld, closeWorld } from './adventure.js';
import { bagItems } from '../character/index.js';
import { playFilm, firstVisit } from './intro.js';
const $ = (s, e = document) => e.querySelector(s), page = $('#page'), studio = $('#studio'), panel = $('#panel'), over = $('#over'), nav = $('#nav');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const NAME = { WEAPON: 'Weapons', CHEST: 'Chest', HEAD: 'Head', WAIST: 'Waist', FOOT: 'Feet', HAND: 'Hands', NECK: 'Neck', RING: 'Rings' }, css = (s) => `var(--${s})`;
const MADE = { Metal: /Warhammer|Quarterstaff|Maul|Mace|Falchion|Scimitar|Long Sword|Short Sword|Katana|Helm|Crown|Plate|Chestplate|Mail|Mesh|Chain|Greaves|Gauntlets|Heavy|War |Gold|Silver|Bronze|Platinum|Titanium|Necklace|Amulet|Pendant/, Leather: /Leather|Wool Shoes/, Cloth: /Silk|Linen|Wool|Robe|Shirt|Hood$|Sash|Shoes|Gloves$|^Cap$|Brightsilk/, Demon: /Demon/, Dragon: /Dragon/, Sacred: /Divine|Holy/, Magic: /Wand|Grimoire|Chronicle|Tome|Book/ };
let query = '', made = null, stage = null, scrolls = {}, now = '';
const piece = (id, src, title, sub = '', cls = '') => `<a class="piece ${cls}" href="#/item/${id}"><span class="pic"><img src="${src}" alt="" loading="lazy" width="400" height="400"></span><b>${esc(title)}</b>${sub && `<small>${esc(sub)}</small>`}</a>`;

// A photograph that is not there is sculpted on the spot instead. Errors do not bubble, so listen on the way down.
page.addEventListener('error', (e) => { const m = e.target; if (m.tagName !== 'IMG' || m.dataset.live) return; m.dataset.live = 1; const id = m.closest('a')?.getAttribute('href').match(/^#\/item\/([^/]+)/)?.[1], d = id && parseIdentity(id); if (!d) return; const pic = m.parentElement; m.hidden = true; pic.classList.add('busy');
  still_(id).then((u) => { m.src = u; }, () => { m.src = `stills/${d.slot}.${d.baseIndex}.webp`; }).finally(() => { m.hidden = false; pic.classList.remove('busy'); }); }, true);

// ---------------------------------------------------------------- items
function items() {
  page.innerHTML = `<div class="bar"><input type="search" placeholder="Find an item, name or bag" aria-label="Find an item, name or bag" value="${esc(query)}"><div class="chips" role="group" aria-label="Kind">${Object.keys(MADE).map((k) => `<button aria-pressed="${made === k}" data-made="${k}">${k}</button>`).join('')}</div></div><div id="rolls"></div>`;
  $('input', page).oninput = (e) => { query = e.target.value; rolls(); }; page.querySelectorAll('[data-made]').forEach((b) => { b.onclick = () => { made = made === b.dataset.made ? null : b.dataset.made; page.querySelectorAll('[data-made]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.made === made)); rolls(); }; }); rolls();
}
function rolls() { const q = query.trim().toLowerCase(); let html = '', first = null;
  for (const s of SLOTS) { const L = catalog.baseItems[s].map((n, i) => [n, i]).filter(([n]) => (!q || n.toLowerCase().includes(q) || NAME[s].toLowerCase().includes(q)) && (!made || MADE[made].test(n))); if (L.length) { first ??= s; html += `<section class="roll" style="background:${css(s)}"><h2>${NAME[s]}</h2><div class="wall">${L.map(([n, i]) => piece(baseId(s, i), `stills/${s}.${i}.webp`, n)).join('')}</div></section>`; } }
  if (q && !made) { const w = words(q); if (w) html = `<section class="roll" style="background:${css(first ?? 'NECK')}"><h2>Names</h2><div class="wall words">${w}</div></section>${html}`; first ??= 'NECK';
    if (/^#?\d+$/.test(q) && +q.replace('#', '') >= 1 && +q.replace('#', '') <= 8000) { html = `<section class="roll" style="background:${css('RING')}"><h2><a href="#/bag/${+q.replace('#', '')}">Open bag ${+q.replace('#', '')}</a></h2></section>`; first = 'RING'; } }
  $('#rolls').innerHTML = html || `<section class="roll"><p class="none">Nothing matches. Try another word or kind.</p></section>`; paper(first ?? 'WEAPON'); }
function paper(s) { document.body.style.background = css(s); $('meta[name=theme-color]').content = '#' + PAPER[s].toString(16); }

// ---------------------------------------------------------------- names and orders
const memo = new Map(); const once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const spread = (i) => SLOTS[(i * 5 + 1) % 6];
const nameId = (kind, i) => once(`${kind}${i}`, () => { const L = [...enumerateValidDescriptors(spread(i), { greatness: 19 + (i % 2), [kind]: i })]; const all = L.length ? L : [...enumerateValidDescriptors(spread(i), { [kind]: i })]; return identity(all[(i * 101) % all.length]); });
const word = (kind, i) => { const f = kind === 'prefix' ? 'namePrefixes' : 'nameSuffixes'; return `<a class="piece" href="#/word/${kind}/${i}"><span class="pic"><img src="stills/${kind}-${i}.webp" alt="" loading="lazy" width="200" height="200"></span><b>${esc(catalog[f][i])}</b></a>`; };
const words = (q) => catalog.namePrefixes.map((n, i) => (n.toLowerCase().includes(q) ? word('prefix', i) : '')).join('') + catalog.nameSuffixes.map((n, i) => (n.toLowerCase().includes(q) ? word('suffix', i) : '')).join('');
function names() { paper('NECK'); page.innerHTML = `<section class="roll" style="background:${css('NECK')};padding-top:calc(34px + var(--t))"><h2>First names</h2><div class="wall words">${words('').split('</a>').slice(0, 69).join('</a>')}</a></div></section><section class="roll" style="background:${css('FOOT')}"><h2>Last names</h2><div class="wall words">${catalog.nameSuffixes.map((_, i) => word('suffix', i)).join('')}</div></section>`; }
const TINT = ['RING', 'WAIST', 'FOOT', 'HAND', 'HEAD', 'CHEST', 'NECK', 'WEAPON'];
function orders() { paper(TINT[0]); page.innerHTML = ORDERS.map((o, i) => `<section class="roll" style="background:${css(TINT[i % 8])}${i ? '' : ';padding-top:calc(34px + var(--t))'}"><div class="order"><div><img class="crest" src="stills/order-${i}.webp" alt="" width="200" height="200" loading="lazy"><h2>${esc(catalog.orders[i].replace(/^of (the )?/, ''))}</h2><p>${esc(o.rhythm[0].toUpperCase() + o.rhythm.slice(1))}</p><div data-sworn="${i}"></div></div><div class="wall">${SLOTS.map((s) => { const id = once(`o${i}${s}`, () => orderId(s, i)), d = parseIdentity(id); return piece(id, `stills/order-${i}-${s}.webp`, d.baseName); }).join('')}</div></div></section>`).join(''); }

// ---------------------------------------------------------------- bags
function bag(n) { n = Math.min(8000, Math.max(1, Math.round(+n) || 1 + Math.floor(Math.random() * 8000))); const tint = TINT[n % 8]; paper(tint); const L = decodeOgBag(n);
  page.innerHTML = `<section class="roll" style="background:${css(tint)};padding-top:calc(34px + var(--t))"><form class="bag"><label for="bag">Bag</label><input id="bag" type="number" inputmode="numeric" min="1" max="8000" value="${n}" required><button class="btn full">Open</button><button class="btn" type="button" id="any">Any bag</button><a class="btn" href="#/character/bag/${n}">Wear it</a><a class="btn" target="_blank" rel="noopener" href="https://etherscan.io/token/${CONTRACT}?a=${n}">Etherscan</a></form><div data-worn="${n}"></div><div class="wall">${L.map(({ descriptor: d }) => `<a class="piece" href="#/item/${identity(d)}"><span class="pic busy"><img alt="" hidden width="400" height="400"></span><b>${esc(d.displayName)}</b><small>Greatness ${d.greatness}</small></a>`).join('')}</div></section>`;
  $('form', page).onsubmit = (e) => { e.preventDefault(); go(`#/bag/${$('#bag').value}`); }; $('#any').onclick = () => go(`#/bag/${1 + Math.floor(Math.random() * 8000)}`);
  const pics = page.querySelectorAll('.pic'); L.forEach(({ descriptor: d }, i) => still_(identity(d)).then((u) => { const m = $('img', pics[i]); m.src = u; m.hidden = false; }, () => { const m = $('img', pics[i]); m.src = `stills/${d.slot}.${d.baseIndex}.webp`; m.hidden = false; }).finally(() => pics[i].classList.remove('busy'))); }

// ---------------------------------------------------------------- the studio
const KEYS = ['greatness', 'orderIndex', 'namePrefixIndex', 'nameSuffixIndex'];
let item = null, beside = null, back = '#/items';
function open(id, other) {
  const d = parseIdentity(id); if (!d) return go('#/items', true); item = d; beside = other && parseIdentity(other) ? other : null; const L = variants(d), at = L.findIndex((x) => identity(x) === id), tiers = [...new Set(L.map((x) => x.greatness))], here = L.filter((x) => x.greatness === d.greatness);
  const pick = (key, kind, title, list) => { if (d[key] == null) return ''; const can = [...new Set(here.map((x) => x[key]))].sort((a, b) => a - b); return `<h3>${title}<span>${esc(list[d[key]])}</span></h3><div class="picks ${can.length > 20 ? 'long' : ''}" role="group" aria-label="${title}">${can.map((i) => `<button data-key="${key}" data-v="${i}" aria-pressed="${i === d[key]}" title="${esc(list[i])}" aria-label="${esc(list[i])}"><img src="stills/${kind}-${i}.webp" alt="" loading="lazy"></button>`).join('')}</div>`; };
  const hold = [...panel.querySelectorAll('.picks.long')].map((e) => e.scrollTop), top = panel.scrollTop;
  panel.style.setProperty('--paper', css(d.slot)); paper(d.slot);
  panel.innerHTML = `<h1>${esc(d.displayName)}</h1><select aria-label="Item">${SLOTS.map((s) => `<optgroup label="${NAME[s]}">${catalog.baseItems[s].map((n, i) => `<option value="${s}.${i}" ${s === d.slot && i === d.baseIndex ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>
  <h3>Greatness</h3><div class="steps" role="group" aria-label="Greatness">${tiers.map((g) => `<button data-key="greatness" data-v="${g}" aria-pressed="${g === d.greatness}">${g}</button>`).join('')}</div>
  ${pick('orderIndex', 'order', 'Order', catalog.orders)}${pick('namePrefixIndex', 'prefix', 'First name', catalog.namePrefixes)}${pick('nameSuffixIndex', 'suffix', 'Last name', catalog.nameSuffixes)}
  <div class="count"><button class="btn" data-step="-1" aria-label="Previous variation">‹</button><p>Variation ${(at + 1).toLocaleString('en')} of ${L.length.toLocaleString('en')}</p><button class="btn" data-step="1" aria-label="Next variation">›</button></div>
  <p class="found" aria-live="polite"></p><div data-carried="${id}"></div><div class="row"><a class="btn" href="#/character/wear/${id}">Wear it</a><button class="btn" data-get="glb">3D model</button><button class="btn" data-get="png">Picture</button><button class="btn" data-get="json">Recipe</button></div>`;
  panel.scrollTop = top; panel.querySelectorAll('.picks.long').forEach((e, i) => { const s = $('[aria-pressed=true]', e); e.scrollTop = hold[i] ?? 0; if (s && (s.offsetTop - e.offsetTop < e.scrollTop || s.offsetTop - e.offsetTop > e.scrollTop + e.clientHeight - 40)) e.scrollTop = s.offsetTop - e.offsetTop - 60; });
  over.innerHTML = `<div class="tl"><button class="btn solid" data-do="back">Back</button><button class="btn solid" data-do="compare">${beside ? 'Close comparison' : 'Compare'}</button><button class="btn solid" data-do="any">Surprise me</button></div>${beside ? `<p class="tag">${esc(parseIdentity(beside).displayName)}</p><p class="tag">${esc(d.displayName)}</p>` : ''}`;
  const held = stage && !stage.flat && stage.spots[0].id; if (!held && !stage?.flat) over.insertAdjacentHTML('beforeend', `<img class="flat wait" alt="" src="stills/${d.slot}.${d.baseIndex}.webp">`);
  $('#stage').setAttribute('aria-label', `${d.displayName}, in 3D`);
  stage ??= hook(raise()); stage.on = true; stage.two = !!beside; stage.wall = PAPER[d.slot]; layout(); if (beside) stage.show(0, beside, () => {}); else if (stage.spots[1].id) stage.clear(1), stage.spots[1].want = null;
  stage.show(beside ? 1 : 0, id, (s) => { over.classList.toggle('busy', s === 'working' || s === 'here'); if (s === 'here' || s === 'done') over.querySelector('.wait')?.remove(); if (s === 'failed') $('.found', panel).textContent = 'This one would not hold together. Try again or pick another.'; });
  social(); ask({ id, find: true }, { lane: 'find' }).then((b) => { const e = $('.found', panel); if (e && item === d) e.innerHTML = b.length ? `In ${b.length > 1 ? 'bags' : 'bag'} ${b.slice(0, 6).map((n) => `<a href="#/bag/${n}">${n}</a>`).join(', ')}${b.length > 6 ? ` and ${b.length - 6} more` : ''}` : 'Possible, but in none of the 8,000 bags'; }, () => {});
}
function layout() { if (!stage) return; const W = innerWidth, H = innerHeight, small = W <= 820, p = panel.getBoundingClientRect(), f = small ? { x: 12, y: 66, w: W - 24, h: Math.max(80, p.top - 78) } : { x: 24, y: 76, w: p.left - 48, h: H - 130 }; stage.free = f; stage.dirty = true; over.style.setProperty('--cx', `${f.x + f.w / 2}px`); over.style.setProperty('--cb', `${small ? H - p.top + 12 : 26}px`);
  const w = $('.wait', over); if (w) Object.assign(w.style, { left: `${f.x}px`, top: `${f.y}px`, width: `${f.w}px`, height: `${f.h}px` });
  const t = over.querySelectorAll('.tag'), wide = f.w >= f.h * 0.95; t.forEach((e, i) => { e.style.left = `${wide ? f.x + f.w * (0.25 + i * 0.5) : f.x + f.w / 2}px`; e.style.top = wide ? (small ? `${p.top - 48}px` : `${H - 62}px`) : `${f.y + f.h * (i ? 1 : 0.5) - 24}px`; }); }
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); };
const show = (d) => go(`#/item/${identity(d)}${beside ? `/${beside}` : ''}`, true);
studio.addEventListener('click', async (e) => { const b = e.target.closest('button'); if (!b || !item) return; const { key, v, step, get } = b.dataset;
  if (key) { show(change(item, key, +v)); $(`[data-key=${key}][data-v="${v}"]`, panel)?.focus({ preventScroll: true }); } else if (step) { const L = variants(item), i = L.findIndex((x) => identity(x) === identity(item)); show(L[(i + +step + L.length) % L.length]); $(`[data-step="${step}"]`, panel)?.focus({ preventScroll: true }); }
  else if (b.dataset.do === 'back') go(back); else if (b.dataset.do === 'any') { const s = SLOTS[Math.floor(Math.random() * 8)], n = Math.floor(Math.random() * catalog.baseItems[s].length), L = variants({ slot: s, baseIndex: n }); show(L[Math.floor(Math.random() * L.length)]); }
  else if (b.dataset.do === 'compare') { if (beside) go(`#/item/${identity(item)}`, true); else { const L = variants(item), g = [...new Set(L.map((x) => x.greatness))], up = item.greatness === g[g.length - 1] ? g[0] : g[g.length - 1]; go(`#/item/${identity(change(item, 'greatness', up))}/${identity(item)}`, true); } }
  else if (get) { const id = identity(item), d = item, file = d.displayName.replace(/["']/g, '').replace(/[^\w+]+/g, '-').toLowerCase(); b.disabled = true; try { if (get === 'json') save(new Blob([JSON.stringify(createRecipe(d), null, 1)], { type: 'application/json' }), `${file}.json`); else if (get === 'png') save(await snap(id, await ask({ id, detail: 1 }), 1600, stage.yaw), `${file}.png`); else { const { assemble, dispose } = await import('../sculpt/figure.js'), f = assemble(await ask({ id, detail: 1 }), { name: d.displayName, descriptor: d }); save(new Blob([await exportGLB(f)], { type: 'model/gltf-binary' }), `${file}.glb`); dispose(f); } } catch (x) { console.error(x); $('.found', panel).textContent = 'That file could not be made. Try again.'; } b.disabled = false; } });
studio.addEventListener('keydown', (e) => { if (e.key === 'Escape') go(back); });
panel.addEventListener('change', (e) => { if (e.target.tagName !== 'SELECT') return; const [s, b] = e.target.value.split('.'), L = variants({ slot: s, baseIndex: +b }), d = item, cost = (x) => KEYS.reduce((c, k) => c + (k === 'greatness' ? Math.abs(x[k] - d[k]) * 3 : x[k] !== d[k] ? 10 : 0), 0); show(L.reduce((a, x) => (cost(x) < cost(a) ? x : a))); });
/** Where 3D is unavailable, the studio shows the photograph of the base instead. */
function raise() { try { return new Stage($('#stage')); } catch (e) { console.warn('3D is unavailable', e); $('.wait', over)?.remove(); $('#stage').hidden = true; const flat = { flat: true, spots: [{}, {}], free: {}, yaw: 0, reset() {}, draw() {}, clear(i) { flat.spots[i] = {}; }, async show(i, id, state) { flat.spots[i] = { id }; const d = parseIdentity(id), F = flat.free, n = flat.two ? 2 : 1, m = new Image(); m.src = `stills/${d.slot}.${d.baseIndex}.webp`; m.alt = d.baseName; m.className = 'flat'; Object.assign(m.style, { left: `${F.x + (i * F.w) / n}px`, top: `${F.y}px`, width: `${F.w / n}px`, height: `${F.h}px` }); over.append(m); state('done'); } }; return flat; } }
function hook(s) { $('#stage').addEventListener('pointerdown', () => { s.turning = false; }); onCapture(() => s.on, async ({ capture, signal }) => { for (let i = 0; i < 60 && s.on && over.classList.contains('busy') && !signal.aborted; i++) await new Promise((r) => setTimeout(r, 200)); if (signal.aborted) return; if (s.on) s.draw(); capture(); }); return s; }
addEventListener('resize', layout); window.bash?.safeArea?.onChange?.(() => setTimeout(layout, 300));

// ---------------------------------------------------------------- finding the way
function go(h, swap) { if (swap) { history.replaceState(null, '', h); route(); } else if (location.hash === h) route(); else location.hash = h; }
function route() { const h = location.hash || '#/', [, view = '', a, b] = h.split('/');
  if (view === 'word') return go(`#/item/${nameId(a === 'prefix' ? 'namePrefixIndex' : 'nameSuffixIndex', +b)}`, true);
  closeWorld(); if (view === 'world') { closeCast(); leaveHills(); if (!page.hidden && now) { scrolls[now] = scrollY; back = now; } if (stage) stage.on = false; item = null; page.hidden = nav.hidden = studio.hidden = true; now = h; return openWorld((to) => go(to ?? '#/')); }
  if (view === 'character') { if (!page.hidden && now) { scrolls[now] = scrollY; back = now; } if (stage) { stage.on = false; stage.spots.forEach((s) => { s.want = null; s.fresh = true; s.fine = false; }); } item = null; leaveHills(); page.hidden = nav.hidden = studio.hidden = true; now = '#/character'; return openCast(a, b, () => go(/^#\/(character|world)/.test(back) ? '#/' : back)); }
  if (view === 'person') { leaveHills(); if (!page.hidden && now) { scrolls[now] = scrollY; back = now; } if (stage) stage.on = false; item = null; page.hidden = nav.hidden = studio.hidden = true; now = h; return openPerson(a, () => go(/^#\/(character|person|world)/.test(back) ? '#/' : back)); }
  closeCast(); leaveHills();
  if (view === 'item') { if (page.hidden === false) { scrolls[now] = scrollY; back = now || '#/items'; } page.hidden = nav.hidden = true; studio.hidden = false; const was = now; now = h; if (!was.startsWith('#/item')) { panel.scrollTop = 0; stage?.reset(); if (stage) stage.turning = true; } return open(a, b); }
  if (!page.hidden && now) scrolls[now] = scrollY; page.hidden = nav.hidden = false; studio.hidden = true; if (stage) { stage.on = false; stage.spots.forEach((s, i) => { s.want = null; s.fresh = true; s.fine = false; if (s.id) stage.clear(i); }); } item = null; if (view === 'bag' && !a) return go(`#/bag/${1 + Math.floor(Math.random() * 8000)}`, true); now = h;
  nav.querySelectorAll('a').forEach((x) => { const on = x.getAttribute('href').slice(2) === view; on ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); });
  ({ orders, names, items, bag: () => bag(a) }[view] ?? people)(); social(); scrollTo(0, scrolls[h] ?? 0); }
function people() { document.body.style.background = SKY; $('meta[name=theme-color]').content = SKY; hills(page); }
/** Wherever something is worn, carried or sworn to, show by whom. */
function social() { const put = (key, title, f) => document.querySelectorAll(`[data-${key}]`).forEach((e) => { const L = f(e.dataset[key]); e.innerHTML = L.length ? `<h3>${title}</h3>${faces(L, 8)}` : ''; }); put('worn', 'Worn by', (n) => wearers(bagItems(+n))); put('sworn', 'Sworn to it', (i) => world.people.filter((p) => p.allied === +i)); put('carried', 'Carried by', carriers);
  const m = world.mine, y = $('#me'), html = m ? `<img src="${face(m)}" alt="${esc(m.c.name)}, you" width="36" height="36">` : 'You'; if (y.innerHTML !== html) y.innerHTML = html; y.classList.toggle('is', !!m); y.href = m ? `#/person/${m.id}` : '#/character'; }
onWorld(social); begin();
addEventListener('hashchange', route); history.scrollRestoration = 'manual'; route(); $('#play').onclick = () => playFilm({ replay: true }); firstVisit($('#play'));
