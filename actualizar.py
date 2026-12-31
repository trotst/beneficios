"""Trae los beneficios vigentes de PortalBeneficios y deja un archivo JSON por entidad en datos/.

Uso:  py actualizar.py            trae todo y escribe datos/<id>.json
      py actualizar.py entel bci  solo esas entidades
      py actualizar.py --cargas ARCHIVO     compara con lo que ya esta en la app (listado de db_list as_file)
                                            e imprime los envios listos: db_write_files y publish_files
      py actualizar.py --comprobar ARCHIVO  confirma que lo guardado en la app es igual a datos/

No borra ni reemplaza una entidad si la lectura fallo o si trae menos de la mitad que la vez anterior.
Al final imprime un resumen y deja datos/_resumen.json con los archivos listos para cargar.
"""
import html, json, re, sys, time, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

BASE = 'https://portalbeneficios.cl/beneficios/'
API = 'https://api.portalbeneficios.cl/offers'  # servicio publico que usa la propia pagina
DATOS = Path(__file__).resolve().parent / 'datos'
MANUAL = DATOS.parent / 'manual'
HOY = date.today()
CHILE = timezone(timedelta(hours=-3))
MAX_BYTES = 200_000  # la base acepta hasta 256 KB por documento: lo que no cabe va en otra parte

PORTAL = {
    'entel': 'club-entel', 'wom': 'wom', 'claro': 'claro-club', 'movistar': 'club-movistar', 'bchile': 'banco-de-chile',
    'santander': 'banco-santander', 'bestado': 'banco-estado', 'bci': 'bci', 'liderbci': 'lider-bci', 'falabella': 'banco-falabella',
    'scotia': 'scotiabank', 'cencosud': 'tarjeta-cencosud', 'ripley': 'banco-ripley',
    'tenpo': 'tenpo', 'mach': 'mach', 'mpago': 'mercadopago', 'andes': 'caja-los-andes', 'copec': 'copec-pay', 'fullcopec': 'full-copec',
    'security': 'banco-security', 'coopeuch': 'coopeuch', 'abc': 'tarjeta-abc', 'sbpay': 'sbpay',
    'rutpay': 'rutpay', 'araucana': 'la-araucana', 'caja18': 'caja-18', 'achs': 'mundo-achs', 'zurich': 'mundo-zurich',
}
TARJETIANDO = {'itau': 'itau', 'bice': 'banco-bice', 'consorcio': 'banco-consorcio', 'internacional': 'banco-internacional'}  # el portal no los tiene
CAT_T = {'entretencion': 'Panoramas', 'ropa': 'Compras', 'bencina': 'Bencina', 'combustible': 'Bencina', 'supermercados': 'Compras', 'farmacias': 'Salud', 'salud': 'Salud', 'viajes': 'Panoramas', 'delivery': 'Delivery', 'transporte': 'Transporte', 'hogar': 'Compras', 'cafeterias': 'Comida', 'restaurantes': 'Comida', 'comida-rapida': 'Comida'}
CATS = [  # gana la primera que calce
    ('Bencina', 'Bencineras'), ('Cine', 'Cine'), ('Delivery', 'Delivery Apps'), ('Comida', 'Restaurantes'), ('Salud', 'Farmacias|Médicos|Bienestar|Gimnasios'),
    ('Transporte', 'Transporte'), ('Panoramas', 'Panoramas|Entretenimiento|Eventos|Viajes|Deportes'),
    ('Compras', 'Supermercado|Moda|Hogar|Electrónica|Infantil|Libr|Malls|Mascotas|Botiller|Black|Sostenible'),
]
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
COMIDA = r'restaur|pizz|sushi|cafeter|gastronom|hamburg|comida|helad|pasteler|panader|cocina|parrill|sandwich|cervecer|\bbar\b'
TARJETAS = {'credito', 'debito', 'prepago', 'visa', 'mastercard', 'amex', 'american express', 'platinum', 'signature', 'infinite', 'black', 'gold'}
PCT = re.compile(r'(?<![\d,.])(\d{1,2}|100)\s*%\s*(?:de\s+|en\s+)?(?:desc|dcto|dscto|dto|off\b|cashback|devoluc|rebaja|ahorro|adicional|menos)', re.I)
PEDIR = re.compile(r'(solicita|pide)\w*\s+(tu|el)\s+(descuento|dcto)|primeros d[ií]gitos', re.I)
DIAS = {'lunes': 'L', 'martes': 'M', 'miercoles': 'X', 'jueves': 'J', 'viernes': 'V', 'sabado': 'S', 'domingo': 'D'}


def norm(s):
    s = unicodedata.normalize('NFD', str(s or ''))
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower().strip()


def corto(s, n):
    s = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', str(s or ''))).strip()
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0].rstrip(' ,.;:') + '…'


def pesos(n):
    return '$' + f'{int(n):,}'.replace(',', '.')


def bajar(url, envio=None):
    for i in range(3):
        try:
            r = urllib.request.Request(url, data=envio and json.dumps(envio).encode(), headers={'User-Agent': 'MisBeneficios/1.0 (uso personal)', 'Accept-Language': 'es-CL', **({'Content-Type': 'application/json'} if envio else {})})
            with urllib.request.urlopen(r, timeout=30) as f:
                return f.read().decode('utf-8', 'replace'), f.headers
        except Exception:
            if i == 2:
                raise
            time.sleep(2 * (i + 1))


def leer(slug):
    """Todas las ofertas de una entidad. Falla si no llegan todas las que el servicio dice tener."""
    ofertas, total, p = {}, None, 1
    while total is None or (p - 1) * 50 < total:
        cuerpo, cab = bajar(f'{API}?page={p}&limit=50&source={slug}')
        total = int(cab.get('X-Total-Count') or 0)
        for o in json.loads(cuerpo):
            ofertas[o.get('id') or json.dumps(o, sort_keys=True)] = o
        p += 1
        time.sleep(.3)
    if len(ofertas) < total * .95:
        raise ValueError(f'llegaron {len(ofertas)} de {total}')
    return list(ofertas.values()), total


def fecha(x):
    try:
        d = datetime.fromisoformat(str(x).replace('Z', '+00:00'))
        return (d if d.tzinfo is None else d.astimezone(CHILE)).date()
    except ValueError:
        return None


def monto(x):
    """El beneficio dicho en el texto: '30%', '2x1', '$100/L', '$5.000', '6 cuotas'. Vacio si no dice ninguno."""
    if m := PCT.search(x):
        return m[1] + '%'
    if (m := re.search(r'\b([2-4])\s*x\s*([1-3])\b', x, re.I)) and m[1] > m[2]:
        return f'{m[1]}x{m[2]}'
    if m := re.search(r'\$\s*(\d{2,3})\b(?!\.\d)[^%]{0,40}?(?:\bpor|/)\s*(?:litro|lt)', x, re.I):
        return f'${m[1]}/L'
    if re.search(r'\b\d+\s*(?:a|o|ó|y|hasta|-)\s*\d+\s*cuotas', x, re.I):
        return 'Cuotas'
    if m := re.search(r'\b(\d{1,2})\s*cuotas', x, re.I):
        return f'{m[1]} cuotas'
    for m in re.finditer(r'\$\s*(\d{1,3}(?:\.\d{3})+|\d{3,6})\b', x):
        if not re.search(r'tope|sobre|minim|superior|mayor|hasta un m|compras? (?:de|desde)', norm(x[max(0, m.start() - 35):m.start()])):  # topes y compras minimas no son el beneficio
            return pesos(m[1].replace('.', ''))
    if re.search(r'\b(gratis|gratuit[oa]s?|sin costo)\b', x, re.I):
        return 'Gratis'
    return ''


def pasada(x):
    """True si el texto solo nombra fechas, anos o meses que ya pasaron (se usa cuando la oferta no trae termino)."""
    x, ds = norm(x), []
    for d, m, a in re.findall(r'\b(\d{1,2})[/-](\d{1,2})[/-](20\d\d)\b', x):
        ds.append((int(a), int(m), int(d)))
    for d, m, a in re.findall(rf"\b(\d{{1,2}})\s*(?:de\s+)?({'|'.join(MESES)})\s*(?:de\s+|del\s+)?(20\d\d)\b", x):
        ds.append((int(a), MESES.index(m) + 1, int(d)))
    if ds:
        return max(ds) < (HOY.year, HOY.month, HOY.day)
    anos = [int(a) for a in re.findall(r'(?<![\d.$])(20[2-3]\d)(?![\d.])', x)]
    if anos and max(anos) != HOY.year:
        return max(anos) < HOY.year
    nombrados = {i for i, m in enumerate(MESES) if re.search(rf'\b{m}\b', x)}
    return bool(nombrados) and not nombrados & {(HOY.month - 1 + n) % 12 for n in range(4)}


# los enlaces vienen de paginas ajenas: solo pasan los que llevan a sitios conocidos
SITIOS = set('''abc.cl bancochile.cl bancoestado.cl bancofalabella.cl bancoripley.cl bancosecurity.cl bci.cl beneficioscoopeuch.cl bice.cl caja18.cl
cajalosandes.cl chocale.cl clarochile.cl consorcio.cl copecpay.cl easy.cl entel.cl fullcopec.cl internacional.cl itau.cl itaubeneficios.cl jumbo.cl laaraucana.cl
losheroes.cl machbank.cl meganoticias.cl mercadolibre.cl mercadopago.cl movistar.cl mundoachs.cl paris.cl pedidosya.cl portalbeneficios.cl radioagricultura.cl rutpay.cl
santaisabel.cl santander.cl sbpay.cl scotiabank.cl tarjetacencosud.cl tarjetaliderbci.cl tarjetiando.cl tenpo.cl uber.com wom.cl zurich.cl'''.split())
CAMPOS = {'com', 'big', 'det', 'dias', 'cat', 'hasta', 'nota', 'como', 'url', 'inicia', 'desde', 'reg'}


def sitio_conocido(url):
    m = re.fullmatch(r'https://([a-z0-9.-]+)(?:[/?#][^\s"<>\\\\]*)?', url)
    return bool(m) and '.'.join(m[1].split('.')[-2:]) in SITIOS


def revisar_todo():
    """Ultima barrera antes de publicar: si algo no calza, falla y el sitio queda como estaba."""
    malos, total = [], 0
    for g in sorted(DATOS.glob('*.json')):
        d = json.loads(g.read_text('utf-8'))
        if g.stem == '_resumen':
            continue
        if not re.fullmatch(r'[a-z0-9]+(-\d+)?', g.stem) or g.stat().st_size > 400_000:
            malos.append(f'{g.name}: nombre o tamano raro')
        if g.stem == 'indice':
            if not all(isinstance(n, int) for n in d['n'].values()):
                malos.append('indice: cantidades raras')
            continue
        for i in d['items']:
            total += 1
            textos = [str(x) for v in i.values() for x in (v if isinstance(v, list) else [v])]
            if set(i) - CAMPOS or not sitio_conocido(i.get('url', '')) or any(len(x) > 700 or re.search(r'<\s*[a-z/!]|javascript:|[\x00-\x08\u202a-\u202e\u2066-\u2069]', x, re.I) for x in textos):
                malos.append(f"{g.stem}: {i.get('com')} {i.get('url')}")
    print(f'REVISADOS {total} beneficios. ' + ('TODO SEGURO' if not malos and total else 'NO SE PUBLICA: ' + ' | '.join(malos[:8] or ['sin datos'])))
    return not malos and total > 0


UN_DIA = r'(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)'
VARIOS = rf'{UN_DIA}(?:(?:\s*,\s*(?:y\s+)?|\s+y\s+)(?:los\s+)?{UN_DIA})'


def dias_texto(texto, ds):
    """El portal a veces trae los dias vacios o de menos aunque el texto los nombre: si el texto es claro, manda el texto."""
    t = norm(texto)
    if re.search(rf'excepto|salvo|cerrad|no (valid|aplica|disponible|incluye)|horario|atencion|menos (el |los )?(dia )?{UN_DIA}', t):
        return ds
    saca = lambda x: {DIAS[d if d in DIAS else d[:-1]] for d in re.findall(rf'\b{UN_DIA}\b', x)}
    if m := re.search(rf'\b({UN_DIA})s? a ({UN_DIA})\b', t):
        o = list(DIAS)
        a, b = (o.index(x if x in DIAS else x[:-1]) for x in m.groups())
        return ds or {DIAS[x] for x in (o[a:b + 1] if a <= b else o[a:] + o[:b + 1])}
    claros = set()
    for m in re.finditer(rf'\b(?:los?\s+(?:dias?\s+)?|cada\s+|todos\s+)({VARIOS}*|{UN_DIA})\b|\b({VARIOS}+)\b', t):
        claros |= saca(m[0])
    if claros and (not ds or len(ds) == 7 or claros - ds):
        return claros
    return ds or saca(t)


def convertir(o, slug):
    com = corto(o.get('brand_partner') or o.get('title'), 60)
    titulo, desc, terms = corto(o.get('title'), 160), corto(o.get('description'), 400), corto(o.get('terms'), 4000)
    fin, ini = fecha(o.get('end_date')), fecha(o.get('start_date'))
    if fin and fin.year > HOY.year + 5:  # el portal usa anos como 3030 para "sin termino"
        fin = None
    if not com or (fin and fin < HOY) or (not fin and pasada(f'{titulo} {desc}')):
        return None
    largo = corto(o.get('description'), 4000)
    texto = f'{titulo} {largo}'
    # el monto fijo del portal no es confiable (toma el primer numero del texto): manda lo que dice el texto
    p = ((o.get('benefits') or [{}])[0] or {}).get('percentage') or 0
    dicho = re.search(rf'(?<![\d,.]){round(p)}\s*%', texto) or not re.search(r'\d\s*%', texto)
    pct = f'{round(p)}%' if 0 < p <= 100 and dicho else ''
    puntos = bool(re.search(r'puntos\b', titulo, re.I))
    suelto = re.search(r'(?<![\d,.])(\d{1,2})\s*%', titulo) if not re.search(r'tasa|cae|inter[eé]s', titulo, re.I) else None
    big = monto(titulo) or (suelto and suelto[1] + '%') or pct or monto(largo) or ('Preventa' if re.search(r'preventa', texto, re.I) else '') or \
        ('Puntos' if puntos or re.search(r'\bpuntos\b', texto, re.I) else 'Dcto.' if re.search(r'descuento|dcto|dscto|\bdto\b|rebaja', texto, re.I) else 'Ver')

    def aporta(x, n=5):  # dice algo mas que el nombre del comercio, los dias o la palabra descuento
        if PEDIR.search(x) or re.match(r'\W*topes?\b', x, re.I):
            return False
        x = norm(x)
        for w in (norm(com), 'todos los dias', 'todos los', 'todo el dia', 'excepto', 'exclusivo', *DIAS, 'descuento', 'dcto', 'dscto', ' de ', ' los ', ' y '):
            x = x.replace(w, ' ')
        return len(re.sub(r'[\W\d_]+', '', x)) > n
    frases = [f.strip() for f in re.split(r'(?<=[.!])\s+|\s*[\r\n•]+\s*', str(o.get('description') or '')) if re.search(r'\$|descuento|dcto|dscto|\bdto\b|gratis|2x1|cashback|devoluci|cuotas', f, re.I)]
    det = titulo if aporta(titulo) else next((f for f in frases if aporta(f)), '')
    if not det and aporta(desc, 3) and len(desc) <= 140:
        det = f"{titulo.rstrip('. ')}. {desc}" if re.search(r'\d', titulo) and norm(titulo) != norm(com) else desc
    det = det or (titulo if aporta(titulo, 0) else '') or ('Descuento' if big.endswith('%') else 'Revisa el detalle en la página oficial')
    if big.endswith('%') and re.search(rf'hasta (?:un )?{big}', texto, re.I) and 'hasta' not in det.lower():
        det = f'Hasta {big} de descuento' if det == 'Descuento' else f'Hasta {big}. {det}'
    det = corto(det, 120)

    ds = {DIAS.get(norm(d)) for d in o.get('days') or []} - {None}
    ds = dias_texto(f'{com}. {titulo}. {det}', ds)
    dias = '*' if len(ds) == 7 else ''.join(c for c in 'LMXJVSD' if c in ds)
    pm = o.get('payment_methods') or {}
    lista = [c for c in o.get('categories') or [] if isinstance(c, str)]
    todas, tags = ' '.join(lista), norm(' '.join(x for x in o.get('tags') or [] if isinstance(x, str)))
    cat = next((c for c, p in CATS[:4] if re.search(p, todas)), 'Comida' if re.search(COMIDA, tags) else '')
    cat = cat or next((c for x in lista for c, p in CATS if re.search(p, x)), 'Otros')
    nota, t = [], norm(terms + ' ' + largo)
    if puntos:
        nota.append('Se canjea con puntos.')
    if m := re.search(r'\btopes?(?: \w+){0,5}:? \$ ?(\d{1,3}(?:\.\d{3})+)', t):  # el tope tambien se lee del texto
        nota.append(f'Tope ${m[1]}.')
    if m := re.search(r'(?:compra|monto|consumo|pedido)s? minim[oa]s?(?: de| desde)?:? \$ ?(\d[\d.]*\d)', t):
        nota.append(f'Compra mínima ${m[1]}.')
    if re.search(r'(nuevos (clientes|usuarios)|(clientes|usuarios) nuevos|primera compra)', t + ' ' + norm(titulo)):
        nota.append('Puede ser solo para clientes nuevos.')
    tj = [x for x in dict.fromkeys(norm(c) for c in (o.get('card_types') or pm.get('card_types') or []) if isinstance(c, str)) if x in TARJETAS]
    if tj:
        nota.append('Tarjetas: ' + ', '.join(tj).replace('credito', 'crédito').replace('debito', 'débito') + '.')
    elif re.search(r'tarjetas? de credito', t) and 'debito' not in t:
        nota.append('Con tarjeta de crédito.')
    como = []
    if m := re.search(r'\bc[oó]digo(?: promocional| de descuento)?:?\s+["“]?((?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{4,20})\b', terms + ' ' + desc):
        como.append(f'Usa el código {m[1]}.')
    elif re.search(r'(descarg|gener|obten|solicit|present|muestr)\w*\s+(?:\w+\s+){0,3}cupon', t):
        como.append('Pide un cupón antes de pagar.')
    elif PEDIR.search(f'{titulo} {desc} {terms}'):
        como.append('Pide el descuento al momento de pagar.')
    if m := re.search(r'\b(\d|seis|ocho) primeros digitos', t):
        como.append(f'En compras online, escribe los {m[1]} primeros dígitos de tu tarjeta como cupón.')
    url = o.get('cta_url') or ''
    oficial = sitio_conocido(url) and len(url) < 400
    r = {'com': com, 'big': big, 'det': det, 'dias': dias, 'cat': cat, 'hasta': fin.isoformat() if fin else '', 'nota': ' '.join(nota), 'como': ' '.join(como),
         'url': url if oficial else BASE + slug}
    if ini and ini > HOY:
        r['inicia'] = ini.isoformat()
    reg = [re.sub(r'^Región (?:de la |de los |de las |del |de )?|^Región ', '', x).replace('Metropolitana de Santiago', 'Metropolitana') for x in o.get('region') or [] if isinstance(x, str)]
    if reg:
        r['reg'] = reg
    return {k: v for k, v in r.items() if v}


def leer_tarjetiando(srv):
    """Fichas de un banco en tarjetiando.cl: todas sus paginas y categorias."""
    slug, base = TARJETIANDO[srv], 'https://tarjetiando.cl'
    cola, vistas, r, avisadas = [f'/banco/{slug}'], set(), {}, 0
    while cola and len(vistas) < 40:
        u = cola.pop(0)
        if u in vistas:
            continue
        vistas.add(u)
        h = bajar(base + u)[0]
        cola += [x for x in re.findall(rf'href="(/(?:banco/{slug}/pagina/\d+|categoria/[\w-]+/{slug}(?:/pagina/\d+)?))"', h) if x not in vistas]
        if '/pagina/' not in u and (m := re.search(r'(\d+)\s*(?:<!-- -->)?\s*descuentos? vigentes?', re.sub(r'<(?!!--)[^>]+>', '', h))):
            avisadas += int(m[1])
        cat = CAT_T.get(m[1], 'Otros') if (m := re.match(r'/categoria/([\w-]+)/', u)) else 'Comida'
        for at, cuerpo in re.findall(r'(?s)<article\b([^>]*)>(.*?)</article>', h):
            a = {k: html.unescape(v) for k, v in re.findall(r'data-(\w+)="([^"]*)"', at)}
            x = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', cuerpo)))
            pct, dias = re.search(r'\b(\d{1,3}) ?% (?:dcto|dto|devoluci|cashback|reembolso)', x, re.I), re.search(r'Días: ([^.]+)\.', x)
            monto_ = pct[1] + '%' if pct else monto(x)
            if a.get('banco') != slug or not a.get('restaurante') or not monto_ or (a.get('hasta') and a['hasta'] < HOY.isoformat()):
                continue
            ds = {v for k, v in DIAS.items() if dias and re.search(rf'\b{k}s?\b', norm(dias[1]))}
            todos = bool(dias) and ('todos los dias' in norm(dias[1]) or len(ds) == 7)
            if dias and (m := re.search(r'(lunes|martes|miercoles|jueves|viernes|sabado) a (\w+?)s?\b', norm(dias[1]))) and m[2] in DIAS | {'viernes': 1}:
                o = list(DIAS)
                ds |= {DIAS[d] for d in o[o.index(m[1]):o.index(m[2]) + 1]}
            if len(ds) == 7:
                todos = True
            nota = []
            if m := re.search(r'(?:Tope|por cliente de) (\$[\d.]+[^.|]{0,50}?)(?= Ficha| Locales| Ver |\.| [A-ZÁÉÍÓÚ])', x):
                nota.append(f'Tope {m[1].strip()}.')
            if m := re.search(r'Medio de pago: ([^.;]+)', x):
                nota.append(corto(m[1], 110) + '.')
            if (m := re.search(r'Locales/comunas informados: ([^.]+)', x)) and m[1].strip():
                nota.append(f'En {corto(m[1], 60)}.')
            canal = re.search(r'Canal: (\w+)', x)
            f = re.search(r'<a\b[^>]*href="(https://[^"]+)"[^>]*data-fuente-oficial|data-fuente-oficial[^>]*href="(https://[^"]+)"', cuerpo)
            i = {'com': corto(a['restaurante'], 60), 'big': monto_, 'det': 'Devolución' if re.search(r'% (devoluci|cashback|reembolso)', x, re.I) else 'Descuento',
                 'dias': '*' if todos else ''.join(d for d in 'LMXJVSD' if d in ds), 'cat': 'Cine' if re.search(r'\bcine', norm(a['restaurante'])) else 'Delivery' if re.search(r'pedidosya|uber eats|rappi', norm(a['restaurante'])) else cat, 'hasta': a.get('hasta', ''),
                 'nota': ' '.join(nota), 'como': {'presencial': 'Se usa en el local.', 'online': 'Se usa en compras online.'}.get(canal[1].lower() if canal else '', ''),
                 'url': html.unescape(f[1] or f[2]) if f else base + u}
            r.setdefault(clave(i), {k: v for k, v in i.items() if v})
        time.sleep(.3)
    return list(r.values()), f'{len(r)} fichas en {len(vistas)} paginas, el sitio anuncia {avisadas}'


clave = lambda i: '|'.join((norm(i['com']), norm(i['big']), i.get('dias', ''), norm(i['det'])[:40]))


def leer_heroes(srv):
    """Lista oficial de Caja Los Heroes, la misma consulta que hace su pagina (el RUT va vacio)."""
    u, r, pag, total = 'https://www.losheroes.cl', {}, 1, 1
    while pag <= total and pag <= 60:
        q = {'keywords': [], 'idSubCat': '', 'idRegion': '', 'rutAfiliado': '', 'idSegmento': '3', 'pagina': pag, 'nPorPagina': 12}
        d = json.loads(bajar(f'{u}/api-beneficios/bff/bff/beneficios/afiliado/extend?pagina={pag}&nPorPagina=8', q)[0])
        for b in d['beneficios']:
            fin = datetime.strptime(b['fechaTerminoBenef'], '%d-%m-%Y').date() if re.fullmatch(r'\d\d-\d\d-\d{4}', b.get('fechaTerminoBenef') or '') else None
            if fin and fin < HOY:
                continue
            m, cs = re.search(r'\d{1,3} ?%|\$ ?[\d.]{4,}', b.get('dscto') or ''), ' '.join(x['cat'] for x in b.get('categorias') or [])
            cat = next((v for k, v in {'Dental': 'Salud', 'Salud': 'Salud', 'Deporte': 'Panoramas', 'Entreten': 'Panoramas', 'Turismo': 'Panoramas', 'Comercio': 'Compras'}.items() if k in cs), 'Otros')
            nom = corto(b['nombreBeneficio'], 60)
            r[b['idBenef']] = {'com': nom.title() if nom.isupper() else nom, 'big': m[0].replace(' ', '') if m else 'Ver', 'det': 'Descuento' if m else 'Entra a la página oficial para ver el descuento',
                               'cat': cat, 'nota': 'Con Prepago Los Héroes.' if b.get('flagConPrepago') == '1' else '', 'url': f'{u}/trabajadores/beneficios/{b["idBenef"]}', **({'hasta': fin.isoformat()} if fin else {})}
        if pag == 1:
            total = next((int(v) for k, v in d.items() if isinstance(v, (int, str)) and re.search('totalpag|paginas', k, re.I) and str(v).isdigit()), 0) or 60
        if not d['beneficios']:
            break
        pag += 1
        time.sleep(.2)
    return [{k: v for k, v in i.items() if v} for i in r.values()], f'{len(r)} en {pag - 1} paginas'


def a_mano(srv):
    """Apps sin lista publica: manual/<id>.json = {"revisado": "AAAA-MM-DD", "items": [...]} con el mismo formato."""
    d = json.loads((MANUAL / f'{srv}.json').read_text('utf-8'))
    items = []
    for i in d['items']:
        falta = [k for k in ('com', 'big', 'det', 'url') if not str(i.get(k) or '').strip()]
        malo = falta or not i['url'].startswith('https://') or re.sub('[LMXJVSD]', '', i.get('dias', '')) not in ('', '*') or (i.get('hasta') and not fecha(i['hasta']))
        if malo:
            raise ValueError(f"revisa {i.get('com')}: {falta or 'url, dias o hasta mal escritos'}")
        if not i.get('hasta') or i['hasta'] >= HOY.isoformat():
            items.append({k: str(v) for k, v in i.items() if v and k in ('com', 'big', 'det', 'dias', 'cat', 'hasta', 'nota', 'como', 'url')})
    return items, f"lista manual revisada el {d['revisado']}"


def sin_repetir(items):
    """Mismo comercio, monto y dias: si una ficha solo dice 'Descuento' y otra trae detalle, queda la que explica."""
    llave = lambda i: (norm(i['com']), i['big'], i.get('dias', ''))
    vago = lambda i: i['det'] == 'Descuento' or i['det'].startswith('Revisa el detalle')
    claros = {llave(i) for i in items if not vago(i)}
    return [i for i in items if not (vago(i) and llave(i) in claros)]


def entidad(srv):
    if srv not in PORTAL:
        try:
            return srv, *(leer_tarjetiando(srv) if srv in TARJETIANDO else leer_heroes(srv) if srv == 'cheroes' else a_mano(srv))
        except Exception as e:
            return srv, None, f'error: {e}'
    slug, crudas = PORTAL[srv], []
    try:
        crudas, n = leer(slug)
    except Exception as e:
        return srv, None, f'error: {e}'
    items = {}
    for o in crudas:
        if i := convertir(o, slug):
            k = clave(i)
            if k in items:
                items[k]['reg'] = sorted({*items[k].get('reg', []), *i.get('reg', [])}) if items[k].get('reg') and i.get('reg') else []
                if not items[k]['reg']:
                    del items[k]['reg']
            else:
                items[k] = i
    return srv, sin_repetir(list(items.values())), f'{len(crudas)} de {n} leidas'


def guardado(ruta):
    """Documentos que ya estan en la app: {id: (version, datos)}."""
    r = {}
    for linea in Path(ruta).read_text('utf-8').splitlines():
        try:
            d = json.loads(linea)
        except ValueError:
            continue
        if isinstance(d, dict) and 'id' in d and 'version' in d:
            r[d['id'].split('/')[-1]] = (d['version'], d.get('data'))
    return r


def locales():
    return {g.stem: g for g in sorted(DATOS.glob('*.json')) if g.stem != '_resumen'}


def cargas(ruta):
    ya, grupos, peso = guardado(ruta), [[]], 0
    cambian = [(n, g) for n, g in locales().items() if ya.get(n, (0, None))[1] != json.loads(g.read_text('utf-8'))]
    for n, g in sorted(cambian, key=lambda x: x[0] == 'indice'):  # el indice va al final
        if peso + g.stat().st_size > 800_000 or len(grupos[-1]) >= 40:
            grupos.append([])
            peso = 0
        peso += g.stat().st_size
        e = {'op': 'set', 'path': f'catalogo/{n}', 'file_path': str(g)}
        if n in ya:
            e['ifVersion'] = ya[n][0]
        grupos[-1].append(e)
    if not cambian:
        print('NADA QUE CARGAR: la app ya tiene estos datos')
        return
    for i, x in enumerate(grupos, 1):
        print(f'db_write_files, envio {i} de {len(grupos)}, files =\n{json.dumps(x, ensure_ascii=False)}\n')
    print('publish_files, files =\n' + json.dumps([{'as': f'datos/{n}.json', 'path': str(g)} for n, g in cambian], ensure_ascii=False))


def comprobar(ruta):
    ya, mal = guardado(ruta), []
    for n, g in locales().items():
        if ya.get(n, (0, None))[1] != json.loads(g.read_text('utf-8')):
            mal.append(n)
    print(f'BIEN: {len(locales())} documentos iguales' if not mal else f'DISTINTOS: {", ".join(mal)}')


def main():
    if sys.argv[1:] == ['--revisar']:
        sys.exit(0 if revisar_todo() else 1)
    if len(sys.argv) == 3 and sys.argv[1] in ('--cargas', '--comprobar'):
        return (cargas if sys.argv[1] == '--cargas' else comprobar)(sys.argv[2])
    todas = list(dict.fromkeys([*PORTAL, *TARJETIANDO, 'cheroes', *(g.stem for g in sorted(MANUAL.glob('*.json')))]))
    pedidos = [a for a in sys.argv[1:] if a in todas] or todas
    DATOS.mkdir(exist_ok=True)
    listos, malos, filas, total = [], [], [], 0
    viejo = json.loads((DATOS / 'indice.json').read_text('utf-8')) if (DATOS / 'indice.json').exists() else {}
    revisadas = viejo.get('r', {})  # ultima vez que se pudo leer cada app
    with ThreadPoolExecutor(3) as ex:
        for srv, items, msg in ex.map(entidad, pedidos):
            f = DATOS / f'{srv}.json'
            previos = [i for g in [f, *DATOS.glob(f'{srv}-*.json')] if g.exists() for i in json.loads(g.read_text('utf-8'))['items']]
            vivos = [i for i in previos if i.get('hasta', '9') >= HOY.isoformat()]
            if items is None or not items or len(items) < len(vivos) / 2:
                malos.append(srv)
                filas.append(f'  {srv:14} NO SE CAMBIA. {msg}; ahora {len(items or [])}, antes {len(vivos)}')
                continue
            antes = {clave(i): i for i in previos}
            igual = lambda i: clave({**i, 'dias': ''})  # si solo se corrigio el dia, no es un beneficio nuevo
            conocidos = {igual(i): i for i in previos}
            nuevos = 0
            for i in items:
                a = antes.get(clave(i)) or conocidos.get(igual(i))
                if a and a.get('desde'):
                    i['desde'] = a['desde']
                elif previos and not a:
                    i['desde'] = HOY.isoformat()
                    nuevos += 1
            items.sort(key=clave)  # orden fijo: si nada cambio, el archivo no se toca y no hay que volver a subirlo
            revisadas[srv] = json.loads((MANUAL / f'{srv}.json').read_text('utf-8'))['revisado'] if (MANUAL / f'{srv}.json').exists() else HOY.isoformat()
            if items == previos:
                filas.append(f'  {srv:14} {len(items):4} beneficios, sin cambios ({msg})')
                total += len(items)
                continue
            total += len(items)
            partes, peso = [[]], 0
            for i in items:
                n = len(json.dumps(i, ensure_ascii=False).encode()) + 2
                if peso + n > MAX_BYTES:
                    partes.append([])
                    peso = 0
                partes[-1].append(i)
                peso += n
            for viejo in DATOS.glob(f'{srv}-*.json'):
                viejo.unlink()
            for n, parte in enumerate(partes, 1):
                nombre = srv if n == 1 else f'{srv}-{n}'
                g = DATOS / f'{nombre}.json'
                g.write_text(f'{{"fecha": "{HOY.isoformat()}", "partes": {len(partes)}, "items": [\n' + ',\n'.join(json.dumps(i, ensure_ascii=False) for i in parte) + '\n]}', 'utf-8')
                listos.append({'path': f'catalogo/{nombre}', 'file_path': str(g), 'bytes': g.stat().st_size, 'items': len(parte)})
            filas.append(f'  {srv:14} {len(items):4} beneficios, {nuevos} nuevos, {len(partes)} parte(s) ({msg})')
    cuenta, vence = {}, {}  # vence: cuantos terminan en cada fecha, para que la app no cuente los vencidos
    for g in DATOS.glob('*.json'):
        if g.stem not in ('indice', '_resumen'):
            srv, items = g.stem.split('-')[0], json.loads(g.read_text('utf-8'))['items']
            cuenta[srv] = cuenta.get(srv, 0) + len(items)
            for i in items:
                if i.get('hasta'):
                    v = vence.setdefault(srv, {})
                    v[i['hasta']] = v.get(i['hasta'], 0) + 1
    g = DATOS / 'indice.json'
    g.write_text(json.dumps({'fecha': HOY.isoformat(), 'n': cuenta, 'v': vence, 'r': revisadas}), 'utf-8')
    listos.append({'path': 'catalogo/indice', 'file_path': str(g), 'bytes': g.stat().st_size, 'items': 0})
    (DATOS / '_resumen.json').write_text(json.dumps({'fecha': HOY.isoformat(), 'listos': listos, 'sin_cambio': malos}, ensure_ascii=False, indent=1), 'utf-8')
    print('\n'.join(filas))
    print(f"TOTAL {total} beneficios en {len(pedidos) - len(malos)} apps. Documentos que cambiaron: {len(listos)}. No respondieron: {', '.join(malos) or 'ninguna'}")
    por_ver = []
    for g in sorted(MANUAL.glob('*.json')):
        d = json.loads(g.read_text('utf-8'))
        dias = (HOY - date.fromisoformat(d['revisado'])).days
        if dias > 25 or (dias >= 4 and all(i.get('hasta', '9') < HOY.isoformat() for i in d['items'])):
            por_ver.append(g.stem)
    print(f"LISTAS A MANO POR REVISAR: {', '.join(por_ver) or 'ninguna'}")


if __name__ == '__main__':
    main()
