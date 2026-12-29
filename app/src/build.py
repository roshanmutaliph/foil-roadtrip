#!/usr/bin/env python3
"""Setzt die Seite (index.html im Hauptordner) als eine einzige Datei zusammen: Schriften, Leaflet, Stil, Daten und Code.
Aufruf:  python3 app/src/build.py [Ordner mit node_modules]"""
import base64, pathlib, re, sys
H = pathlib.Path(__file__).parent
N = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.') / 'node_modules'
F = N / '@fontsource-variable'
RNG = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
def font(fam, f, style, w):
    b = base64.b64encode((F / f).read_bytes()).decode()
    return f'@font-face{{font-family:"{fam}";font-style:{style};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format("woff2");unicode-range:{RNG}}}'
fonts = '\n'.join([font('Besley', 'besley/files/besley-latin-wght-normal.woff2', 'normal', '400 900'),
  font('Besley', 'besley/files/besley-latin-wght-italic.woff2', 'italic', '400 900'),
  font('Schibsted Grotesk', 'schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2', 'normal', '400 900')])
L = N / 'leaflet/dist'
lcss = re.sub(r'url\((?!data:)[^)]*\)', 'none', (L / 'leaflet.css').read_text())
rd = lambda n: (H / n).read_text(encoding='utf8')
h = rd('index.src.html')
for k, v in (('/*FONTS*/', fonts), ('/*LEAFLETCSS*/', lcss), ('/*CSS*/', rd('style.css')), ('/*DATA*/', rd('data.json').replace('</', '<\\/')),
             ('/*LEAFLETJS*/', re.sub(r'//# sourceMappingURL.*', '', (L / 'leaflet.js').read_text())), ('/*APP*/', rd('app.js').replace('/*EXTRA*/', rd('flaeche.js') + rd('reise.js') + rd('inland.js') + rd('gebiet.js') + rd('mittelmeer.js') + rd('strecke.js') + rd('schoen.js') + rd('natur.js') + rd('sicher.js') + rd('parken.js') + rd('weg.js') + rd('glas.js'))), ('/*FOTOS*/', rd('fotos.json')), ('/*LAND*/', rd('land.json'))):
    assert h.count(k) == 1, k
    h = h.replace(k, v)
ROOT = H.parent.parent
(ROOT / 'index.html').write_text(h, encoding='utf8')
(ROOT / 'sw.js').write_text(rd('sw.js'), encoding='utf8')
V = ROOT / 'vendor'; V.mkdir(exist_ok=True) # 3D-Karte, wird erst beim Öffnen des 3D-Flugs geladen
G = N / 'maplibre-gl'
(V / 'maplibre-gl.js').write_text(re.sub(r'//# sourceMappingURL.*', '', (G / 'dist/maplibre-gl.js').read_text(encoding='utf8')), encoding='utf8')
for f in ('maplibre-gl.css', ): (V / f).write_bytes((G / 'dist' / f).read_bytes())
(V / 'maplibre-LICENSE.txt').write_bytes((G / 'LICENSE.txt').read_bytes())
print('index.html', len(h.encode()) // 1024, 'KB')
