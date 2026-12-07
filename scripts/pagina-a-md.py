#!/usr/bin/env python3
"""Genera la version en Markdown de una pagina, para los agentes de IA.

Los asistentes (ChatGPT, Claude, Perplexity) piden cada vez mas la pagina en
texto plano. La version .md sale del propio HTML publicado, para que diga
exactamente lo mismo: si cambia la pagina, se vuelve a correr esto.

    python3 scripts/pagina-a-md.py ingenieria/co.html

Escribe ingenieria/co.md. Sin dependencias.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

BLOQUES = {'p', 'li', 'h1', 'h2', 'h3', 'h4', 'dt', 'dd', 'figcaption'}
SALTAR = {'script', 'style', 'svg', 'noscript', 'template'}
SALTAR_CLASE = {'visor', 'salto', 'marc', 'n', 'wm', 'tira'}
VACIAS = {'img', 'br', 'meta', 'link', 'input', 'hr', 'source'}


class AMd(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.salida = []
        self.buf = None      # texto del bloque abierto
        self.tipo = None
        self.pila = []       # (tag, se_salta)
        self.salto = 0
        self.listas = []     # 'ul' | 'ol' con contador
        self.href = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        clases = set((a.get('class') or '').split())
        if tag in VACIAS:
            if tag == 'br' and self.buf is not None:
                self.buf.append(' ')
            return
        salta = tag in SALTAR or bool(clases & SALTAR_CLASE) or 'hidden' in a
        self.pila.append((tag, salta))
        if salta:
            self.salto += 1
        if self.salto:
            return
        if tag in ('ul', 'ol'):
            self.listas.append([tag, 0])
        elif tag in BLOQUES:
            self.cerrar()
            self.buf, self.tipo = [], tag
        elif tag in ('b', 'strong') and self.buf is not None:
            self.buf.append('**')
        elif tag == 'a' and self.buf is not None:
            h = a.get('href') or ''
            self.href = h if h.startswith('http') or h.startswith('mailto:') else None
            if self.href:
                self.buf.append('[')

    def handle_endtag(self, tag):
        if tag in VACIAS:
            return
        while self.pila:
            t, salta = self.pila.pop()
            if salta:
                self.salto -= 1
            if t == tag:
                break
        if self.salto:
            return
        if tag in ('ul', 'ol') and self.listas:
            self.listas.pop()
        elif tag == self.tipo:
            self.cerrar()
        elif tag in ('b', 'strong') and self.buf is not None:
            self.buf.append('**')
        elif tag in ('span', 'div', 'button') and self.buf is not None:
            self.buf.append(' ')
        elif tag == 'a' and self.buf is not None and self.href:
            self.buf.append(f']({self.href})')
            self.href = None

    def handle_data(self, data):
        if self.salto:
            return
        if self.buf is None:
            if data.strip():          # texto suelto fuera de un bloque
                self.buf, self.tipo = [], 'p'
            else:
                return
        self.buf.append(data)

    def cerrar(self):
        if self.buf is None:
            return
        t = re.sub(r'\s+', ' ', ''.join(self.buf)).strip()
        t = re.sub(r'\s+([.,;:])', r'\1', t)
        t = re.sub(r'\*\*\s*\*\*', '', t)
        t = re.sub(r'\*\*\s+(.*?)\s*\*\*', r'**\1**', t)
        tipo, self.buf, self.tipo = self.tipo, None, None
        if not t:
            return
        if tipo in ('h1', 'h2', 'h3', 'h4'):
            self.salida.append('\n' + '#' * int(tipo[1]) + ' ' + t.replace('**', '') + '\n')
        elif tipo == 'li':
            if self.listas and self.listas[-1][0] == 'ol':
                self.listas[-1][1] += 1
                self.salida.append(f'{self.listas[-1][1]}. {t}')
            else:
                self.salida.append(f'- {t}')
        elif tipo == 'dt':
            self.salida.append(f'\n**{t}**')
        else:
            self.salida.append('\n' + t + '\n')


def main():
    origen = Path(sys.argv[1])
    html = origen.read_text(encoding='utf-8')
    titulo = re.search(r'<title>(.*?)</title>', html, re.S).group(1).strip()
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', html).group(1)
    desc = re.search(r'<meta name="description" content="([^"]+)"', html).group(1)
    fecha = re.search(r'"dateModified":\s*"([^"]+)"', html)
    i = html.find('<header')
    cuerpo = html[i if i >= 0 else html.index('<main'):]
    p = AMd()
    p.feed(cuerpo)
    p.cerrar()
    texto = re.sub(r'\n{3,}', '\n\n', '\n'.join(p.salida)).strip()
    cab = [f'> {desc}', '', f'Página: {canon}']
    if fecha:
        cab.append(f'Actualizada: {fecha.group(1)}')
    cab.append('Empresa: METRIK IA S.A.S., NIT 902.079.601-9, Bogotá, Colombia')
    # el h1 de la pagina ya abre el documento; el <title> queda como primera linea
    md = f'# {titulo}\n\n' + '\n'.join(cab) + '\n\n' + re.sub(r'^# ', '## ', texto, count=1, flags=re.M) + '\n'
    destino = origen.with_suffix('.md')
    destino.write_text(md, encoding='utf-8')
    print(destino, len(md.split()), 'palabras')


if __name__ == '__main__':
    main()
