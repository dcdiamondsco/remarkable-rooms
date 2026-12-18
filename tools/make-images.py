r"""Make web-ready versions of a photo for the site.

Usage (Windows):   py tools/make-images.py path\to\photo.jpg [more photos...]
Usage (Mac/Linux): python3 tools/make-images.py path/to/photo.jpg

Needs Pillow once:  py -m pip install pillow

For each photo it writes three files into assets/img/work/:
  <name>.jpg      full size, 1600px wide at most (gallery lightbox, desktop hero)
  <name>-sm.jpg   small, 800px wide (grids, tiles, phones)
  <name>-m.jpg    tall phone crop, 9:16 from the centre (home hero on phones)
<name> is the photo's file name in lower case with spaces turned into dashes.
Add --share to also write assets/img/share.jpg (1200x630, the link-preview image).
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img" / "work"


def fit_width(im, w):
    return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def crop_ratio(im, ratio):
    """Centre crop to width/height = ratio."""
    if im.width / im.height > ratio:
        w = round(im.height * ratio)
        x = (im.width - w) // 2
        return im.crop((x, 0, x + w, im.height))
    h = round(im.width / ratio)
    y = (im.height - h) // 2
    return im.crop((0, y, im.width, y + h))


def save(im, path, q):
    im.save(path, "JPEG", quality=q, optimize=True, progressive=True)
    print(f"  {path.relative_to(ROOT)}  {im.width}x{im.height}  {path.stat().st_size // 1024} KB")


def make(src, out_dir, share=False, name=None):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    name = name or Path(src).stem.lower().replace(" ", "-")
    out_dir.mkdir(parents=True, exist_ok=True)
    print(src)
    save(fit_width(im, 1600), out_dir / f"{name}.jpg", 80)
    save(fit_width(im, 800), out_dir / f"{name}-sm.jpg", 78)
    m = crop_ratio(im, 9 / 16)
    if m.height > 1280:
        m = m.resize((720, 1280), Image.LANCZOS)
    save(m, out_dir / f"{name}-m.jpg", 74)
    if share:
        save(crop_ratio(im, 1200 / 630).resize((1200, 630), Image.LANCZOS), ROOT / "assets" / "img" / "share.jpg", 80)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    for i, a in enumerate(args):
        make(a, OUT, share=("--share" in sys.argv and i == 0))
