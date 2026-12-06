#!/usr/bin/env python3
"""
Generate resized WebP copies of the shiny Pokémon artwork.

The source artwork in src/assets/images/pokemon/shiny-artwork is 512x512 PNG,
but the site shows it much smaller (about 32-280 CSS pixels). This writes
lossless WebP copies at the sizes in SIZES to
src/assets/images/pokemon/shiny-artwork-webp/<size>/<name>.webp, and the app
picks one per screen density with CSS image-set() (see Pokemon.artworkAt).

Keep SIZES in step with ARTWORK_SIZES in src/models/pokemon.model.ts.

Copies that already exist are skipped, so after adding new artwork just run
it again. If you replace an existing image, pass --force to redo them all (or
delete that image's copies first).

Needs Pillow (pip install Pillow).

Usage: python3 scripts/resize-artwork.py [--force]
"""

import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / 'src/assets/images/pokemon/shiny-artwork'
OUTPUT_DIR = ROOT / 'src/assets/images/pokemon/shiny-artwork-webp'

SIZES = (64, 128, 256, 384, 512)

# Lossless WebP, so the only change from the original is the resize. Lossy
# WebP was tried and smears colour along the artwork's sharp edges. For
# lossless, quality and method set compression effort, not image quality:
# this is the maximum, about 4% smaller than the default and much slower.
WEBP_OPTIONS = {
    'lossless': True,
    'quality': 100,
    'method': 6,
}


def resize_one(source: Path, force: bool) -> int:
    """Write every size of one image. Returns how many files were written."""
    written = 0
    image = None

    for size in SIZES:
        target = OUTPUT_DIR / str(size) / f'{source.stem}.webp'
        if target.exists() and not force:
            continue

        if image is None:
            image = Image.open(source).convert('RGBA')

        # Pillow resizes RGBA with premultiplied alpha, so no dark fringes.
        resized = (
            image
            if image.size == (size, size)
            else image.resize((size, size), Image.LANCZOS)
        )
        resized.save(target, 'WEBP', **WEBP_OPTIONS)
        written += 1

    return written


def main() -> None:
    force = '--force' in sys.argv[1:]
    sources = sorted(SOURCE_DIR.glob('*.png'))

    for size in SIZES:
        (OUTPUT_DIR / str(size)).mkdir(parents=True, exist_ok=True)

    with ProcessPoolExecutor() as pool:
        written = sum(pool.map(resize_one, sources, [force] * len(sources)))

    print(f'{len(sources)} source images, {written} WebP files written')


if __name__ == '__main__':
    main()
