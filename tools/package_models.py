"""Package local source GLBs into Git-friendly compressed pieces.

Usage: python tools/package_models.py "C:/path/to/Current project/models"
"""
import gzip
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / 'model-parts'
PIECE_SIZE = 40 * 1024 * 1024
NAMES = ['female-reference-hra-v1-10.glb', 'female-supplement.glb', 'female-bones-right.glb']


def main():
    source = Path(sys.argv[1]).resolve()
    PARTS.mkdir(exist_ok=True)
    manifest = []
    for name in NAMES:
        path = source / name
        digest = hashlib.sha256()
        pieces = []
        with path.open('rb') as raw:
            for block in iter(lambda: raw.read(1024 * 1024), b''):
                digest.update(block)
        with path.open('rb') as raw, (PARTS / f'{name}.gz').open('wb') as archive_file:
            with gzip.GzipFile(filename='', mode='wb', fileobj=archive_file, compresslevel=6, mtime=0) as compressed:
                for block in iter(lambda: raw.read(1024 * 1024), b''):
                    compressed.write(block)
        archive = PARTS / f'{name}.gz'
        with archive.open('rb') as compressed:
            index = 0
            while block := compressed.read(PIECE_SIZE):
                piece = f'{name}.gz.part{index:02d}'
                (PARTS / piece).write_bytes(block)
                pieces.append(piece)
                index += 1
        archive.unlink()
        manifest.append({'name': name, 'sha256': digest.hexdigest(), 'pieces': pieces})
        print(f'Packed {name}: {len(pieces)} pieces', flush=True)
    (PARTS / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
