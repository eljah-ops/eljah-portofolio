"""Dessine le câble du site (T568B). Usage : python3 tools/make-cable.py

Écrit assets/cable/pair-*.svg et remplace le bloc CABLE de index.html.
"""
from math import cos, pi, sin
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
COL = {'orange': '#f26a1b', 'green': '#12925a', 'blue': '#2f6df6', 'brown': '#8a4b2a'}
PINS = [('orange', 1), ('orange', 0), ('green', 1), ('blue', 0), ('blue', 1), ('green', 0), ('brown', 1), ('brown', 0)]
PAIR_Y = {'orange': 62, 'green': 122, 'blue': 182, 'brown': 242}
JACKET = {'orange': 136, 'green': 146, 'blue': 156, 'brown': 166}
PERIOD = 92


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def y_at(i, x):
    pair, white = PINS[i]
    pin = 87 + i * 18
    y = pin + (PAIR_Y[pair] - pin) * ease((x - 330) / 230)
    y += (JACKET[pair] - PAIR_Y[pair]) * ease((x - 760) / 330)
    amp = 9 * ease((x - 440) / 130)
    return y + amp * sin(2 * pi * x / PERIOD + (pi if white else 0))


def path(f, a, b, step=8):
    xs = list(range(int(a), int(b), step)) + [int(b)]
    return 'M' + ' '.join(f'{x} {f(x):.1f}' for x in xs)


def strand(d, pair, white, w=8):
    out = f'<path d="{d}" class="edge" stroke-width="{w + 3}"/>'
    out += f'<path d="{d}" stroke="{"#fff" if white else COL[pair]}" stroke-width="{w}"/>'
    if white:
        out += f'<path d="{d}" stroke="{COL[pair]}" stroke-width="{w}" stroke-dasharray="9 15" stroke-linecap="butt"/>'
    return out


def cable():
    s = ''
    for i, (pair, white) in enumerate(PINS):
        s += strand(path(lambda x: y_at(i, x), 210, 1100), pair, white)
    # Le brin plein repasse devant une demi-période sur deux : c'est la torsade.
    for i, (pair, white) in enumerate(PINS):
        if white:
            continue
        x = 506
        while x + PERIOD / 2 < 1100:
            s += strand(path(lambda v: y_at(i, v), x + 5, x + PERIOD / 2 - 5, 4), pair, white)
            x += PERIOD
    jacket = '<path d="M1086 151C1200 151 1250 190 1340 190S1480 120 1620 120" class="jacket" stroke-width="66"/>'
    jacket += '<path d="M1086 134C1200 134 1250 173 1340 173S1480 103 1620 103" class="shine" stroke-width="7"/>'
    gold = ''.join(f'<rect x="62" y="{83 + i * 18}" width="58" height="8" rx="1" fill="#e2a100"/>' for i in range(8))
    plug = ('<path d="M56 62h214q10 0 10 10v156q0 10-10 10H56q-6 0-6-6V68q0-6 6-6Z" class="plug"/>'
            f'{gold}<path d="M210 62v176M138 62v176" class="plug-line"/>'
            '<path d="M120 62 270 40v22Z" class="plug"/>')
    return ('<svg viewBox="0 0 1440 300" preserveAspectRatio="xMinYMid slice" fill="none" '
            f'stroke-linecap="round" stroke-linejoin="round">{s}{jacket}{plug}</svg>')


def tile(pair):
    p = 56
    f = lambda x: 10 - 5 * cos(2 * pi * x / p)
    g = lambda x: 10 + 5 * cos(2 * pi * x / p)
    white = f'<path d="{path(g, -4, p + 4, 2)}" stroke="#fff" stroke-width="5"/><path d="{path(g, -4, p + 4, 2)}" stroke="{COL[pair]}" stroke-width="5" stroke-dasharray="6 8"/>'
    edge = lambda d: f'<path d="{d}" stroke="#06282e" stroke-width="7"/>'
    over = path(f, 14, 42, 2)
    solid = lambda d: f'<path d="{d}" stroke="{COL[pair]}" stroke-width="5"/>'
    full = path(f, -4, p + 4, 2)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{p}" height="20" viewBox="0 0 {p} 20" fill="none">'
            f'{edge(full)}{solid(full)}{edge(path(g, -4, p + 4, 2))}{white}{edge(over)}{solid(over)}</svg>\n')


for name in COL:
    (ROOT / f'assets/cable/pair-{name}.svg').write_text(tile(name))
page = ROOT / 'index.html'
html = page.read_text()
html, n = re.subn(r'<!-- CABLE -->.*?<!-- /CABLE -->', lambda m: f'<!-- CABLE -->{cable()}<!-- /CABLE -->', html, flags=re.S)
if n != 1:
    raise SystemExit('Bloc CABLE introuvable dans index.html')
page.write_text(html)
