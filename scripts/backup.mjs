// Copies the register of inhabitants and their pictures to backups/, every hour, keeping the last 48. `--once` makes one and stops.
import fs from 'node:fs'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite';
const from = path.resolve(process.env.LOOTVERSE_DIR || 'var'), to = path.resolve('backups');
function copy() { const name = new Date().toISOString().slice(0, 23).replace(/[:.]/g, '-'), part = path.join(to, `.${name}`), out = path.join(to, name); fs.mkdirSync(part, { recursive: true });
  const db = new DatabaseSync(path.join(from, 'lootverse.db'), { readOnly: true }); db.exec(`VACUUM INTO '${path.join(part, 'lootverse.db')}'`); db.close(); fs.cpSync(path.join(from, 'people'), path.join(part, 'people'), { recursive: true });
  const b = new DatabaseSync(path.join(part, 'lootverse.db'), { readOnly: true }), n = b.prepare('SELECT count(*) n FROM people').get().n, ok = b.prepare('PRAGMA integrity_check').get().integrity_check; b.close(); if (ok !== 'ok') throw new Error(ok); fs.renameSync(part, out);
  fs.readdirSync(to).filter((f) => /^\d{4}-/.test(f)).sort().slice(0, -48).forEach((f) => fs.rmSync(path.join(to, f), { recursive: true })); console.log(name, n, 'people', fs.readdirSync(path.join(out, 'people')).length, 'pictures'); }
const go = () => { try { copy(); } catch (e) { console.error('Backup failed:', e.message); if (process.argv.includes('--once')) process.exitCode = 1; } }; go(); if (!process.argv.includes('--once')) setInterval(go, 36e5);
