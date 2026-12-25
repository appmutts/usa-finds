#!/usr/bin/env python3
"""Trata a 1a foto de cada produto para a vitrine. NAO altera o produto: so recorta o fundo branco
ou desfoca o fundo da loja. O site usa o resultado de img/t/ e a lista de fotos.js; sem tratamento,
a foto original aparece com o enquadramento automatico do app.js.

Uso: python3 .ferramentas/tratar-fotos.py [slug ...]   (sem slug: todos os que faltam)
Precisa de: pip install pillow numpy opencv-python-headless onnxruntime
Modelo (127 MB, fora do repo): variavel MODELO, ou ~/.cache/finds-modelo.onnx. Para montar:
  npm pack @imgly/background-removal-node@1.4.5 && tar xzf imgly-background-removal-node-1.4.5.tgz
  e junte, na ordem, os "chunks" de /models/medium do dist/resources.json.
tipos.json: tipo forcado (ou {t, caixa:[x0,y0,x1,y1], branco:'vidro'|'furo'|'sombra', faixa}), com '/capa' no fim para partir da capa.jpg. Tipos: u recorte de fundo liso | x sem tratamento | r recorte em pe no cartao | p recorte pendurado no topo (bolsa de alca) | m recorte na mao, canto direito | f foto inteira 4:5
"""
import sys, os, json, re
import numpy as np, cv2, onnxruntime as ort
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
S = ort.InferenceSession(os.environ.get('MODELO', os.path.expanduser('~/.cache/finds-modelo.onnx')))
N = S.get_inputs()[0].name
# casos decididos no olho
TIPO = json.load(open(R + '.ferramentas/tipos.json'))
# nome do arquivo da 1a foto no banco, quando nao e <slug>-1.jpg
NOMES = json.load(open(R + '.ferramentas/nomes.json'))

def mascara(im):
    x = (np.asarray(im.resize((1024, 1024), 2)).astype('float32') - 128) / 256
    return cv2.resize(S.run(None, {N: x.transpose(2, 0, 1)[None]})[0].squeeze(), im.size)

def fundo_claro(im):
    a = np.asarray(im.resize((64, 64))).min(axis=2); b = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    return (b > 236).mean() > .8

def recorte(im, m):
    """recorte pelo modelo; em foto de estudio (fundo liso) soma tudo o que nao e fundo, para nao comer nada do produto"""
    a = np.asarray(im).astype('float32'); y = np.clip((m - .08) / .84, 0, 1); c = a
    bd = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]); bg = np.median(bd, axis=0)
    if (np.abs(bd - bg).max(axis=1) < 10).mean() > .8:
        d = np.abs(a - bg).max(axis=2); u = np.clip((cv2.GaussianBlur(d, (0, 0), .8) - 7) / 22, 0, 1)
        lim = np.where((u > .02)[..., None], (a - bg * (1 - u[..., None])) / np.maximum(u, .02)[..., None], a).clip(0, 255)
        c = np.where((u >= y)[..., None], lim, a); y = np.maximum(y, u)
    o = Image.fromarray(np.dstack([c, y * 255]).astype('uint8'), 'RGBA')
    return o.crop(Image.fromarray(((y > .25) * 255).astype('uint8')).getbbox())

def uniforme(im):
    """fundo liso (cinza claro): transparencia pela distancia ate a cor do fundo"""
    a = np.asarray(im).astype('float32'); bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3)]), axis=0)
    d = np.abs(a - bg).max(axis=2); al = np.clip((cv2.GaussianBlur(d, (0, 0), .8) - 7) / 22, 0, 1)[..., None]
    c = np.where(al > .02, (a - bg * (1 - al)) / np.maximum(al, .02), a).clip(0, 255)
    o = Image.fromarray(np.dstack([c, al * 255]).astype('uint8'), 'RGBA')
    return o.crop(Image.fromarray(((al[..., 0] > .3) * 255).astype('uint8')).getbbox())

def retrato(im, m, frac=.68):
    W, H = im.size; a = np.asarray(im).astype('float32')
    n, l, st, _ = cv2.connectedComponentsWithStats((m > .2).astype('uint8')); k = 1 + st[1:, 4].argmax(); x, y, w, h = st[k, :4]
    pts = cv2.findNonZero((l == k).astype('uint8')); fm = np.zeros((H, W), 'uint8'); cv2.fillConvexPoly(fm, cv2.convexHull(pts), 1)
    r = int(W * .05); fm = cv2.dilate(fm, cv2.getStructuringElement(2, (2 * r + 1,) * 2)).astype('float32')
    fm = cv2.GaussianBlur(fm, (0, 0), W * .035)[..., None]
    bl = cv2.GaussianBlur(a, (0, 0), W * .016) * .84 + np.array([250, 238, 236.]) * .16
    o = a * fm + bl * (1 - fm)
    ch = max(h / frac, w / .8 / .88)
    if ch * .8 > W: ch = max(W / .8, min(h / .86, H))          # produto alto numa foto estreita: aperta a folga
    ch = min(ch, H); cw = ch * .8
    if cw > W + 1:                                               # ainda nao cabe: completa os lados com o proprio fundo desfocado
        nw = int(cw) + 1; f2 = cv2.GaussianBlur(cv2.resize(bl.astype('float32'), (nw, H)), (0, 0), W * .05)
        px = (nw - W) // 2; al = np.ones(W, 'float32'); k2 = int(W * .12); al[:k2] = np.linspace(0, 1, k2); al[-k2:] = np.linspace(1, 0, k2); al = al[None, :, None]
        f2[:, px:px + W] = o * al + f2[:, px:px + W] * (1 - al); o = f2; x += px; W = nw; cw = min(cw, W)
    X = min(max(x + w / 2 - cw / 2, 0), W - cw); Y = min(max(y + h / 2 - ch / 2, 0), H - ch)
    return Image.fromarray(o.clip(0, 255).astype('uint8')).crop((int(X), int(Y), int(X + cw), int(Y + ch)))

def caixa(im, cx, frac=.86):
    """foto na mao com o produto marcado a olho (caixa em fracoes da foto): enquadra em 4:5 sem desfocar nada; se faltar foto, completa a volta com o fundo desfocado"""
    W, H = im.size; a = np.asarray(im).astype('float32'); x0, y0, x1, y1 = cx[0] * W, cx[1] * H, cx[2] * W, cx[3] * H
    ch = max((y1 - y0) / frac, (x1 - x0) / frac / .8); cw = ch * .8; X, Y = (x0 + x1) / 2 - cw / 2, (y0 + y1) / 2 - ch / 2
    if cw <= W: X = min(max(X, 0), W - cw)
    if ch <= H: Y = min(max(Y, 0), H - ch)
    M = np.array([[1, 0, -X], [0, 1, -Y]], 'float32'); sz = (int(cw), int(ch))
    o = cv2.warpAffine(a, M, sz, flags=1, borderMode=cv2.BORDER_REPLICATE)
    d = cv2.warpAffine(np.ones((H, W), 'float32'), M, sz)
    if d.min() < 1:
        g = cv2.GaussianBlur(cv2.warpAffine(a, M, sz, flags=1, borderMode=cv2.BORDER_REFLECT_101), (0, 0), cw * .05)
        k = int(cw * .035); b = np.pad(d, 1, constant_values=1); q = cv2.distanceTransform((b > .5).astype('uint8'), 2, 5)[1:-1, 1:-1]
        al = np.clip(q / k, 0, 1)[..., None]; o = o * al + g * (1 - al)
    return Image.fromarray(o.clip(0, 255).astype('uint8'))

def brancos(o, modo, faixa=1.):
    """branco do fundo que ficou no recorte. vidro: lente vira translucida; furo: some; sombra: o halo cinza da volta vira sombra (so na faixa de baixo)"""
    a = np.asarray(o).astype('float32').copy(); c = a[..., :3]; H, W = a.shape[:2]; mn, mx = c.min(2), c.max(2)
    if modo in ('vidro', 'furo'):
        n, l, st, _ = cv2.connectedComponentsWithStats(((mn > 232) & (a[..., 3] > 200)).astype('uint8'))
        for k in range(1, n):
            if st[k, 4] > W * H * .004:
                e = cv2.GaussianBlur((l == k).astype('float32'), (0, 0), .8); a[..., 3] *= 1 - e * (.72 if modo == 'vidro' else 1)
        return Image.fromarray(a.astype('uint8'), 'RGBA')
    cinza = ((mx - mn < 14) & (mn > 125)) | (a[..., 3] < 40); cinza[:int(H * (1 - faixa))] = False
    fora = np.pad(a[..., 3] < 40, 1, constant_values=True); g = np.pad(cinza, 1, constant_values=True).astype('uint8')
    n, l = cv2.connectedComponents(g, connectivity=4); viz = np.isin(l, np.unique(l[fora & (g > 0)])) & (g > 0); viz = viz[1:-1, 1:-1]
    e = cv2.GaussianBlur(viz.astype('float32'), (0, 0), .7); al = np.clip(1 - mn / 250, 0, 1) * a[..., 3]
    a[..., 3] = a[..., 3] * (1 - e) + al * e; a[..., :3] = c * (1 - e[..., None])
    return Image.fromarray(a.astype('uint8'), 'RGBA')

def lista():
    try: return json.loads(re.search(r'\{.*\}', open(R + 'fotos.js', encoding='utf8').read(), re.S)[0])
    except Exception: return {}

F = lista(); os.makedirs(R + 'img/t', exist_ok=True)
todos = sorted(s for s in os.listdir(R + 'p') if s not in json.load(open(R + '.ferramentas/grupos.json')))
for s in sys.argv[1:] or [s for s in todos if NOMES.get(s, s + '-1.jpg') not in F]:
    op = TIPO.get(s, ''); op = op if isinstance(op, dict) else {'t': op}
    t0, _, dc = op.get('t', '').partition('/')
    fonte = f'{R}p/{s}/capa.jpg' if dc else next(f for f in (f'{R}p/{s}/fotos/{s}-1.jpg', f'{R}p/{s}/capa.jpg') if os.path.exists(f))
    im = Image.open(fonte).convert('RGB'); m = mascara(im)
    t = t0 or ('r' if fundo_claro(im) else 'f')
    if t == 'x': F.pop(NOMES.get(s, s + '-1.jpg'), None); continue      # sem tratamento: usa a original
    o = caixa(im, op['caixa'], op.get('folga', .86)) if 'caixa' in op else retrato(im, m) if t == 'f' else uniforme(im) if t == 'u' else recorte(im, m); t = 'r' if t == 'u' else t
    if 'branco' in op: o = brancos(o, op['branco'], op.get('faixa', 1))
    o.thumbnail((640, 760) if t == 'f' else (820, 900), Image.LANCZOS)
    o.save(f'{R}img/t/{s}.webp', quality=82, method=6)
    F[NOMES.get(s, s + '-1.jpg')] = [s, t, round(o.width / o.height, 3)]; print(t, s, o.size)
with open(R + 'fotos.js', 'w', encoding='utf8') as g:
    g.write('/* gerado por .ferramentas/tratar-fotos.py: arquivo da 1a foto no banco -> [img/t/<slug>.webp, tipo, largura/altura] */\nconst FOTOS={\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in sorted(F.items())) + '};\n')
