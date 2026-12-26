"""Collect the outlines of the sign lettering into src/letters.js.

A development helper. The game itself needs neither this script nor the fonts.
Needs fontTools and skia-pathops, and the three fonts from Google Fonts:
  python3 tools/letters.py Montserrat[wght].ttf Lobster-Regular.ttf RobotoSlab[wght].ttf
Units: 200 per cap height. A glyph is [advance, "x y x y …,x y …"], y upwards.
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.pens.recordingPen import DecomposingRecordingPen

CAPS = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ'
SETS = [
    ('grot', 800, CAPS + 'абвгґдеєжзиіїйклмнопрстуфхцчшщьюя' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' + '0123456789.,-«»!№+/:’·'),
    ('hand', None, 'ФДКЕрансуаДлівіяоєйвкцетпчиьбзяш.!’СХГмхНудП'),
    ('slab', 900, 'МІДАВПЕРЕД'),
]


def flat(p0, points, steps):
    out = []
    n = len(points)
    for i in range(1, steps + 1):
        t = i / steps
        if n == 2:
            a, b = points
            out.append(tuple((1-t)**2*p0[k] + 2*t*(1-t)*a[k] + t*t*b[k] for k in (0, 1)))
        else:
            a, b, c = points
            out.append(tuple((1-t)**3*p0[k] + 3*t*(1-t)**2*a[k] + 3*t*t*(1-t)*b[k] + t**3*c[k] for k in (0, 1)))
    return out


def outline(glyphs, name, scale):
    pen = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(pen)
    rings, ring = [], []
    for op, args in pen.value:
        if op == 'moveTo':
            ring = [args[0]]
        elif op == 'lineTo':
            ring.append(args[0])
        elif op == 'qCurveTo':
            pts = list(args)
            if pts[-1] is None:
                # A closed curve with no point on it, such as a round dot.
                pts[-1] = tuple((pts[0][k] + pts[-2][k]) / 2 for k in (0, 1))
                ring = [pts[-1]]
            while len(pts) > 2:
                mid = tuple((pts[0][k] + pts[1][k]) / 2 for k in (0, 1))
                ring += curve(ring[-1], [pts[0], mid], scale)
                pts.pop(0)
            ring += curve(ring[-1], pts, scale)
        elif op == 'curveTo':
            ring += curve(ring[-1], list(args), scale)
        elif op in ('closePath', 'endPath'):
            rings.append(ring)
    clean = []
    for ring in rings:
        pts = []
        for p in ring:
            q = (round(p[0]*scale), round(p[1]*scale))
            if not pts or q != pts[-1]:
                pts.append(q)
        if pts and pts[0] == pts[-1]:
            pts.pop()
        # Drop points on a straight run.
        keep = [p for i, p in enumerate(pts) if abs(
            (p[0]-pts[i-1][0])*(pts[(i+1) % len(pts)][1]-p[1]) - (p[1]-pts[i-1][1])*(pts[(i+1) % len(pts)][0]-p[0])) > 14]
        if len(keep) > 2:
            clean.append(keep)
    return clean


def curve(p0, pts, scale):
    # The number of chords follows the length of the curve.
    size = sum(abs(pts[-1][k]-p0[k]) for k in (0, 1))*scale
    return flat(p0, pts, 1 if size < 7 else 2 if size < 34 else 3 if size < 95 else 4)


def main():
    out = ['// Outlines of the sign lettering, collected by tools/letters.py.',
           '// Montserrat and Lobster: SIL Open Font License. Roboto Slab: Apache License 2.0.',
           '// See the licences in assets.', 'const typefaces={']
    for path, (key, weight, chars) in zip(sys.argv[1:], SETS):
        font = TTFont(path)
        if weight:
            font = instantiateVariableFont(font, {'wght': weight})
        cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
        names = [cmap[ord(c)] for c in chars if ord(c) in cmap]
        # Cyrillic letters often borrow a Latin glyph. Clean the borrowed one too.
        table = font['glyf']
        for name in list(names):
            if table[name].isComposite():
                names += [c.glyphName for c in table[name].components]
        removeOverlaps(font, sorted(set(names)))
        glyphs = font.getGlyphSet()
        cap = max(p[1] for ring in outline(glyphs, cmap[ord('Н' if key != 'slab' else 'Д')], 1) for p in ring)
        scale, rows = 200/cap, []
        for c in sorted(set(chars)):
            if ord(c) not in cmap:
                print('missing', key, c)
                continue
            rings = outline(glyphs, cmap[ord(c)], scale)
            rows.append(repr(c) + ':[' + str(round(glyphs[cmap[ord(c)]].width*scale)) + ",'" +
                        ','.join(' '.join(f'{x} {y}' for x, y in r) for r in rings) + "']")
        out.append(f' {key}:{{' + ','.join(rows) + '},')
    out.append('};')
    target = Path(__file__).parent.parent/'src/letters.js'
    target.write_text('\n'.join(out) + '\n', encoding='utf-8')
    print(target.name, target.stat().st_size)


main()
