"""From key poses to the files of the site: python3 tools/motion/make.py [id | set:name ...]

Builds the clips with engine/, packs them into data/motions, and adds the equipment they need to data/equipment.
Needs numpy, node with the packages of this repository, and a copy of TalktoFit 3D exercises 2.0.0 in .sources/talktofit (bodies and machines):
  git clone --depth 1 --branch v2.0.0 https://github.com/cihataykas/talktofit-3d-exercises .sources/talktofit
--list writes the names, muscles and mistakes of all of them in build/motion/data/catalog.json, and builds nothing.
GOOD=1 leaves out the mistakes, SEX=male builds one body: both make a first try faster. MOTION_WORK is another work folder.
"""
import json, os, shutil, struct, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; WORK = Path(os.environ.get('MOTION_WORK', ROOT / 'build/motion')); SOURCE = ROOT / '.sources/talktofit/data'

def prepare():
    if not SOURCE.exists(): sys.exit(__doc__)
    (WORK / 'data/clips').mkdir(parents=True, exist_ok=True); gear = WORK / 'data/equipment'
    if not (WORK / 'data/rigs').exists(): (WORK / 'data/rigs').symlink_to(SOURCE / 'rigs')
    if not gear.exists(): shutil.copytree(SOURCE / 'equipment', gear, copy_function=os.link)
    sys.path.insert(0, str(ROOT / 'tools/motion/engine')); from split import split; split(gear)

def needs(clip):
    raw = clip.read_bytes(); h = json.loads(raw[8:struct.unpack('<I', raw[4:8])[0]]); return {h.get('stationary'), h.get('prop'), *h.get('rigid', []), *(p[0] for p in h.get('pieces', []))} - {None}

def main():
    prepare(); want = [x for a in sys.argv[1:] for x in a.split(',') if x]; clips = WORK / 'data/clips'
    if not want: sys.exit('Name at least one movement or set:name')
    if want == ['--list']: return subprocess.run([sys.executable, 'build.py', '--list'], cwd=ROOT / 'tools/motion/engine', check=True)
    for f in clips.glob('*.bin'): f.unlink()
    subprocess.run([sys.executable, 'build.py', *want], cwd=ROOT / 'tools/motion/engine', check=True); made = sorted(clips.glob('*.bin'))
    if not made: sys.exit('No movement has this name: ' + ' '.join(want))
    subprocess.run([sys.executable, str(ROOT / 'tools/motion/pack.py'), str(clips), str(ROOT / 'data/motions')], check=True)
    ids = sorted({f.stem.rsplit('-', 1)[0] for f in made})
    missing = {n for f in made for n in needs(f) if not (ROOT / f'data/equipment/{n}.mvb').exists()}
    if missing:
        new = WORK / 'new'; shutil.rmtree(new, ignore_errors=True); new.mkdir()
        for n in missing: [shutil.copy(WORK / f'data/equipment/{n}.{k}', new) for k in ('json', 'bin')]
        subprocess.run(['node', 'tools/encode-meshes.mjs', 'equipment', os.path.relpath(new, ROOT)], cwd=ROOT, check=True)
    parts = [subprocess.Popen(['npx', 'tsx', 'packages/player/settle/settle.ts', *ids[i::6]], cwd=ROOT) for i in range(min(6, len(ids)))]      # our bodies are not as thick as the plain one
    if any([p.wait() for p in parts]): sys.exit('settle.ts failed')
    parts = [subprocess.Popen(['npx', 'tsx', 'packages/player/settle/guides.ts', *ids[i::6]], cwd=ROOT) for i in range(min(6, len(ids)))]      # from where each mistake is shown
    if any([p.wait() for p in parts]): sys.exit('guides.ts failed')

if __name__ == '__main__': main()
