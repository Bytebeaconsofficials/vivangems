"""Make a transparent cut-out of a stone photographed on a light grey studio backdrop.
Usage: python -I scripts/cutout.py in.webp out.webp
Background = low-saturation, light pixels connected to the image border (so white highlights inside the stone stay)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
mx, mn = im.max(2), im.min(2)
sat = (mx - mn) / np.maximum(mx, 1e-6)
bgish = (sat < 0.2) & (mx > 0.4)
lab, _ = ndimage.label(bgish)
border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
bg = np.isin(lab, border[border > 0])
stone = ndimage.binary_fill_holes(~bg)
stone = ndimage.binary_erosion(stone, iterations=3)          # drop the light fringe
alpha = ndimage.gaussian_filter(stone.astype(np.float32), 1.2)  # soft edge
out = np.dstack([im, alpha]) * 255
ys, xs = np.nonzero(stone)
pad = 12
box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, im.shape[1]), min(ys.max() + pad, im.shape[0]))
Image.fromarray(out.astype(np.uint8), 'RGBA').crop(box).save(dst, 'WEBP', quality=90)
print(dst, box)
