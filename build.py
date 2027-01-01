"""Build the local catalog, or a standalone Pages / offline copy."""
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys
import time
import tempfile
import zipfile
from urllib.parse import quote
import webbrowser
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent
GROUPS = ('Personal', 'ZBrush', 'Designer', 'Professional')
TYPES = {'.jpg', '.jpeg', '.png', '.webp', '.avif'}
ORDER = ['stone-c', 'rock-modular', 'rock-arch', 'zbrush-assets', 'tile',
         'tiles', 'object-texture', 'gangneung-dt', 'lexus-lm', 'agriculture-bot']


def natural(path):
    return [int(s) if s.isdigit() else s.casefold() for s in re.split(r'(\d+)', path.name)]


def visible(path):
    return not path.name.startswith('.') and not path.is_symlink() and path.resolve().is_relative_to(ROOT)


def scan():
    for group in GROUPS:
        base = ROOT / group
        if not base.is_dir() or not visible(base):
            continue
        folders = [d for d in base.iterdir() if visible(d) and d.is_dir()]
        folders.sort(key=natural, reverse=True)
        if group != 'Personal':
            folders.sort(key=lambda d: ORDER.index(d.name) if d.name in ORDER else -1)
        for folder in folders:
            files = [p for p in folder.iterdir() if visible(p) and p.is_file()
                     and p.suffix.lower() in TYPES]
            # Existing numbered WebP files beside JPG/PNG originals are preview copies.
            originals = {p.stem.casefold() for p in files if p.suffix.lower() != '.webp'}
            files = [p for p in files if p.suffix.lower() != '.webp' or p.stem.casefold() not in originals]
            covers = [p for p in files if re.search(r'(^|[-_ ])(thumbnail|cover)$', p.stem, re.I)]
            images = sorted(set(files) - set(covers), key=natural)
            if images:
                yield group, folder.name, images, min(covers, key=natural) if covers else images[0]


def build(out):
    out.mkdir(exist_ok=True)
    if out != ROOT:
        for name in ('index.html', 'portfolio.css', 'portfolio.js'):
            shutil.copyfile(ROOT / name, out / name)
    projects = []
    for group, name, images, cover in scan():
        match = re.match(r'^(\d{4})(0[1-9]|1[0-2])[_ -]+(.+)$', name)
        title = match[3] if match else name
        date = match[1] + '.' + match[2] if match else ''
        paths, thumbs = [], []
        for path in dict.fromkeys(images + [cover]):
            rel = path.relative_to(ROOT)
            if out != ROOT:
                (out / rel.parent).mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, out / rel)
            digest = hashlib.sha256(path.read_bytes()).hexdigest()[:24]
            size = 1600 if path == cover else 640
            preview = f'generated/{digest}-{size}.webp'
            target = out / preview
            if not target.exists():
                target.parent.mkdir(exist_ok=True)
                with Image.open(path) as src:
                    src.thumbnail((size, size))
                    ImageOps.exif_transpose(src).save(target.with_suffix('.tmp'), 'WEBP', quality=85)
                target.with_suffix('.tmp').replace(target)
            if path == cover:
                card = preview
            if path in images:
                paths.append(quote(rel.as_posix()))
                thumbs.append(preview)
        projects.append(dict(group=group, folder=name, title=title.replace('_', ' '),
                             date=date, images=paths, thumbs=thumbs, preview=card))
    data = json.dumps(projects, ensure_ascii=False, indent=2)
    revision = hashlib.sha256(data.encode()).hexdigest()[:16]
    temp = out / 'catalog.js.tmp'
    temp.write_text(f'window.portfolioCatalog = {data};\nwindow.catalogRevision = "{revision}";\n', encoding='utf-8')
    temp.replace(out / 'catalog.js')
    print(f'{len(projects)} projects, {sum(len(p["images"]) for p in projects)} images', flush=True)


def stamp():
    return [(p, p.stat().st_size, p.stat().st_mtime_ns)
            for _, _, images, cover in scan() for p in images + [cover]]


def watch():
    previous = None
    opened = False
    while True:
        try:
            current = stamp()
            if current != previous:
                time.sleep(.6)
                if current == stamp():
                    build(ROOT)
                    previous = current
                    if not opened:
                        webbrowser.open((ROOT / 'index.html').as_uri() + '?watch')
                        opened = True
                        print('Watching folders. Close this window to stop.', flush=True)
        except (OSError, ValueError) as error:
            print(error, flush=True)
        time.sleep(1.5)


if __name__ == '__main__':
    if '--watch' in sys.argv:
        watch()
    elif '--zip' in sys.argv:
        with tempfile.TemporaryDirectory(dir=ROOT, prefix='.export-') as tmp:
            folder = Path(tmp) / 'MK-Portfolio-Offline'
            build(folder)
            archive = Path(tmp) / 'MK-Portfolio-Offline.zip'
            with zipfile.ZipFile(archive, 'w') as z:
                for path in folder.rglob('*'):
                    if path.is_file():
                        z.write(path, path.relative_to(tmp))
            archive.replace(ROOT / archive.name)
            print(ROOT / archive.name)
    elif '--site' in sys.argv:
        site = ROOT / '_site'
        if site.exists():
            sys.exit('Use a fresh build directory. _site already exists.')
        build(site)
        shutil.copyfile(ROOT / '_headers', site / '_headers')
    else:
        build(ROOT)

