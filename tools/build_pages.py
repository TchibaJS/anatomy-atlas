"""Reassemble checked-in model pieces and build the single-file Pages site."""
import gzip
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / 'model-parts'
MODELS = ROOT / 'Current project' / 'models'
SITE = ROOT / 'site'


def build_models():
    manifest = json.loads((PARTS / 'manifest.json').read_text(encoding='utf-8'))
    MODELS.mkdir(parents=True, exist_ok=True)
    for model in manifest:
        destination = MODELS / model['name']
        digest = hashlib.sha256()
        with destination.open('wb') as output:
            decompressor = gzip.GzipFile(fileobj=ChunkReader(model['pieces']), mode='rb')
            with decompressor:
                while block := decompressor.read(1024 * 1024):
                    digest.update(block)
                    output.write(block)
        if digest.hexdigest() != model['sha256']:
            destination.unlink()
            raise ValueError(f'Model integrity check failed: {model["name"]}')
        print(f'Prepared {model["name"]}', flush=True)


class ChunkReader:
    """Read compressed file pieces as one stream without holding them all in RAM."""

    def __init__(self, pieces):
        self.pieces = iter(pieces)
        self.current = None

    def read(self, size=-1):
        if size < 0:
            return b''.join(iter(lambda: self.read(1024 * 1024), b''))
        output = bytearray()
        while len(output) < size:
            if self.current is None:
                try:
                    self.current = (PARTS / next(self.pieces)).open('rb')
                except StopIteration:
                    break
            block = self.current.read(size - len(output))
            if block:
                output.extend(block)
            else:
                self.current.close()
                self.current = None
        return bytes(output)


def main():
    build_models()
    subprocess.run([sys.executable, str(ROOT / 'Tools and documentation' / 'tools' / 'export_standalone.py'), '--working'], cwd=ROOT, check=True)
    SITE.mkdir(exist_ok=True)
    shutil.move(str(ROOT / 'Current project' / 'index.html'), str(SITE / 'index.html'))
    shutil.copy2(ROOT / 'model-credits.html', SITE / 'model-credits.html')
    print(f'Site ready: {SITE / "index.html"}', flush=True)


if __name__ == '__main__':
    main()
