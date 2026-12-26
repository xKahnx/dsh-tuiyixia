"""Build a self-contained, deterministic archive and isolate a byte-exact verification copy."""
import gzip, hashlib, io, json, secrets, subprocess, tarfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
FILES={'LICENSE','README.md','package.json','cordis.patch.yml','icon.svg','locale/zh.json','locale/en.json','index.js','client.js',
       'lib/budget.js','lib/runtime.js','lib/http.js','lib/preferences.js'}
TEMP=ROOT/'artifacts'
PACKAGE=json.loads((ROOT/'plugin/package.json').read_text(encoding='utf8'))
NAME=PACKAGE['name']+'-'+PACKAGE['version']+'.tgz'
VERSION='Tuiyixia_v'+PACKAGE['version']

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def check(folder):
    if (folder/'LICENSE').read_bytes() != (ROOT/'LICENSE').read_bytes():
        raise ValueError('Plugin LICENSE must match the repository LICENSE')
    found={p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file()}
    assert found==FILES,(found ^ FILES)
    for name in FILES:
        path=folder/name
        assert path.resolve().is_relative_to(folder.resolve()) and not path.is_symlink()
        assert path.stat().st_size>0 and sha(path)==sha(ROOT/'plugin'/name),name

def stage():
    TEMP.mkdir(exist_ok=True)
    subprocess.run(['node','scripts/build.mjs'],cwd=ROOT,check=True)
    check(ROOT/'plugin')
    for name in sorted(FILES):
        if name.endswith('.js'):
            subprocess.run(['node','--check',str(ROOT/'plugin'/name)],check=True)
    stage=TEMP/('release-'+secrets.token_hex(6))
    stage.mkdir()
    archive=stage/NAME
    verify=stage/'unpacked'
    with archive.open('xb') as dst:
        with gzip.GzipFile(fileobj=dst,mode='wb',filename='',mtime=0) as gzipfile:
            with tarfile.open(fileobj=gzipfile,mode='w',format=tarfile.USTAR_FORMAT) as tar:
                for name in sorted(FILES):
                    data=(ROOT/'plugin'/name).read_bytes()
                    info=tarfile.TarInfo('package/'+name)
                    info.mode=0o644
                    info.size=len(data)
                    tar.addfile(info,io.BytesIO(data))
    with tarfile.open(archive,'r:gz') as tar:
        assert len(tar.getmembers())==len(FILES)
        for entry in tar:
            assert entry.isfile() and entry.name.startswith('package/')
            path=entry.name.removeprefix('package/')
            assert path in FILES
            dest=verify/path
            dest.parent.mkdir(exist_ok=True,parents=True)
            with dest.open('xb') as output:
                output.write(tar.extractfile(entry).read())
    check(verify)
    digest=sha(archive)
    (TEMP/'stage.json').write_text(json.dumps(dict(dir=stage.name,archive=NAME,sha256=digest),indent=2),encoding='utf8')
    print('Staged and verified',stage.name,NAME,digest)
if __name__=='__main__':
    stage()
