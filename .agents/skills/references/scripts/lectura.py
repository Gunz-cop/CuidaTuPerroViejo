"""Deja un artículo .mdx como lo lee una persona en el celular: sin código, sin URL y sin brief.

Uso: python3 .agents/skills/references/scripts/lectura.py src/content/blog/x.mdx > /tmp/lectura.txt
Incluye título, descripción, avisos, tablas, pies y alt de imágenes, transcripciones y FAQ.
Lo que va _entre guiones bajos_ es un enlace. Excluye el cuadro de fuentes. Los componentes propios del artículo se avisan por stderr:
su texto también se lee y no sale aquí.
"""
import html, re, sys

COMUNES = {'AlertBox', 'FAQ', 'TablaApilable', 'TarjetaRelacionada'}


def lectura(raw):
    _, fm, s = raw.split('---', 2)
    campo = lambda k: (re.search(rf'^{k}:\s*"?(.*?)"?\s*$', fm, re.M) or [0, ''])[1]
    propios = [(n, r) for n, r in re.findall(r"^import (\w+) from ['\"](.+?)['\"]", s, re.M) if n not in COMUNES]
    s = re.sub(r'^import .*$', '', s, flags=re.M)
    s = re.sub(r'\{/\*.*?\*/\}|<!--.*?-->|<(style|script)\b.*?</\1>', '', s, flags=re.S)
    s = re.sub(r'<AlertBox[^>]*title="Fuentes[^"]*"[^>]*>.*?</AlertBox>', '', s, flags=re.S)
    # FAQ: comillas simples o dobles, con escapes
    cad = r"""(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`([^`]*)`)"""
    limpia = lambda g: re.sub(r'\\(.)', r'\1', next(x for x in g if x is not None))
    def faq(m):
        qa = re.findall(rf"\b(question|answer)['\"]?\s*:\s*{cad}", m[0])
        return '\n[PREGUNTAS FRECUENTES]\n' + '\n'.join(
            ('\nP: ' if k == 'question' else 'R: ') + limpia([a or None, b or None, c or None, '']) for k, a, b, c in qa)
    s = re.sub(r'<FAQ\b.*?/>', faq, s, flags=re.S)
    s = re.sub(r'<AlertBox[^>]*title="([^"]*)"[^>]*>', r'\n[AVISO] \1\n', s)
    s = re.sub(r'<img\b[^>]*\balt="([^"]*)"[^>]*>', r'\n[IMAGEN: \1]\n', s, flags=re.S)
    s = re.sub(r'!\[([^\]]*)\]\([^)]*\)', r'[IMAGEN: \1]', s)
    s = re.sub(r'<(\w+)[^>]*\baria-label="([^"]*)"[^>]*>', r'\n[\1: \2]\n', s, flags=re.S)
    s = re.sub(r'<td[^>]*data-label="([^"]*)"[^>]*>', r' | \1: ', s)
    s = re.sub(r'\[([^\]]+)\]\([^)\s]*\)', r'_\1_', s)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s, flags=re.S)).replace('**', '')
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r'\n\s*\n+', '\n\n', s)
    cab = f"TÍTULO: {campo('title')}\nEN GOOGLE: {campo('seoTitle')} — {campo('metaDescription')}\n"
    pie = f"[PIE DE PORTADA: {campo('heroImageCaption')}]\n" if campo('heroImageCaption') else ''
    return cab + pie + '\n' + s.strip() + '\n', propios


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    texto, propios = lectura(open(sys.argv[1], encoding='utf-8').read())
    print(texto)
    for nombre, ruta in propios:
        print(f'FALTA LEER: <{nombre}> trae texto propio en {ruta}', file=sys.stderr)
