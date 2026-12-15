#!/usr/bin/env python3
"""Works out where the painted samurai's visible face is in every animation frame, for the
Godot version's facial hair and makeup. Reads the group maps that pack_art.py writes into
godot-src/art/painted and writes godot-src/art/face.json (coordinates only, no art).

    python3 tools/pack_art.py godot
    python3 tools/face_points.py
"""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'godot-src', 'art', 'painted')


def frame_face(gp, f, m, W):
    cx, cy = m['cx'], m['cy']
    skin = {}
    for y in range(max(0, int(cy) - 6), min(300, int(cy) + 42)):
        for x in range(max(0, int(cx) - 32), min(W, int(cx) + 32)):
            g = round(gp[f * W + x, y] / 20)
            if g == 10 or g == 4:
                skin[(x, y)] = g
    # split into connected pieces, so a hand near the face is left out
    seen = set()
    parts = []
    for p in skin:
        if p in seen:
            continue
        comp = []
        st = [p]
        seen.add(p)
        while st:
            q = st.pop()
            comp.append(q)
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (q[0] + dx, q[1] + dy)
                if n in skin and n not in seen:
                    seen.add(n)
                    st.append(n)
        parts.append(comp)
    best = None
    score = -1e9
    for comp in parts:
        if len(comp) < 12:
            continue
        cheek = sum(1 for q in comp if skin[q] == 10)
        mx = sum(q[0] for q in comp) / len(comp)
        my = sum(q[1] for q in comp) / len(comp)
        sc = cheek * 10 - ((mx - cx) ** 2 + (my - cy - 20) ** 2) ** 0.5
        if sc > score:
            score = sc
            best = comp
    if best is None:
        return None
    # the cheek and the jaw are split by a drawn line, so join pieces lying next to the best one
    near = set(best)
    pts = list(best)
    for comp in parts:
        if comp is best:
            continue
        if any((q[0] + dx, q[1] + dy) in near for q in comp for dx in (-3, -2, -1, 0, 1, 2, 3) for dy in (-2, -1, 0, 1, 2)):
            pts.extend(comp)
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    if max(xs) - min(xs) > 30:
        return None
    mx = sum(xs) / len(xs)
    front = [p for p in pts if skin[p] == 10]
    # the cheek (group 10) sits on the side the samurai faces; default: facing left
    d = -1
    if front:
        fmx = sum(p[0] for p in front) / len(front)
        d = -1 if fmx <= mx else 1
    rows = {}
    for x, y in pts:
        rows.setdefault(y, []).append(x)
    runs = []
    for y in sorted(rows):
        r = sorted(rows[y])
        s = p = r[0]
        for x in r[1:] + [None]:
            if x is not None and x == p + 1:
                p = x
                continue
            runs.append([s, y, p - s + 1])
            if x is not None:
                s = p = x
    # the chin is the lowest point of the cheek's own piece (the other pieces are jaw and neck)
    by = max(q[1] for q in best)
    bot = sorted(q[0] for q in best if q[1] == by)
    chin = [bot[len(bot) // 2], by]
    # the chin sits toward the side the samurai faces; 0 when the face is seen front on
    mid = (min(xs) + max(xs)) / 2
    d = -1 if chin[0] < mid - 2 else (1 if chin[0] > mid + 2 else 0)
    return {'b': [min(xs), min(ys), max(xs), max(ys)], 'd': d, 'c': chin, 'r': runs}


def main():
    info = json.load(open(os.path.join(ART, 'paint.json')))
    W = int(info['fw'])
    out = {}
    for a, A in info['anims'].items():
        g = Image.open(os.path.join(ART, a + '_g.webp')).convert('L')
        gp = g.load()
        out[a] = [frame_face(gp, f, A['m'][f], W) for f in range(A['n'])]
    p = os.path.join(ROOT, 'godot-src', 'art', 'face.json')
    json.dump(out, open(p, 'w'), separators=(',', ':'))
    for a in out:
        print(a, [None if f is None else (f['b'], f['d'], len(f['r'])) for f in out[a]])


if __name__ == '__main__':
    main()
