"""Dessine les paires torsadées de la rubrique Compétences. Usage : python3 tools/make-cable.py

Écrit assets/cable/pair-*.svg. Le câble de l'accueil est dessiné en direct par motion.js.
"""
from math import cos, pi
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COL = {'orange': '#f26a1b', 'green': '#12925a', 'blue': '#2f6df6', 'brown': '#8a4b2a'}


def path(f, a, b, step=8):
    xs = list(range(int(a), int(b), step)) + [int(b)]
    return 'M' + ' '.join(f'{x} {f(x):.1f}' for x in xs)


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
