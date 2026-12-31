"""Zips the project for its repository, and assets/ alone for other projects. Never includes anyone's registered character.
   python3 scripts/pack.py [output folder]"""
import json, os, sys, zipfile
OUT = sys.argv[1] if len(sys.argv) > 1 else 'packs'
SKIP = {'node_modules', 'dist', '.git', 'var', 'backups', 'packs', '__pycache__', '.playwright-cli', 'film/.cache', 'film/shots', 'film/audio/old', 'public/film'}
def skip(p): n = os.path.basename(p); return p in SKIP or n in {'__pycache__', '.DS_Store', 'mix.wav'} or (p.startswith('film/audio/vo')) or p.endswith(('.db', '.tmp', '.log'))
def files(root):
    for d, ds, fs in os.walk(root):
        rel = lambda n: os.path.relpath(os.path.join(d, n), '.')
        ds[:] = sorted(x for x in ds if not skip(rel(x)))
        for f in sorted(fs):
            if not skip(rel(f)) and not os.path.islink(rel(f)): yield rel(f)
# Recordings whose terms do not allow them in an open asset pack.
HELD = {f for r in json.load(open('film/audio/provenance.json'))['recordings'] if r['status'] != 'cc0' for f in r['files']}
def pack(name, root):
    os.makedirs(OUT, exist_ok=True); p = f'{OUT}/{name}.zip'; n = 0
    with zipfile.ZipFile(p, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for f in files(root):
            if root == 'assets' and f in HELD: continue
            z.write(f, f if root == '.' else os.path.join('clay-loot-assets', os.path.relpath(f, root))); n += 1
    big = max(zipfile.ZipFile(p).infolist(), key=lambda i: i.file_size); print(p, n, 'files', round(os.path.getsize(p) / 1e6, 1), 'MB; largest', big.filename, round(big.file_size / 1e6, 1), 'MB')
pack('clay-loot', '.'); pack('clay-loot-assets', 'assets')
