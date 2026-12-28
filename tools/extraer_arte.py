"""Saca el arte vectorial del catálogo a src/art/art.js. No redibuja: copia las formas del PDF.
Uso: python tools/extraer_arte.py "ruta/Catalogo Chapuzon.pdf" """
import sys, json, pymupdf

doc = pymupdf.open(sys.argv[1])

def n(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def hx(c): return '#%02x%02x%02x' % tuple(round(v*255) for v in c)

def path_d(items, close):
    d, last = [], None
    def move(p):
        nonlocal last
        if last is None or abs(p.x-last.x) > .02 or abs(p.y-last.y) > .02:
            d.append(f'M{n(p.x)} {n(p.y)}')
    for it in items:
        k = it[0]
        if k == 'l':
            move(it[1]); d.append(f'L{n(it[2].x)} {n(it[2].y)}'); last = it[2]
        elif k == 'c':
            move(it[1]); d.append('C' + ' '.join(f'{n(p.x)} {n(p.y)}' for p in it[2:5])); last = it[4]
        elif k == 're':
            r = it[1]; d.append(f'M{n(r.x0)} {n(r.y0)}H{n(r.x1)}V{n(r.y1)}H{n(r.x0)}Z'); last = None
        elif k == 'qu':
            q = it[1]; d.append(f'M{n(q.ul.x)} {n(q.ul.y)}L{n(q.ur.x)} {n(q.ur.y)}L{n(q.lr.x)} {n(q.lr.y)}L{n(q.ll.x)} {n(q.ll.y)}Z'); last = None
    if close: d.append('Z')
    return ''.join(d)

def shape(x):
    a = []
    if x.get('fill') is not None and 'f' in x['type']:
        a.append(f'fill="{hx(x["fill"])}"')
        if x.get('fill_opacity', 1) not in (1, None): a.append(f'fill-opacity="{n(x["fill_opacity"])}"')
        if x.get('even_odd'): a.append('fill-rule="evenodd"')
    else:
        a.append('fill="none"')
    if x.get('color') is not None and 's' in x['type']:
        cap = (x.get('lineCap') or (0,))[0]
        a.append(f'stroke="{hx(x["color"])}" stroke-width="{n(x["width"])}" stroke-linejoin="round" stroke-linecap="{["butt","round","square"][int(cap)]}"')
        if x.get('stroke_opacity', 1) not in (1, None): a.append(f'stroke-opacity="{n(x["stroke_opacity"])}"')
    return f'<path d="{path_d(x["items"], x.get("closePath"))}" {" ".join(a)}/>'

def pages(p):
    """Formas pintadas en orden, cada una con los recortes que la contienen."""
    out, stack = [], []
    for x in doc[p-1].get_drawings(extended=True):
        lv = x.get('level', 0)
        stack = [c for c in stack if c[0] < lv]
        if x['type'] == 'clip':
            s = x['scissor']
            if not (s.width > 600 and s.height > 780): stack.append((lv, x))
        elif x['type'] != 'group':
            out.append((x, [c[1] for c in stack]))
    return out

uid = 0
def render(items, parts=None, pad=2):
    """items: [(idx, forma, recortes)]; parts: {nombre: [idx]}"""
    global uid
    parts = parts or {}
    of = {i: name for name, ids in parts.items() for i in ids}
    body, cur, box = [], None, None
    for i, x, clips in items:
        name = of.get(i)
        if name != cur:
            if cur: body.append('</g>')
            if name: body.append(f'<g class="p-{name}">')
            cur = name
        s = shape(x)
        r = pymupdf.Rect(x['rect'])
        if x.get('color') is not None and 's' in x['type']:
            w = x['width']/2; r += (-w, -w, w, w)
        for c in reversed(clips):
            uid += 1
            s = f'<clipPath id="k{uid}"><path d="{path_d(c["items"], True)}"/></clipPath><g clip-path="url(#k{uid})">{s}</g>'
            r &= c['scissor']
        body.append(s)
        if not r.is_empty:
            box = pymupdf.Rect(r) if box is None else box | r
    if cur: body.append('</g>')
    vb = [box.x0-pad, box.y0-pad, box.width+2*pad, box.height+2*pad]
    return {'vb': [round(v, 2) for v in vb], 'svg': ''.join(body)}

def rng(a, b): return list(range(a, b+1))
def take(page, ids, parts=None):
    d = pages(page)
    return render([(i, d[i][0], d[i][1]) for i in ids], parts)

A = {}
A['logo'] = take(1, rng(12,28), {'letras': rng(12,15)+[22,25,26,28], 'cara': rng(16,21), 'orejaL':[23], 'orejaR':[24], 'gota':[27]})
A['pelon'] = take(1, rng(31,55), {'cola':[31,33], 'orejaL':[35,36], 'orejaR':[37,38], 'ojos':rng(47,50), 'nariz':[51,52]})
A['espuma'] = take(1, rng(56,97), {'cola':rng(56,59), 'orejaL':rng(70,73), 'orejaR':rng(74,77), 'ojos':[89,90]})
A['niloca'] = take(1, rng(98,121), {'cola':[98,99], 'ojos':rng(111,118)})
A['antena'] = take(1, rng(122,150), {'cola':[122], 'cono':rng(132,135)+[148,149,150], 'orejaL':[136], 'orejaR':[137], 'ojos':[140,141], 'lengua':[145,146]})
A['cachetes'] = take(1, rng(151,178), {'orejaL':[153,154], 'orejaR':[155,156], 'mejillaL':[158,166], 'mejillaR':[159,167], 'ojos':rng(162,165)})
A['espumaPiso'] = take(1, rng(179,209))
A['patito'] = take(1, rng(210,213))
# Remojo por piezas, para poder alargarle el lomo
A['remojo'] = take(2, rng(63,82), {'cola':[63], 'patasAtrasB':[64], 'patasFrenteB':[65], 'torso':[66], 'patasAtras':rng(67,69), 'patasFrente':rng(70,72), 'cabeza':rng(73,82), 'oreja':[80], 'ojos':[78]})
A['tina'] = take(3, rng(98,104)+rng(108,111))

# iconos
def icon(page, box):
    d = pages(page)
    ids = [i for i, (x, c) in enumerate(d) if pymupdf.Rect(box).contains(x['rect'])]
    return render([(i, d[i][0], d[i][1]) for i in ids]) if ids else None

def icon_rows(page):
    """iconos de la columna izquierda de las tarjetas-renglón"""
    d = pages(page)
    cards = [pymupdf.Rect(x['rect']) for x, c in d if x.get('fill') == (1,1,1) and x['rect'].width > 400 and x['rect'].height < 80]
    out = []
    for card in cards:
        g = icon(page, (card.x0+4, card.y0+2, card.x0+70, card.y1-2))
        out.append(g)
    return out

A['iconosExtra'] = icon_rows(4)
A['iconosVet'] = icon_rows(5)

# productos: todo lo pintado sobre el recuadro de color de cada tarjeta
prods = []
for p in range(6, 11):
    d = pages(p)
    i = 0
    while i < len(d):
        r = d[i][0]['rect']
        if 230 < r.width < 242 and 124 < r.height < 136:
            j, ids = i+1, []
            while j < len(d):
                q = d[j][0]['rect']
                if q.width > 245 and q.height > 180: break
                ids.append(j); j += 1
            bg = hx(d[i][0]['fill'])
            g = render([(k, d[k][0], d[k][1]) for k in ids]); g['bg'] = bg
            prods.append(g); i = j
        else:
            i += 1
cab = '// Generado por tools/extraer_arte.py desde el catálogo. No editar a mano.\nexport default '
open('src/art/productos.js', 'w', encoding='utf-8').write(cab + json.dumps(prods, ensure_ascii=False) + '\n')
print('productos', len(prods), 'iconos', len(A['iconosExtra']), len(A['iconosVet']))
open('src/art/art.js', 'w', encoding='utf-8').write('// Generado por tools/extraer_arte.py desde el catálogo. No editar a mano.\nexport default ' + json.dumps(A, ensure_ascii=False) + '\n')
