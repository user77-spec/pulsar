"""Build the portable document with Python 3.9+ and no external packages."""
from pathlib import Path
import json, re, base64, argparse
from zipfile import ZipFile
root=Path(__file__).resolve().parents[1]/'app'
src=root/'src'
def read(p):return p.read_text(encoding='utf-8')
def asset(name):
    f=root/'assets'/name
    mime={'.woff':'font/woff','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png'}[f.suffix]
    return 'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
def read_catalog():
    groups=json.loads(read(src/'catalog.json'))
    ids=set()
    for group in groups:
        if not 1<=len(group['scenes'])<=8:raise ValueError('Use 1 to 8 scenes per group')
        for entry in group['scenes']:
            i=entry['id']
            if i in ids or not re.fullmatch('[a-z][a-zA-Z0-9_]*',i):raise ValueError('Invalid or duplicate scene name '+i)
            if not re.fullmatch('#[a-fA-F0-9]{6}',entry['color']):raise ValueError('Expected hex colour for '+i)
            ids.add(i)
    return groups
def shader(group):
    body=[];routes=[]
    for number,item in enumerate(group['scenes']):
        name=item['id']
        code=read(src/'scenes'/(name+'.glsl'))
        if not re.search(r'\bvec3\s+'+name+r'\s*\(\s*vec2\b',code):raise ValueError('Missing scene function '+name)
        body.append(code)
        tag=('else ' if number else '')+('if(scene=='+str(number)+')' if number<len(group['scenes'])-1 else '')
        routes.append(tag+' c='+name+'(p);')
    return read(src/'show.frag').replace('// @SCENES','\n'.join(body)).replace('// @ROUTES','\n    '.join(routes))
def encode(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def expand(m):
    name=m.group(1)
    if name=='catalog':return encode(read_catalog())
    if name=='programs':return encode([shader(g) for g in read_catalog()])
    if name=='covers':
        files=[]
        with ZipFile(root/'assets'/'covers.zip') as archive:
            for g in read_catalog():
                for scene in g['scenes']:
                    name=scene['id']+'.webp'
                    local=root/'assets'/name
                    if local.is_file():
                        raw=local.read_bytes()
                    else:
                        if name not in archive.namelist():
                            print('Using fallback thumbnail for',scene['id'])
                            name='vortex.webp'
                        raw=archive.read(name)
                    if raw[:4]!=b'RIFF' or raw[8:12]!=b'WEBP':
                        raise ValueError('Bad WebP thumbnail '+name)
                    files.append('data:image/webp;base64,'+base64.b64encode(raw).decode())
        return encode(files)
    if name=='OFL.txt':return read(root/'assets'/name).replace('--','  ')
    if (src/name).exists():return compile_src(name)
    return asset(name)
def compile_src(name):
    return re.sub(r'\[\[([a-zA-Z0-9.\-]+)\]\]',expand,read(src/name))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='check index.html without modifying files')
    args=parser.parse_args()
    out=root/'index.html'
    data=compile_src('app.html').encode('utf-8')
    if args.check:
        if not out.exists() or out.read_bytes()!=data:
            raise SystemExit('index.html differs from source. Run python scripts/assemble.py')
        print('Reproducible build OK')
    else:
        out.write_bytes(data)
        print(out,out.stat().st_size)
