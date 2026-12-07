"""face-compose.py - paste only the face of an AI-redrawn head onto the base surface.

Optional tool for references/workflows/add-expression.md (the simple way there uses only
scripts/image.ps1). Use it when the simple ellipse paste leaves lines of the base surface
(a second pair of eyebrows through the bangs, the top line of the old eyes above closed eyes).

What it does:
  1. Puts the generated image back on the head rectangle it was cut from (--head), then
     registers it to the base surface (OpenCV ECC, affine, fitted at 4x on the hair, cap and
     collar around the face; the face itself is what changed, so it is left out).
  2. Masks only where the registered image differs from the base, inside the face ellipse
     (--face). The mask holds both the lines of the new face and the lines of the base that
     the new face does not have, so no eyebrow or eye of the base shows through.
  3. Keeps the core of the mask fully opaque and feathers only outside it, where the two
     images already agree. Outside the changed area the result is the base, pixel for pixel,
     and the alpha is always the base's.

With --part it writes, instead of the whole surface, only the face part: the new face with the
blend weight as its alpha, transparent elsewhere. Its top left is the top left of the base, and
the fully transparent columns on the right and rows at the bottom are cut off, so surfaces.txt
lays it over the base at 0,0 (element0,overlay,<base>,0,0 / element1,overlay,<part>,0,0).
The part only covers opaque pixels of the base, so SSP shows the same picture (within 1 level).

--erase takes alpha away from the face (a grayscale image whose top left is the top left of the
base: 255 erases, 0 keeps). Keep a hand correction of the result as such a mask, so that it
survives when the face is composed again; a correction painted on the output is lost then.

Usage (paths relative to the current folder; run it in the ghost root):
  python <scripts>/face-compose.py <generated.png> --head 40,20,176,176 --face 131,102,58,50 --out shell/master/surface26.png
  ... --part --out shell/master/face26.png   write the face part for element (see above)
  ... --extra 138,56,26,28        also allow an ellipse x,y,w,h (a sweat drop or an anger mark outside the face)
  ... --erase <mask.png>          take the face away where the mask is white
  ... --base shell/master/surface0.png   (default)

It prints one line of JSON: shift (pixels the registration moved the image; 0.2 or less is
normal), changed (x,y,x2,y2 that differ from the base) and ghost_px (pixels where a line of
the base still shows although the new face has none there; 0 to a few is fine).

Exit codes: 0 = written, 2 = written but look at it (shift over 1 pixel or ghost_px over 10;
the generated head is probably out of place: redraw it rather than tune this), 1 = error,
3 = Python packages missing (numpy, opencv-python, Pillow).
"""
import argparse
import json
import os
import sys

try:
    import cv2
    import numpy as np
    from PIL import Image
except ImportError as e:
    sys.stderr.write('face-compose.py needs numpy, opencv-python and Pillow (%s).\n'
                     'Install them with: python -m pip install numpy opencv-python pillow\n' % e)
    sys.exit(3)

Z = 4  # registration is done at 4x


def to_rgb(rgba):
    a = rgba[..., 3:4] / 255.0
    return rgba[..., :3] * a + 255 * (1 - a)


def ellipse(xx, yy, cx, cy, rx, ry):
    return (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) < 1


def numbers(text, count, name):
    try:
        v = [float(x) for x in text.split(',')]
    except ValueError:
        v = []
    if len(v) != count:
        raise SystemExit('--%s needs %d numbers separated by commas: %s' % (name, count, text))
    return v


def compose(src_path, base_path, head, face, extra, erase=None, thr=22.0, speck=4, feather=1.5):
    base8 = np.asarray(Image.open(base_path).convert('RGBA'))
    H, W = base8.shape[:2]
    alpha = base8[..., 3].astype(np.float32)
    base = to_rgb(base8.astype(np.float32))
    s = to_rgb(np.asarray(Image.open(src_path).convert('RGBA')).astype(np.float32))
    hx, hy, hw, hh = head
    cx, cy, rx, ry = face

    # put the generated head back where it was cut from: surface = k * source + t
    A = np.array([[hw / s.shape[1] * Z, 0, hx * Z], [0, hh / s.shape[0] * Z, hy * Z]], np.float32)

    # register on the hair, cap and collar around the face
    base4 = cv2.resize(base, (W * Z, H * Z), interpolation=cv2.INTER_CUBIC)
    yy, xx = np.mgrid[0:H * Z, 0:W * Z] / Z
    m = 5
    box4 = (xx > hx + m) & (xx < hx + hw - m) & (yy > hy + m) & (yy < hy + hh - m)
    opaque4 = cv2.resize(alpha, (W * Z, H * Z), interpolation=cv2.INTER_NEAREST) > 250
    reg_mask = (box4 & ~ellipse(xx, yy, cx, cy + 0.08 * ry, rx * 0.9, ry * 0.92) & opaque4).astype(np.uint8)
    if reg_mask.sum() < 1000:
        raise SystemExit('too little of the head is left around the face to register on; check --head and --face')
    g4 = cv2.warpAffine(s, A, (W * Z, H * Z), flags=cv2.INTER_LINEAR, borderValue=(255, 255, 255))

    def gray(x):
        return cv2.GaussianBlur(cv2.cvtColor(x, cv2.COLOR_RGB2GRAY), (0, 0), 2)

    warp = np.eye(2, 3, dtype=np.float32)
    try:
        cc, warp = cv2.findTransformECC(gray(base4), gray(g4), warp, cv2.MOTION_AFFINE,
                                        (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), reg_mask, 5)
    except cv2.error:
        cc = -1.0
        warp = np.eye(2, 3, dtype=np.float32)
    inv = (np.linalg.inv(np.vstack([A, [0, 0, 1]])) @ np.vstack([warp, [0, 0, 1]]))[:2].astype(np.float32)
    al4 = cv2.warpAffine(s, inv, (W * Z, H * Z), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                         borderValue=(255, 255, 255))
    gen = cv2.resize(al4, (W, H), interpolation=cv2.INTER_AREA)

    # where the mask may be: the face ellipse (and --extra), inside the opaque body
    y1, x1 = np.mgrid[0:H, 0:W]
    allowed = ellipse(x1, y1, cx, cy, rx, ry)
    for ex, ey, ew, eh in extra:
        allowed |= ellipse(x1, y1, ex + ew / 2, ey + eh / 2, ew / 2, eh / 2)
    allowed &= cv2.erode((alpha >= 255).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0

    # mask: where the new face differs from the base. No opening: it would drop 1px lines.
    d = np.abs(cv2.GaussianBlur(gen, (0, 0), 0.8) - cv2.GaussianBlur(base, (0, 0), 0.8)).max(axis=2)
    lw = np.array([0.299, 0.587, 0.114], np.float32)
    dl = np.abs(gen @ lw - base @ lw)
    mk = (((d > thr) | (dl > thr + 8)) & allowed).astype(np.uint8)
    mk = cv2.morphologyEx(mk, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(mk, 8)
    keep = np.zeros_like(mk)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= speck:
            keep[lab == i] = 1
    mk = keep
    ff = (1 - mk).copy()
    cv2.floodFill(ff, np.zeros((H + 2, W + 2), np.uint8), (0, 0), 2)
    mk = np.where(ff == 1, 1, mk).astype(np.uint8)  # fill holes
    mk = cv2.dilate(mk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) & allowed.astype(np.uint8)

    # blend: opaque core, feather only outward. A Laplacian (multi-band) blend is not used:
    # its low bands leak the old eyes in as grey stains.
    soft = cv2.GaussianBlur(cv2.dilate(mk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))).astype(np.float32),
                            (0, 0), feather)
    a = np.maximum(mk.astype(np.float32), soft)
    edge = cv2.GaussianBlur(cv2.erode(allowed.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32),
                            (0, 0), 1.0) * allowed
    a = np.minimum(a, edge)
    erased = np.zeros((H, W), np.float32)
    if erase is not None:
        em = np.asarray(Image.open(erase).convert('L'), np.float32) / 255
        eh, ew = min(H, em.shape[0]), min(W, em.shape[1])
        erased[:eh, :ew] = em[:eh, :ew]
        a = a * (1 - erased)

    # the face part: the blend weight as alpha. Laid over the base, it gives the result below.
    a8 = np.where(a > 0.002, np.clip(a * 255 + 0.5, 0, 255), 0).astype(np.uint8)
    rgb = np.where((a8 > 0)[..., None], np.clip(gen + 0.5, 0, 255), 0).astype(np.uint8)
    part = np.dstack([rgb, a8])
    res = np.asarray(Image.alpha_composite(Image.fromarray(base8, 'RGBA'), Image.fromarray(part, 'RGBA')))
    ys, xs = np.nonzero(a8)
    if len(xs):
        part = part[:ys.max() + 1, :xs.max() + 1]  # keep the top left at 0,0; cut the right and the bottom

    changed = np.abs(res.astype(int) - base8.astype(int)).max(axis=2) > 0
    ys, xs = np.nonzero(changed)

    def lum(x):
        return x[..., :3].astype(np.float32) @ lw

    # lines of the base left on purpose (--erase) are not counted
    ghost = allowed & (erased == 0) & (lum(base) < lum(gen) - 35) & (lum(res) < lum(gen) - 20)
    info = {
        'ecc': round(float(cc), 4),
        'shift': [round(float(warp[0, 2]) / Z, 2), round(float(warp[1, 2]) / Z, 2)],
        'changed': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
        'ghost_px': int(ghost.sum()),
    }
    return res, part, info


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('generated', help='the AI redraw of the head (any size; the same aspect as --head)')
    ap.add_argument('--head', required=True, help='x,y,w,h on the base surface that the head image was cut from')
    ap.add_argument('--face', required=True, help='cx,cy,rx,ry: center and radii of the ellipse the face may change in')
    ap.add_argument('--extra', action='append', default=[], help='x,y,w,h: an ellipse also allowed to change')
    ap.add_argument('--base', default=os.path.join('shell', 'master', 'surface0.png'))
    ap.add_argument('--erase', help='grayscale image (top left = top left of the base): 255 takes the face away there')
    ap.add_argument('--part', action='store_true',
                    help='write only the face part for element (laid over the base at 0,0), not the whole surface')
    ap.add_argument('--out', required=True)
    ap.add_argument('--force', action='store_true', help='overwrite --out')
    a = ap.parse_args()

    for p in (a.generated, a.base):
        if not os.path.isfile(p):
            raise SystemExit('not found: %s' % p)
    if os.path.exists(a.out) and not a.force:
        raise SystemExit('%s already exists. Add --force to overwrite it.' % a.out)
    head = numbers(a.head, 4, 'head')
    face = numbers(a.face, 4, 'face')
    extra = [numbers(e, 4, 'extra') for e in a.extra]

    if a.erase and not os.path.isfile(a.erase):
        raise SystemExit('not found: %s' % a.erase)

    res, part, info = compose(a.generated, a.base, head, face, extra, erase=a.erase)
    Image.fromarray(part if a.part else res, 'RGBA').save(a.out)
    info = dict({'out': a.out}, **info)
    if a.part:
        info['part'] = [int(part.shape[1]), int(part.shape[0])]
    print(json.dumps(info))
    if info['ecc'] < 0 or max(abs(info['shift'][0]), abs(info['shift'][1])) > 1 or info['ghost_px'] > 10:
        sys.exit(2)


if __name__ == '__main__':
    try:
        main()
    except SystemExit as e:
        if isinstance(e.code, str):
            sys.stderr.write(e.code + '\n')
            sys.exit(1)
        raise
