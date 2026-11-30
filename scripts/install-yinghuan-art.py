"""Install approved PNG originals and losslessly encode the shared title asset.

No drawing, cropping or pixel editing: originals are from built-in image_gen.
"""
from pathlib import Path
import hashlib
import json
import shutil
import sys
from PIL import Image, __version__ as pillow_version

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets/stellar'

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main(title, icon):
    manifest_path = ASSETS / 'manifest.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8-sig'))
    provenance_path = ASSETS / 'yinghuan-brand-provenance.json'
    previous = json.loads(provenance_path.read_text(encoding='utf-8')) if provenance_path.exists() else None
    prior = previous['previousManifestEntries'] if previous else [dict(e) for e in manifest['assets'] if e['name'] in ['title_logo.webp', 'app_icon.png']]
    result = []
    for original, source_name, runtime_name in [(title,'yinghuan_title_logo.png','title_logo.webp'),(icon,'yinghuan_app_icon.png','app_icon.png')]:
        source = ASSETS / 'sources' / source_name
        if Path(original).resolve() != source.resolve():
            shutil.copyfile(original, source)
        runtime = ASSETS / runtime_name
        with Image.open(source) as im:
            assert im.mode == 'RGBA' and im.getchannel('A').getextrema() == (0,255)
            if runtime_name.endswith('.webp'):
                im.save(runtime, 'WEBP', lossless=True, exact=True, method=6)
            else:
                shutil.copyfile(source, runtime)
            with Image.open(runtime) as out:
                assert im.convert('RGBA').tobytes() == out.convert('RGBA').tobytes()
            entry = next(e for e in manifest['assets'] if e['name'] == runtime_name)
            entry.clear()
            entry.update(name=runtime_name, source='sources/'+source_name, sourceSha256=digest(source),
                         sha256=digest(runtime),bytes=runtime.stat().st_size,width=im.width,height=im.height,
                         rgbRms=0, originalSource={'type':'built-in image_gen','date':'2026-11-30','provenance':'yinghuan-brand-provenance.json'},
                         encoding={'format':'WebP lossless' if runtime_name.endswith('.webp') else 'original PNG','pillow':pillow_version,'pixelExact':True})
            result.append(dict(entry))
    manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    provenance = {
        'date':'2026-11-30','brand':'瀛寰','scope':'Approved horizontal wordmark and matching square app icon; existing companion/scenes retained',
        'generator':'built-in image_gen','reference':'Prior title_logo.webp; accepted generated horizontal logo referenced for icon',
        'titlePrompt':'Update old 课灵 logo into 瀛寰/YINGHUAN. Preserve pixel-art cyber-space style, navy outlines, mint, ivory, gold/coral. Left globe with armillary orbital ring and ancient curved celestial raft with luminous sail replacing textbook, restrained cloud curves and circuit nodes. Right exact Chinese 瀛寰 with clear Song-inspired stepped strokes, YINGHUAN beneath. Transparent background, horizontal single lockup, no other text.',
        'iconPrompt':'Use approved 瀛寰 wordmark as visual reference. Adapt LEFT emblem only to square icon: navy star globe, mint rim, ivory/gold armillary arcs, ancient curved raft with luminous sail, cloud terminals and circuit nodes. Preserve palette and pixel-art forms. Entire emblem centered with transparent margins. No text, no book, no enclosing squircle.',
        'originalGeneratedFiles':[Path(title).name,Path(icon).name],
        'processing':'File copy and format encoding only; no crop, resize, retouch or alpha edits. RGBA pixel equality checked.',
        'previousManifestEntries':prior,'outputs':result
    }
    provenance_path.write_text(json.dumps(provenance,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit('usage: python install-yinghuan-art.py TITLE.png ICON.png')
    main(*sys.argv[1:])
