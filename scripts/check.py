"""Run from a clean checkout. Requires Python 3.9+ and Node.js 18+."""
from pathlib import Path
import shutil
import subprocess
import sys
import json
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
app = root/'app'
def run(*cmd):
    subprocess.run(cmd, cwd=root, check=True)

if __name__ == '__main__':
    if not shutil.which('node'):
        raise SystemExit('Install Node.js 18+ to run the test suite')
    run(sys.executable,'scripts/assemble.py','--check')
    catalog=json.loads((app/'src/catalog.json').read_text(encoding='utf-8'))
    with ZipFile(app/'assets/covers.zip') as archive:
        if archive.testzip() is not None:
            raise SystemExit('Bad thumbnail archive')
        for bank in catalog:
            for scene in bank['scenes']:
                f=scene['id']+'.webp'
                if f not in archive.namelist() and not (app/'assets'/f).is_file():
                    raise SystemExit('Missing thumbnail: '+f)
    for path in sorted((root/'tests').glob('test-*.cjs')):
        run('node',str(path))
