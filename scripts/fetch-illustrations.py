"""Fetch the pinned OpenMoji artwork used by the offline flashcards."""
import concurrent.futures
import json
import pathlib
import urllib.request

root = pathlib.Path(__file__).resolve().parent.parent
cache = root / '.source-cache' / 'openmoji-16.json'
cache.parent.mkdir(exist_ok=True)
if not cache.exists():
    cache.write_bytes(urllib.request.urlopen('https://raw.githubusercontent.com/hfg-gmuend/openmoji/16.0.0/data/openmoji.json', timeout=30).read())
metadata = {entry['annotation']: entry for entry in json.loads(cache.read_text(encoding='utf-8'))}
destination = root / 'assets' / 'flashcards'
destination.mkdir(exist_ok=True)
concepts = []
for line in (root / 'data' / 'illustration-concepts.tsv').read_text(encoding='utf-8').splitlines():
    annotation, label, meanings, words = line.split('|')
    source = metadata[annotation]
    concepts.append({'id': source['hexcode'], 'label': label, 'meanings': meanings.split(','), 'words': words.split(','), 'author': source['openmoji_author']})

def fetch(item):
    file = destination / (item['id'] + '.svg')
    if not file.exists():
        data = urllib.request.urlopen(f"https://raw.githubusercontent.com/hfg-gmuend/openmoji/16.0.0/color/svg/{item['id']}.svg", timeout=30).read()
        text = data.decode('utf-8')
        if '<svg' not in text or any(marker in text.lower() for marker in ['<script', '<foreignobject', 'href=', 'onload=']):
            raise ValueError('Unexpected SVG content')
        file.write_bytes(data)

with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
    list(executor.map(fetch, concepts))
(root / 'data' / 'illustrations.json').write_text(json.dumps({'version': 1, 'source': 'OpenMoji 16.0.0', 'sourceUrl': 'https://openmoji.org/', 'license': 'CC BY-SA 4.0', 'licenseUrl': 'https://creativecommons.org/licenses/by-sa/4.0/', 'concepts': concepts}, ensure_ascii=False, indent=2), encoding='utf-8')
(destination / 'ATTRIBUTION.txt').write_text('OpenMoji 16.0.0 — OpenMoji contributors\nhttps://openmoji.org/\nhttps://github.com/hfg-gmuend/openmoji/tree/16.0.0\nLicense: CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/\nSelected color SVG files are unmodified. Per-image author credits and Vietnamese/Korean matching: data/illustrations.json.\n', encoding='utf-8')
print(f'{len(concepts)} offline illustration concepts ready.')
