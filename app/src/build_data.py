#!/usr/bin/env python3
"""Baut app/src/data.json aus ../../data.json (Bestandskarte) und den hier gepflegten Recherche-Ergänzungen.
Aufruf:  python3 app/src/build_data.py   (danach build.py)"""
import json, math, re, pathlib, sys
from urllib.parse import quote
sys.path.insert(0, str(pathlib.Path(__file__).parent)); sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).parent
D = json.load(open(HERE.parent.parent / 'data.json', encoding='utf8'))
CHK = '2026-12-25'

def g(la, lo, pid=None):
    return f'https://www.google.com/maps/search/?api=1&query={la}%2C{lo}' + (f'&query_place_id={pid}' if pid else '')
def km(a, b, c, d):
    p = math.pi / 180
    h = math.sin((c-a)*p/2)**2 + math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2
    return 12742 * math.asin(math.sqrt(h))
def dom(u): return re.sub(r'^https?://(www\.)?([^/]+).*', r'\2', u) if u else ''

# ---------------------------------------------------------------- Regionen (dynamisch wählbar)
REG = [
 dict(id='ma-i', n='Marokko, Inland', s='Marokko innen', st=[], when='Frühling', c='MA', hubs=[['Fès',34.0642,-4.9728],['Merzouga',31.0802,-4.0134],['Tinghir',31.5188,-5.5279],['Taroudant',30.4693,-8.8828]]),
 dict(id='ma-s', n='Marokko, Südküste', s='Marokko Süd', st=[2], when='Später Frühling', c='MA'),
 dict(id='ma-n', n='Marokko, Nordküste', s='Marokko Nord', st=[3,4], when='Später Frühling', c='MA'),
 dict(id='ma-d', n='Dakhla, Westsahara', s='Dakhla', st=[1], when='Zusatz', c='MA', note='Das Auswärtige Amt rät von Reisen in die Westsahara dringend ab. Abseits befestigter Straßen besteht Minengefahr.'),
 dict(id='es-a', n='Andalusien', s='Andalusien', st=[5,6], when='Frühsommer', c='ES'),
 dict(id='pt-s', n='Algarve und Alentejo', s='Algarve', st=[7,8], when='Frühsommer bis Sommer', c='PT'),
 dict(id='pt-n', n='Lissabon bis Minho', s='Portugal Nord', st=[9,10,11], when='Sommer', c='PT'),
 dict(id='ga', n='Galicien', s='Galicien', st=[12,13,14], when='Hochsommer', c='ES'),
 dict(id='med', n='Mittelmeer', s='Mittelmeer', st=[15,16,17,18], when='Früher Frühling', c='FR'),
]
ST2REG = {s: r['id'] for r in REG for s in r['st']}

# ---------------------------------------------------------------- Saison je Etappe: aus dem Feld "best" der Etappe übertragen
def rng(a, b): return [(m-1) % 12 + 1 for m in range(a, b+1 if b >= a else b+13)]
SEAS = {1:(rng(10,3),rng(4,9)),2:(rng(11,3),rng(3,6)),3:(rng(10,3),rng(4,9)),4:(rng(10,4),None),5:(rng(9,2),rng(1,12)),
 6:(None,rng(3,10)),7:(rng(11,3),rng(4,10)),8:([3,4,5,9,10,11],[3,4,5,9,10,11]),9:([3,4,5,9,10,11],rng(3,10)),10:(rng(9,5),None),
 11:(rng(9,4),rng(4,10)),12:(None,rng(4,9)),13:([6,7,8],None),14:(rng(1,12),None),15:([3,4,5,9,10,11],rng(1,12)),
 16:(rng(9,5),rng(4,10)),17:(rng(9,2),rng(4,9)),18:(rng(11,3),rng(4,10))}
def seas(ms):
    if not ms: return None
    return [3 if m in ms else 2 if (m % 12 + 1) in ms or ((m-2) % 12 + 1) in ms else 1 for m in range(1, 13)]

# ---------------------------------------------------------------- Wassertemperatur: Monatsmittel, NOAA-Satellit
NO = 'NOAA-Satellitendaten, Mittel 2011–2025'
TEMP = {
 'agadir': dict(n='Agadir', t=[17.1,16.5,16.8,17.6,18.2,19.1,20.1,20.8,20.7,20.3,18.8,17.7], b=NO, u='https://www.seatemperatu.re/africa/morocco/agadir/when.html'),
 'tarifa': dict(n='Tarifa', t=[16.7,16.0,15.9,16.5,17.7,19.6,21.3,22.0,21.2,20.1,18.8,17.6], b='NOAA OISST, Mittel 1991–2020', u='https://nomadreef.com/en/destinations/tarifa-kitesurfing'),
 'peniche': dict(n='Peniche', t=[14.7,14.1,14.1,15.0,16.0,17.2,17.7,18.0,18.1,17.8,16.8,15.4], b=NO, u='https://www.seatemperatu.re/europe/portugal/peniche/when.html'),
 'coruna': dict(n='A Coruña', t=[13.4,12.9,12.9,13.5,14.7,16.1,17.1,17.7,16.9,15.9,15.1,14.0], b=NO, u='https://www.seatemperatu.re/europe/spain/a-coruna/when.html'),
}
ST2T = {2:'agadir',3:'agadir',5:'tarifa',6:'tarifa',8:'peniche',9:'peniche',10:'peniche',11:'peniche',12:'coruna',13:'coruna',14:'coruna'}

# ---------------------------------------------------------------- Swell-Fenster (m) und Tide, von Hand aus "Läuft bei" übertragen
# Tide: a alle, l niedrig, m mittel, h hoch, r auflaufend, nh nicht hoch
SW = {'Arish':(.3,3,'r'),'Oum Lbouir (Foum Labouir)':(1,3,'a'),"Pointe de l'Or":(.4,1.5,'r'),'Imsouane, The Bay':(1,3,'lm'),'Banana Point, Aourir':(None,None,'a'),
 'Aghroud, Imi Ouaddar':(.4,1.5,'nh'),"Devil's Rock, Tamraght":(.4,2,'m'),'Tamri':(.6,4,'a'),'Sidi Ifni, Legzira, Mirleft':(None,None,'mh'),'Aglou Plage':(None,3,'m'),
 'Bouznika':(None,None,'lm'),'Mehdia bei Kenitra':(.6,4,'a'),'Moulay Bousselham':(1,2.5,'mh'),'Caños de Meca':(1,None,'lm'),'El Palmar':(.5,1.5,'m'),
 'Meia Praia, Lagos':(1,2,'mh'),'Meia Praia als Wellenspot':(1,2,'mh'),'Tonel, Sagres':(1,3,'lm'),'Vila Nova de Milfontes':(.6,3,'a'),'São Torpes, Sines':(1,3,'a'),
 'Praia do Malhão':(1,2,'a'),'Costa da Caparica':(.6,2.5,'nh'),'Guincho, Cascais':(.6,3,'a'),'Foz do Lizandro, Ericeira':(1,3,'a'),'Buarcos, Figueira da Foz':(1.5,4,'a'),
 'Baleal, Peniche':(1,3,None),'Santa Cruz':(.6,2,None),'Praia do Cabedelo, Viana do Castelo':(1,2.5,'lm'),'Moledo':(1,2,'l'),'A Lanzada':(.6,2.5,None),
 'Praia de Aguieira, Porto do Son':(2.5,5,'lm'),'Nemiña, Muxía':(.6,3,'lm'),'Razo, Carballo':(1,2.5,'mh'),'Ponte Pedrido, Ría de Betanzos':(4,8,None),
 'Bastiagueiro, Oleiros':(.6,2.5,'a'),'Doniños, Ferrol':(.6,3,'a'),'Vilarrube, Valdoviño':(1.5,2,'l'),
 'Viveiro – Covas / Esteiro':(2.5,6,None)}
# Quellen der Prone-Recherche vom 03.12.2026: nur Namen, ohne Direktlink gespeichert
PR = {'Lagune von PK25 bis Dune Blanche':[], 'Fisterra und Carnota':['verplayas','mundo-r'],'Pantín und A Frouxeira':['verplayas','turismo.gal'],'Sidi Kaouki / Cap Sim „La Couronne“':['The Surf Atlas','kiteforum','adekua'],
 'Legzira':['The Surf Atlas'],'Sidi Ifni':['surf-report','The Surf Atlas'],'São Martinho do Porto (+Foz do Arelho)':['towtrips.com','thekitesurflodge'],'Areia Branca':['surfholidays'],
 'Costa da Caparica – CDS/Fonte da Telha':['The Surf Atlas','surfincaparica','passarokite'],'Amado':['Fliteboard'],'Nigrán – América/Panxón':['verplayas','spain.info'],'Muros – Area Maior (Louro)':['surfmarket'],
 'Ferrol – San Xurxo/Fragata/Ponzos':['surfmarket','planomato'],'Valdoviño – Frouxeira (Pantín meiden)':['verplayas','turismo.gal'],'Viveiro – Covas / Esteiro':['surfmarket','verplayas'],
 'Mehdia bei Kenitra':['The Surf Atlas','surf-forecast'],'Bouznika':['The Surf Atlas','Surfnerd','Le360'],'Doniños, Ferrol':['turismo.gal','surfmarket'],'Razo, Carballo':['turismo.gal','surfmarket'],'A Lanzada':['surfmarket'],
 'Downwinder Caparica bis Lagoa de Albufeira':['TotalSUP'],'Downwinder Los Lances bis Bolonia':['Kitefun Tarifa'],'Downwinder aus der Bucht zum zweiten Strand':['race.downwind.app']}
NAMED = {'WannaSurf':'https://www.wannasurf.com/','Surfnerd':'https://surfnerd.com/','Sun Trails':None,'Figaro Nautisme':None,'Mordu':None,'Surfing Figueira':None,'Visit Portugal':None,'Pestana':None}

# ---------------------------------------------------------------- Korrekturen aus der Prüfung vom 25.12.2026
JUNTA='https://www.juntadeandalucia.es/medioambiente/portal/web/ventanadelvisitante/detalle-buscador-mapa/-/asset_publisher/Jlbxh2qB3NwR/content/playa-de-los-lances/255035'
NOMAD='https://nomadreef.com/en/destinations/tarifa-kitesurfing'
FIX = {
 'La Charca, Lagune an Los Lances': dict(cats=['warn'], txt='Lagune im Schutzgebiet der Playa de los Lances. Wassersport ist hier verboten.', warn='Naturparkregeln und Strandordnung verbieten Kite, Surf, Windsurf und Paddeln in der Lagune und auf dem Strandstreifen davor. 2026 wurden Bußgelder bis 3.000 € gemeldet.',
   src=[JUNTA, NOMAD, 'https://ciudaddetarifaalminuto.com/articulo/actualidad-tarifa/multas-de-hasta-3-000-euros-por-hacer-kite-en-la-laguna-de-los-lances/'],
   conflict='Eine lokale Kiteschule beschreibt die Lagune als sehr guten Spot. Behörde und Strandordnung verbieten die Nutzung; die Behörde zählt.'),
 'Los Lances Norte': dict(src=[NOMAD], rule='Kite: Karte Level III und Haftpflicht Pflicht. In den Schulzonen kein freies Fahren. Für Wingfoil gibt es keinen eigenen Artikel; es gelten die allgemeinen Küstenregeln.'),
 'Valdevaqueros': dict(src=[NOMAD], rule='Kite: Karte Level III und Haftpflicht Pflicht. In den Schulzonen kein freies Fahren. Badesaison 15. Juni bis 15. September.'),
}

from duenung import DU, NIE
spots = []
for i, it in enumerate([x for x in D['items'] if x['k'] == 'spot']):
    if it['cats'] == ['fd']: continue  # nur Verleih oder Schule, kein Wellenspot
    L = it['locs'][0]; F = FIX.get(it['name'], {})
    cats = F.get('cats', it['cats']); txt = F.get('txt', it['txt']); warn = F.get('warn', it.get('warn') or '')
    blob = ' '.join([it['name'], txt, warn])
    sp = []
    if 'warn' not in cats:
        if 'prone' in cats: sp.append('foil')
        if 'wave' in cats: sp.append('wave')
        if 'wing' in cats: sp.append('wing')
        if ('wing' in cats or 'learn' in cats) and re.search(r'kit(e|er|ing)', blob, re.I): sp.append('kite')
        if 'learn' in cats: sp.append('learn')
    w = it.get('wave') or {}
    ground = []
    G = ' '.join([txt, w.get('char', ''), (it.get('rate') or {}).get('core', '')])
    for k, pat in (('Sand', r'[Ss]and|Beachbreak'), ('Fels', r'[Ff]els|[Kk]lippe'), ('Riff', r'[Rr]iff'), ('Seeigel', r'Seeigel'), ('Flachwasser', r'[Ff]lachwasser|stehtief|hüfttief|Lagune|Étang')):
        if re.search(pat, G + ' ' + warn if k in ('Seeigel', 'Fels') else G): ground.append(k)
    src = []
    def add(t, u):
        if not any(s['t'] == t for s in src): src.append({'t': t, 'u': u} if u else {'t': t})
    if it.get('src') and not (F.get('cats')): add(dom(it['src']), it['src'])
    for u in F.get('src', []): add(dom(u), u)
    du = DU.get(it['name'])
    for u in (du or {}).get('src', []): add(dom(u), u)
    for n, u in NAMED.items():
        key = re.sub('[^a-z]', '', n.lower())
        if n in json.dumps(w, ensure_ascii=False) + txt and not any(key in re.sub('[^a-z]', '', x['t'].lower()) for x in src): add(n, u)
    for n in PR.get(it['name'], []):
        if not any(re.sub('[^a-z]','',n.lower())[:9] in re.sub('[^a-z]','',x['t'].lower()) for x in src): add(n, None)
    sw = SW.get(it['name'], (None, None, None))
    o = dict(id=f's{i}', st=it['st'], reg=ST2REG[it['st']], n=it['name'], la=L['la'], lo=L['lo'], ex=bool(L.get('ex')), g=L['g'], sp=sp,
             txt=txt, warn=warn, src=src, ver=len(src) >= 2, chk='2026-12-29' if du else CHK if (it['st'] >= 15 or it.get('fd') or F) else '2026-12-04')
    if L.get('or') is not None: o['or'] = L['or']
    # Geschützte Bucht: für Wellenspots 'shel' (braucht mehr Dünung), sonst 'flat' (Flachwasser)
    if L.get('ol'): o['shel' if ('prone' in cats or 'wave' in cats) else 'flat'] = 1
    if it['name'].startswith('Meia Praia'): o['sdr'] = [115, 215]  # Quelle: Swell aus S bis SO
    if L.get('oru'): o['oru'] = 1
    if 'warn' in cats: o['no'] = 1
    if it['name'].startswith('Downwinder'): o['dw'] = 1
    o['lvl'] = 'e' if 'learn' in sp else 'x' if re.search(r'[Kk]önner|[Ee]rfahrene|[Ff]ortgeschritten|[Nn]ichts für (Anfänger|Einsteiger)|[Kk]ein Einsteiger', txt+' '+warn+' '+w.get('char','')) else 'm'
    if ground: o['ground'] = ground
    if w: o['wave'] = {k: w[k] for k in ('len', 'char', 'runs', 'crowd') if w.get(k)}
    if sw[0] is not None or sw[1] is not None: o['sw'] = [sw[0], sw[1]]
    if sw[2]: o['td'] = sw[2]
    if du: o['du'] = dict({k: v for k, v in du.items() if k != 'src'}, r=list(DU).index(it['name']), **({'nie': 1} if it['name'] in NIE else {}))
    if it.get('rate'): o['rate'] = [it['rate']['p'], it['rate']['fd'], it['rate']['ev']]
    if F.get('rule'): o['rule'] = F['rule']
    if F.get('conflict'): o['conflict'] = F['conflict']
    if len(it['locs']) > 1: o['more'] = [dict(lab=x['lab'], g=x['g']) for x in it['locs'][1:]]
    spots.append(o)

assert not set(DU) - {s['n'] for s in spots}, set(DU) - {s['n'] for s in spots}

# ---------------------------------------------------------------- Orte: Bestand (Marokko) mit Kategorie, bester Tageszeit, Dauer (geschätzt)
# Kategorie: g Architektur und Verstecktes, f Essen und Märkte, s Sonnenuntergang, w Viertel und Kultur, r Schlechtwetter/kein Wind
META = {'Place Seffarine':('w','früh',30),'Fondouk Nejjarine':('gr','vormittags',45),'Andalusisches Viertel':('w','nachmittags',60),'Mellah und Synagoge Aben Danan':('wr','vormittags',60),
'Altstadt von Sefrou':('w','vormittags',90),'Höhlenhäuser von Bhalil':('g','nachmittags',60),'Zedernwald Cèdre Gouraud':('g','vormittags',60),"Kloster Notre-Dame de l'Atlas":('gr','vormittags',45),
'Aussicht über das Ziz-Tal':('s','abends',20),'Lehmdörfer bei Aoufous':('g','abends',60),'Sijilmassa':('g','früh',60),'Mausoleum Moulay Ali Cherif':('g','vormittags',30),'Ksar Oulad Abdelhalim':('g','nachmittags',45),
'Dünen des Erg Chebbi':('s','abends',90),'Gnawa-Dorf Khamlia':('wr','nachmittags',60),'Khettaras bei Jorf':('gr','vormittags',45),'Ksar El Khorbat mit Oasenmuseum':('gr','nachmittags',90),'Ikelane-Moschee in Afanour':('gr','vormittags',60),
'Alter Ksar von Tinghir':('w','nachmittags',60),'Todra-Schlucht':('g','früh',90),'Dadès-Schlucht':('gs','nachmittags',120),'Dolchschmiede Azlag':('gr','vormittags',45),'Kasbah Amridil und Palmenhain':('gr','nachmittags',120),
'Oase Fint':('g','nachmittags',90),'Ksar Aït Ben Haddou':('gs','früh',120),'Tamdaght im Ounila-Tal':('g','nachmittags',60),'Palast der Glaoui in Telouet':('gr','vormittags',60),'Teppiche in Taznakht':('wr','vormittags',45),
'Safran-Kooperative Souktana':('fr','nachmittags',45),'Souks an der Place Assarag':('wf','vormittags',90),'Stadtmauer und Bab Targhount':('gs','abends',45),'Oase Tioute':('gs','nachmittags',90),'Berberhaus-Museum Oumesnat':('gr','vormittags',60),
'Bemalte Felsen':('gs','abends',60),'Aït-Mansour-Schlucht':('g','vormittags',120),'Speicherburg Inoumar':('gr','vormittags',90),'Speicherburg Imchguiguiln':('g','vormittags',60),'Speicherburg Ikounka':('g','vormittags',45),
'Speicherburg Tasguent':('g','vormittags',60),'Speicherdorf Tizourgane':('gs','nachmittags',30),'Museum des Wiederaufbaus':('gr','vormittags',60),'Hauptpost von Zevaco':('g','jederzeit',15),'Medina und Place El Hedim':('w','abends',90),
'Römerstadt Volubilis':('g','früh',120),'Blaue Altstadt':('w','früh',120),'Medina von Tétouan':('w','vormittags',120),'Kasbah und Museum':('gr','nachmittags',75),'Cap Spartel':('s','abends',45),'Medina von Asilah':('ws','abends',90),
'Kasbah des Oudaïas':('ws','abends',75),'Hassan-Turm':('g','vormittags',45),'Moschee Hassan II.':('gr','vormittags',75),'Portugiesische Altstadt':('g','nachmittags',75),'Töpferviertel':('gr','vormittags',60),'Hafen und Skala':('gs','abends',60),
'Paradise Valley':('g','vormittags',150),'Crocoparc':('r','nachmittags',90),'Agadir Oufella':('s','abends',60),'Nationalpark Souss-Massa':('g','früh',150),'Altstadt der Silberschmiede':('w','nachmittags',75),'Felsbogen von Legzira':('s','abends',90),'Spanisches Viertel':('gs','abends',60)}
def regof(p):
    if p.get('st') in ST2REG: return ST2REG[p['st']]
    return 'ma-i'
pois = []
for i, p in enumerate(D['pois']):
    if p['k'] not in ('sg', 'mkt'): continue
    if p['k'] == 'mkt': c, b, d = 'fw', 'früh', 75
    else: c, b, d = META[p['n']]
    f = dict((x[0], x[1]) for x in p.get('f', []))
    h = f.pop('Offen', None) or f.pop('Führungen', None); pr = f.pop('Eintritt', None) or f.pop('Synagoge', None)
    extra = '; '.join(f'{k}: {v}' for k, v in f.items())
    src = [{'t': 'Google Maps', 'u': p['g']}] + ([{'t': p.get('ul') or dom(p['u']), 'u': p['u']}] if p.get('u') else [])
    o = dict(id=f'p{i}', n=p['n'], hub=p['pl'], reg=regof(p), la=p['la'], lo=p['lo'], g=p['g'], c=c, why=p['t'], best=b, dur=d, src=src, ver=len(src) > 1, chk=CHK)
    if p.get('w'): o['tip'] = p['w']
    if h: o['h'] = h
    if pr: o['pr'] = pr
    if extra: o['x'] = extra
    if p.get('d'): o['d'] = p['d']
    if p.get('l'): o['off'] = 1
    if p.get('ap'): o['ap'] = 1
    if p.get('tel'): o['tel'] = p['tel']
    pois.append(o)

# ---------------------------------------------------------------- Orte: neu recherchiert am 25.12.2026
def P(n, hub, reg, la, lo, pid, c, why, best, dur, tip=None, h=None, pr=None, u=(), off=1, conflict=None):
    src = [{'t': 'Google Maps', 'u': g(la, lo, pid)}] + [{'t': dom(x), 'u': x} for x in u]
    o = dict(id=f'n{len([x for x in pois if x["id"][0]=="n"])}', n=n, hub=hub, reg=reg, la=round(la, 5), lo=round(lo, 5), g=g(la, lo, pid), c=c, why=why, best=best, dur=dur, src=src, ver=len(src) > 1, chk=CHK)
    for k, v in (('tip', tip), ('h', h), ('pr', pr), ('off', off), ('conflict', conflict)):
        if v: o[k] = v
    pois.append(o)
# Agadir
P('Garten Jardim de Olhão','Agadir','ma-s',30.424631,-9.5969085,'ChIJX7NmCfO2sw0Rr1Wlsx2vjoI','gr','Kleiner, schattiger Garten mitten in der Neustadt, benannt nach der portugiesischen Partnerstadt Olhão. Ruhig, gepflegt und mit kleinem Spielplatz.','nachmittags',30,'Gut mit der Hauptpost und dem Museum des Wiederaufbaus zu verbinden, alles zu Fuß.','Mi–Mo 8–22 Uhr, Dienstag zu','frei laut Besuchern')
P('Kunstmuseum Agadir','Agadir','ma-s',30.4159487,-9.597026,'ChIJz-iBm_C2sw0R_4aLMtjBcYg','gr','Zeitgenössische marokkanische Kunst neben Teppichen und Schmuck der Amazigh, in einem hellen, modernen Haus. In einer Stunde gut zu schaffen.','nachmittags',60,None,'Mi–Mo 10–18 Uhr, Dienstag zu','40 DH laut Besuchern')
P('Medina von Coco Polizzi','Agadir','ma-s',30.3786686,-9.5723128,'ChIJbYdvHJS3sw0Rx3GmMBc1Ntw','gr','Nachgebaute Medina mit Steinbögen, Höfen und Werkstätten. Keine echte Altstadt, aber ruhig und ohne Kaufdruck wie im großen Souk.','vormittags',75,'Die Waren kosten laut Besuchern mehr als im Souk El Had.','täglich 9–18 Uhr','40 DH laut Besuchern')
P('Pescaino in Anza','Agadir','ma-s',30.4473244,-9.655485,'ChIJn_EPNp6zsw0RWdh7GxI3XKQ','f','Einfaches Fischlokal nahe dem Surfstrand von Anza: Ihr sucht den Fisch an der Theke aus, er kommt gegrillt oder frittiert auf den Tisch.','abends',60,'Es gibt keine Karte: Preis vor dem Bestellen klären. Besucher loben den Fisch und kritisieren die Sauberkeit.','täglich ab 12 Uhr, Fr ab 13:15 Uhr')
# Essaouira
P('Bayt Dakira, Haus der Erinnerung','Essaouira','ma-n',31.5134084,-9.7710272,'ChIJHYQK2iabrQ0RP08ndoU_ENM','gwr','Museum und restaurierte Synagoge Simon Attias im alten jüdischen Viertel. Im 19. Jahrhundert waren die meisten Bewohner Essaouiras jüdisch; hier wird das Zusammenleben erzählt.','vormittags',60,'Texte fast nur auf Arabisch und Französisch: Übersetzer-App bereithalten.','täglich 9–19:30 Uhr','frei laut Nomado',['https://en.wikipedia.org/wiki/Bayt_Dakira','https://telquel.ma/2020/01/20/a-essaouira-juifs-et-musulmans-celebrent-une-histoire-commune_1665690','https://fr.le360.ma/culture/de-slat-attia-a-bayt-dakira-une-histoire-damour-de-foi-et-de-memoire-judeo-marocaine_GTBL3F3INJA77HL2NC5RZUKDOY/'])
P('Galerie La Kasbah','Essaouira','ma-n',31.5128497,-9.7710317,'ChIJqXigV8ybrQ0RrzxqOLM3nWg','gr','Altes Riad voller Bilder und Skulpturen örtlicher Künstler, bis hinauf auf die Dachterrasse. Schauen ist erwünscht, kaufen kein Muss.','nachmittags',45,None,'täglich 9–21 Uhr','frei laut Besuchern')
P('Fischmarkt im Souk Jdid','Essaouira','ma-n',31.5144996,-9.768163,'ChIJwyrwM82brQ0RVeK3p1_4Dqc','f','Fisch an der Halle kaufen, nebenan grillen lassen, auf dem Dach mit Blick über die Medina essen.','mittags',60,'Mehrere Besucher wurden stark überteuert abgerechnet: Fisch wiegen lassen und Zubereitungspreis (rund 10 DH pro Person) vorher festmachen.','täglich 8–20 Uhr')
P('Ruine Borj El Baroud','Essaouira','ma-n',31.4890154,-9.7757003,'ChIJWZ_e566brQ0Ro2o1h3lQHo8','gs','Vom Meer zerlegter Wachturm am Südende der Bucht, dahinter Dünen. Der Strandspaziergang aus der Stadt gehört dazu.','abends',120,'Bei Niedrigwasser gehen. Nachmittags bläst der Sand oft kräftig.')
# Rabat, Salé
P('Medersa der Meriniden','Salé','ma-n',34.0398419,-6.8272938,'ChIJZWvv8PBrpw0RxD9r8E5LDWA','gr','Koranschule von 1341 auf der ruhigen Seite des Flusses, klein und dicht mit Stuck, Fliesen und Zedernholz geschmückt.','vormittags',45,'Mit dem Boot aus Rabat übersetzen: Der Blick auf die Kasbah ist die halbe Miete.','täglich 9:30–16:30 Uhr','rund 80 DH laut einem Besucher')
P('Töpferdorf Oulja','Salé','ma-n',34.0717474,-6.7873095,'ChIJyy43yslrpw0R3mlTPRVUkeQ','gr','Werkstätten für Keramik, Holz und Flechtarbeit, in denen ihr beim Arbeiten zuschauen könnt.','vormittags',75,'Zurzeit in einer Übergangsanlage, solange der neue Bau entsteht.','täglich 9–19 Uhr')
# Cádiz und Tarifa
BAR='https://www.barcelo.com/guia-turismo/es/espana/cadiz/que-ver/yacimiento-arqueologico-gadir/'
P('Phönizische Stadt Gadir','Cádiz','es-a',36.5320474,-6.2977598,'ChIJt7B_pmHRDQ0Rf2fZYhycuQM','gr','Neun Meter unter einem Puppentheater liegen Straßen und Häuser aus der Zeit der Phönizier, fast 3.000 Jahre alt. Der Zugang führt über Stege und Glasböden.','vormittags',60,'Platz vorab reservieren, die Gruppen sind klein.','Mo–Mi 9:45–17, Do 9:45–13, Sa und So 9:45–17 Uhr, Freitag zu','frei',[BAR,'https://www.spain.info/es/lugares-interes/yacimiento-gadir/','https://www.diariobahiadecadiz.com/bahia/el-yacimiento-gadir-ajusta-su-horario-al-visitante'],conflict='Eine Besucherin nennt die Google-Zeiten falsch, die Lokalzeitung meldet eine Umstellung. Vorher auf der Stadtseite prüfen.')
P('Mercado Central','Cádiz','es-a',36.5307447,-6.2981365,'ChIJty2MNGDRDQ0ROQaizhsgkps','fr','Vormittags Fischhalle für die ganze Stadt, mittags essen Einheimische an den Ständen rundum.','mittags',60,'Fisch gibt es vor allem vormittags; die Essstände haben länger auf.','Mo–Sa ab 9 Uhr, So ab 12 Uhr')
P('El Freidor del Mercado','Cádiz','es-a',36.5300333,-6.2984288,'ChIJY0EuScvRDQ0RDHl35GeYi3I','f','Frittierter Fisch in der Papiertüte, direkt am Markt.','mittags',30,None,'Di–Sa mittags und abends, So und Mo zu',conflict='Google zeigt sonntags geschlossen, eine Besucherin beschreibt Sonntagsbetrieb.')
P('Hospital de Mujeres','Cádiz','es-a',36.531579,-6.2995722,'ChIJ72vPRGDRDQ0RyxMbjpKGY6Q','gr','Altes Frauenhospital mit gekacheltem Innenhof und barocker Kapelle, von außen kaum zu erkennen.','vormittags',40,'Das bekannte Bild von El Greco war laut einer Besucherin zuletzt nur als Kopie zu sehen.','Mo–Fr 10–16 Uhr','rund 5 €')
P('Barrio de la Viña','Cádiz','es-a',36.5297816,-6.302485,'ChIJ1_Pw5oDRDQ0RNavx2iNnPG4','wf','Altes Fischerviertel hinter dem Stadtstrand. Kleine Bars, in denen ganze Familien essen.','abends',90,'Früh kommen, abends sind die Tische schnell weg.')
P('Steg zum Castillo de San Sebastián','Cádiz','es-a',36.5280143,-6.3152204,'ChIJ3whB-f3TDQ0R_b91UQCmQ9g','gs','Ein langer Damm führt vom Stadtstrand La Caleta aufs Meer hinaus. Der Weg ist schöner als die Festung.','abends',60,'Kaum Windschutz: bei starkem Levante oder Poniente ungemütlich.','täglich 9–20 Uhr','frei')
P('Mirador del Estrecho','Tarifa','es-a',36.0537307,-5.5503836,'ChIJNYXsgBmSDA0RiC2kC39WhQI','sr','Aussicht über die Meerenge auf das Rif, an klaren Tagen zum Greifen nah. Mit dem Wohnmobil gut anzufahren.','abends',25,'Toilette kostet laut Besuchern 1 €.','täglich 9:30–19:30 Uhr',off=0)
# Algarve, Alentejo
P('Markthallen von Olhão','Olhão','pt-s',37.0239708,-7.8409928,'ChIJLQ3g6cRUBQ0R8gPeODfabJ8','fw','Zwei Backsteinhallen mit runden Türmen am Wasser, in denen die Fischerstadt einkauft.','früh',60,'Samstags kommt draußen der Bauernmarkt dazu.','Mo–Fr 7–14, Sa 7–13:30 Uhr')
P('Islamisches Museum Tavira','Tavira','pt-s',37.1258499,-7.6502759,'ChIJu3h35XkDEA0RvkJAocfikUc','gr','Kleines Haus am Hauptplatz mit Funden aus der maurischen Stadt, darunter die berühmte Tonvase von Tavira.','vormittags',40,None,'Di–Sa 10–13 und ab 14 Uhr, So und Mo zu')
P('Ankerfriedhof am Barril-Strand','Tavira','pt-s',37.086768,-7.6613854,'ChIJQxRIXFECEA0RZWFB0Wp7xKg','gs','Dutzende rostige Anker in den Dünen erinnern an die Thunfischfischer, die hier bis zum Ende der Fangstation lebten.','abends',120,'Vom Parkplatz zu Fuß oder mit der Kleinbahn, laut Besuchern 2 € pro Fahrt.')
P('Centro Ciência Viva','Lagos','pt-s',37.1039466,-8.6731962,'ChIJ_dIryM0xGw0RmqLHXV_Z7Fo','r','Mitmach-Museum zur Seefahrt mit schattigem Spielgarten. Auch für Kleinkinder lohnend, sagen Eltern.','vormittags',90,None,'Di–So 10–18 Uhr','12 € für zwei Erwachsene und ein Kind laut Besuchern')
P('Centro de Artes de Sines','Sines','pt-s',37.9566064,-8.8681539,'ChIJc-GolhyVGw0RA2hQA8zE24w','gr','Strenger, heller Steinbau in der Altstadt mit Bibliothek und Ausstellungen, wenige Kilometer von São Torpes.','nachmittags',45,'Zwischen zwei Ausstellungen ist wenig zu sehen: vorher anrufen, +351 269 860 080.',None,'frei laut Besuchern')
# Lissabon und Umland
P('Casa da Cerca','Almada','pt-n',38.6838667,-9.1591435,'ChIJ9_n8Vu40GQ0RJUpSAahj00k','gsr','Altes Herrenhaus mit Kunstzentrum, Garten und Café hoch über dem Tejo. Ganz Lissabon liegt gegenüber.','nachmittags',75,'Der Aufzug zum Ufer war laut einer Besucherin außer Betrieb.','täglich 10:15–17:30 Uhr','frei')
P('Cais do Ginjal','Almada','pt-n',38.6837997,-9.1630375,'ChIJJasuRSQ1GQ0R_TqhrEv3OaE','gs','Uferweg gegenüber von Lissabon mit Blick auf die Brücke des 25. April. Viele der alten Lagerhäuser wurden 2025 abgerissen.','abends',75,'Kein Geländer am Wasser: Kinder an die Hand. Nicht im Dunkeln.',None,'frei',['https://www.timeout.pt/lisboa/pt/noticias/ja-se-pode-voltar-a-passear-no-cais-do-ginjal-080125','https://www.rtp.pt/noticias/pais/passear-pelo-cais-do-ginjal-em-almada-voltou-a-ser-possivel-a-partir-de-hoje_n1673249'],conflict='Im April 2025 wegen Einsturzgefahr gesperrt, seit 31. Juli 2025 wieder offen. Vor dem Besuch prüfen, ob neu gebaut wird.')
P('Casa das Histórias Paula Rego','Cascais','pt-n',38.6950163,-9.4242764,'ChIJ5-AfEybEHg0RbTld9js-QwI','gr','Zwei rote Betonpyramiden von Eduardo Souto de Moura, innen die erzählerischen Bilder von Paula Rego.','nachmittags',75,'Guter Plan, wenn Guincho zu stark bläst.','Di–So 10–18 Uhr')
# Oeste, Mitte
P('Festung und Widerstandsmuseum','Peniche','pt-n',39.3540232,-9.3801301,'ChIJ2_SkRAhGHw0RFZPAcTcsEDM','gr','In der Meeresfestung saßen die politischen Gefangenen der Diktatur. Heute erzählt hier ein Nationalmuseum von Widerstand und Freiheit.','vormittags',90,None,'Di–So 10–17:15 Uhr')
P('Museum der Klöppelspitze','Peniche','pt-n',39.3559741,-9.3802357,'ChIJi7vwm-JFHw0RryROQ-MaPl0','gr','Während die Männer fischten, klöppelten die Frauen. Mit etwas Glück seht ihr einer Klöpplerin zu.','vormittags',40,None,'Di–So 10–13 und 14–18 Uhr','frei laut Besuchern')
P('Halbinsel Papôa','Peniche','pt-n',39.3744625,-9.3779531,'ChIJH-8tmfJFHw0RyALC9o4nzv8','s','Kurzer Klippenpfad über zwei kleine Brücken, mit geschichteten Felsen und Blick bis Baleal.','abends',60,'Ungesicherte Kanten: Kleinkinder in die Trage.',off=0)
P('Centro de Artes','Caldas da Rainha','pt-n',39.3987743,-9.1309514,'ChIJV37tTbyzGA0R7E2InFnZ0QA','gr','Mehrere kleine Museen und Ateliers in einem Skulpturengarten, mitten in der Keramikstadt.','nachmittags',90,None,'Di–Fr 9:30–12:30 und 14–17:30, Sa und So 9:30–13 und 14:30–17:30 Uhr')
P('Salzmuseum mit Salinen','Figueira da Foz','pt-n',40.1120271,-8.832919,'ChIJrYodwnBHIg0R72gavS0rRD4','gr','Salz wird hier noch von Hand geerntet. Holzhütten, flache Becken und oft Flamingos.','vormittags',75,'Nur Barzahlung, schmale Sandpiste als Zufahrt.','Mi–Sa 10–13 und 14–16:30 Uhr','wenige Euro laut Besuchern')
P('Schifffahrtsmuseum Ílhavo','Ílhavo','pt-n',40.6043972,-8.6660219,'ChIJHwhsjTG9Iw0RQ2xDNzwFMws','gr','Begehbares Fischerboot in Originalgröße und ein Aquarium voller Kabeljau. Die Geschichte der Männer, die monatelang vor Grönland fischten.','vormittags',90,'Viel Parkplatz vor dem Haus.','Di–Sa 10–13 und 14–18, So 14–18 Uhr')
# Matosinhos
P('Piscina das Marés','Matosinhos','pt-n',41.1927721,-8.7077034,'ChIJ71P8cgBpJA0RdNo7OYUrtpA','g','Meerwasserbecken von Álvaro Siza, 1966 zwischen die Felsen gesetzt. Dunkle Betongänge verstecken das Meer, bis ihr am Becken steht.','früh',120,'Früh da sein: Im Sommer war das Bad schon vor Mittag voll. Es gibt ein eigenes Kinderbecken.','Juni bis September 9–19 Uhr, sonst nur Führungen','etwa 8 bis 13 € je nach Tag und Quelle',['https://www.timeout.pt/porto/pt/coisas-para-fazer/piscina-das-mares','https://www.cm-matosinhos.pt/lazer/piscina-das-mares','https://www.idealista.pt/news/node/64706'],conflict='Preise schwanken je Quelle zwischen 8 und 13 € für Erwachsene.')
P('Markthalle Matosinhos','Matosinhos','pt-n',41.1869301,-8.6930114,'ChIJcVwAHS5vJA0RNgaoQGrNhpQ','fr','Frischer Fisch unten, Gemüse oben. Die Lokale in der Halle braten, was ihr unten kauft.','mittags',60,'Zubereitungspreis vorher erfragen, er kann höher sein als der Fisch.','Mo 7–14, Di–Fr 6:30–18, Sa 6:30–16 Uhr')
P('Siza-Dokumentationszentrum','Matosinhos','pt-n',41.1785057,-8.686898,'ChIJtfX7kDpvJA0Rsi_EbZkPd3c','g','Wohnhaus in der Rua Roberto Ivens, heute Archiv zum Architekten Álvaro Siza.','nachmittags',45,'Öffnungszeiten nicht gefunden: nur nach Rückfrage hinfahren.')
P('Casa de Chá da Boa Nova','Matosinhos','pt-n',41.2029074,-8.7150005,'ChIJsVkuMyVpJA0RepT94kmmVK0','gs','Frühwerk von Siza in den Klippen von Leça. Innen ein teures Sternelokal, von außen für alle sehenswert.','abends',30,'Zum Anschauen reicht der Küstenweg.','Lokal Di–Sa mittags und abends')
# Viana do Castelo
VI=['https://www.cm-viana-castelo.pt/wp-content/uploads/2023/02/brochura-sente-viana.pdf','https://www.visitportugal.com/pt-pt/node/73741']
P('Hospitalschiff Gil Eannes','Viana do Castelo','pt-n',41.6899549,-8.8305484,'ChIJT5vyMS-2JQ0RgLXDiUg_O_s','gr','Das Schiff begleitete die portugiesische Kabeljauflotte. Ihr lauft durch Operationssaal, Küche und Maschinenraum.','vormittags',75,None,'täglich 9:30–18 Uhr','13 € für fünf Personen laut Besuchern',VI)
P('Stadtbibliothek von Siza','Viana do Castelo','pt-n',41.6914695,-8.8268036,'ChIJuT2rty-2JQ0RKoEkxNTaCrI','gr','Weißer Betonbau über dem Fluss Lima, der auf wenigen Stützen zu schweben scheint. Mit Kinderbereich.','nachmittags',40,None,'Mo–Fr 9–19, Sa 10–19 Uhr','frei',VI,conflict='Eine Seite von Visit Portugal vertauscht die Architekten von Bibliothek und Kulturzentrum. Stadt und weitere Quellen: Bibliothek von Siza, Kulturzentrum von Souto de Moura.')
P('Kulturzentrum am Fluss','Viana do Castelo','pt-n',41.6902296,-8.8288455,'ChIJm7vUbS-2JQ0RK6m80h0kdaY','g','Halle von Eduardo Souto de Moura, deren Technik offen nach außen liegt wie bei einer Schiffsmaschine. Daneben die Praça da Liberdade von Fernando Távora.','jederzeit',20,'Innen nur bei Veranstaltungen offen.',None,None,VI)
P('Trachtenmuseum','Viana do Castelo','pt-n',41.6928022,-8.8286524,'ChIJo2DOjC62JQ0RuX8NFPmaQAE','wr','Leinen, Festtrachten und der Goldschmuck des Minho, am Hauptplatz der Altstadt.','vormittags',60,None,'Di–Fr 10–18, Sa und So 10–13 und 15–18 Uhr')
# Galicien
P('Markthalle Pontevedra','Pontevedra','ga',42.4340417,-8.6434201,'ChIJw4Oy0TdxLw0RrOsdnD_mgNE','fr','Fisch und Meeresfrüchte aus der Ría. Die Bar im Obergeschoss brät euren Einkauf.','vormittags',60,None,'Mo–Sa 8–15 Uhr')
P('Museo do Mar de Galicia','Vigo','ga',42.2241134,-8.7701874,'ChIJ72H7Yd1hLw0R-beQTu4gld4','gr','Museum am Wasser, geplant von Aldo Rossi, mit kleinem Aquarium. Guter Regentag mit Kindern.','nachmittags',90,None,'Di–Fr 10–14 und 16–19, Sa und So 11–14 und 17–20 Uhr')
P('Haus und Garten von Man','Camelle','ga',43.1842459,-9.0912582,'ChIJiU7Mx7q2Lg0R_pjvUgk5llU','gr','Der Deutsche Manfred Gnädinger lebte hier jahrzehntelang als Einsiedler und baute am Meer Skulpturen aus Stein und Strandgut. Er starb 2002, kurz nach der Ölpest der Prestige.','vormittags',60,'Den Steingarten am Kai nur von außen ansehen, sonst leidet er weiter.','Mi–So 10:30–14:30 Uhr','1 € laut Besuchern',['https://www.lonelyplanet.com/points-of-interest/museo-xardin-de-man/1484509','https://assets.atlasobscura.com/places/museo-del-aleman','https://www.paxinasgalegas.es/fiestas/museo-man-camari%c3%b1as-18286.html'],conflict='Eine Quelle nennt zusätzlich 15–18 Uhr, Google nur den Vormittag.')
P('Friedhof der Engländer','Camariñas','ga',43.1859199,-9.1699607,'ChIJjYPI5tu1Lg0R8SCMmn1I-jk','g','Kleines Steingeviert an der wildesten Stelle der Todesküste, für die Toten des Schiffbruchs der HMS Serpent.','nachmittags',60,'Zufahrt über eine schlechte Piste: mit dem Transit lieber das letzte Stück laufen.')
P('Kap Touriñán','Muxía','ga',43.053382,-9.2982356,'ChIJ_3mkCGI3KQ0Ra_WTi1VrheE','s','Westlichster Punkt des spanischen Festlands und viel leerer als Fisterra.','abends',60,'Fast immer windig, Jacke mitnehmen.')
P('Leerer Friedhof von César Portela','Fisterra','ga',42.8921541,-9.2662178,'ChIJg9RYghctKQ0RS9MGWyHBCXM','g','14 Betonwürfel am Hang über dem Atlantik, 1998 gebaut und nie benutzt.','nachmittags',30,'Zugewachsen und umstritten: Manche finden ihn großartig, andere trostlos.')
P('Domus','A Coruña','ga',43.3777801,-8.406646,'ChIJMZvJQ3B8Lg0RGXBvMLhuO1w','gr','Mitmach-Museum über den Menschen hinter einer geschwungenen Schieferwand am Meer. Günstig und gut mit Kindern.','vormittags',90,None,'täglich 10–19 Uhr','2 € laut Besuchern')
P('Museum der Schönen Künste','A Coruña','ga',43.3727309,-8.3998829,'ChIJh0XIEnl8Lg0R-9oEq6C5Hhk','gr','Granit, Holz und Glas um die Reste eines Klosters gebaut. Innen Goyas Druckgrafik und frühe Keramik aus Sargadelos.','nachmittags',75,'Keine Klimaanlage: an heißen Tagen früh kommen.','Di–Fr 10–20, Sa 10–14 und 16:30–20, So 10–14 Uhr','frei laut Besuchern')
P('Fundación MOP am Hafen','A Coruña','ga',43.3656634,-8.4021954,'ChIJly-02nh9Lg0RnPQEok43WBQ','gr','Große Fotoausstellungen in umgebauten Hafenhallen. Der Buchladen sitzt in einem alten Tank.','nachmittags',75,'Vorher prüfen, ob gerade eine Ausstellung läuft.','Mo–Fr 10–20, Sa 11–21, So 11–20 Uhr','frei laut Besuchern')
P('Glasgalerien der Marina','A Coruña','ga',43.3695098,-8.399755,'ChIJdUP2cQB9Lg0RTdJex51UaMk','g','Die verglasten Fronten sind eigentlich die Rückseiten der Häuser: Sie ließen Licht herein und hielten den Regen draußen.','abends',30,None,off=0)
P('Skulpturenpark am Herkulesturm','A Coruña','ga',43.3856384,-8.3964585,'ChIJD7Eh8YR9Lg0RlXtDpD2iLWM','sw','Skulpturen zu keltischen und antiken Sagen auf der Wiese um den römischen Leuchtturm.','abends',75,None,None,'frei')
CAN=['https://elespanol.com/quincemil/cultura/20240909/ferrol-convierte-ano-epicentro-arte-urbano-meninas-canido/884661668_0.html','https://upo.es/revistas/index.php/atrio/article/download/6297/6077?inline=1','https://guias-viajar.com/espana/ferrol-ruta-meninas/']
P('Meninas von Canido','Ferrol','ga',43.4821536,-8.2416728,'ChIJ7b6CueV3Lg0RtmGA6NlNz-M','gw','2008 malte Eduardo Hermida aus Protest gegen den Verfall eine Menina nach Velázquez an eine Hauswand. Heute sind es Hunderte, und das Viertel lebt wieder.','nachmittags',90,'Anfang September gibt es ein Fest, bei dem neue Wände bemalt werden.',None,'frei',CAN)
P('Markthalle A Magdalena','Ferrol','ga',43.4815946,-8.2358751,'ChIJi2WMBBF2Lg0RSNC9vnmSc80','f','Fischhalle im schachbrettartigen Stadtviertel A Magdalena.','vormittags',40,'Viele Stände schließen laut Besuchern schon am frühen Nachmittag.','Mo–Fr 8–15, Sa 8–16 Uhr')
P('Castelo de San Felipe','Ferrol','ga',43.4647344,-8.2816554,'ChIJbag6J6d3Lg0R7KfzztKQsjs','gs','Küstenfestung aus dem 16. Jahrhundert an der engsten Stelle der Ría.','nachmittags',90,'Mit dem Transit außen herum anfahren, die Gassen im Dorf sind zu schmal.','täglich 10–18 Uhr laut Google','frei',['https://planomato.com/es/ferrol/p/visitas-guiadas-castillo-san-felipe','https://elespanol.com/quincemil/ferrolterra/20250423/bng-ferrol-comun-piden-convertir-castillo-san-felipe-espacio-memoria-historica/1003743727069_0.html'],conflict='Es laufen Sanierungsarbeiten: Ein Besucher stand vor verschlossenem Tor, 2026 gab es aber Führungen.')

# ---------------------------------------------------------------- Aktivitäten und Stadtinfos (aktivitaeten.py)
from aktivitaeten import A as ACT, C as CITY, KIDS, MORE
for i, a in enumerate(ACT):
    link = g(a['la'], a['lo'], a['pid']) if a['pid'] else 'https://www.google.com/maps/search/?api=1&query=' + quote(a['n'] + ' ' + a['hub'])
    src = [{'t': 'Google Maps', 'u': link}] + [{'t': dom(x), 'u': x} if x.startswith('http') else {'t': x} for x in a.get('u', [])]
    o = dict(id=f'a{i}', act=1, n=a['n'], hub=a['hub'], reg=a['reg'], la=round(a['la'], 5), lo=round(a['lo'], 5), g=link, c='a' + a['c'], why=a['why'], best=a['best'], dur=a['dur'], kid=list(a['kid']), src=src, ver=len(src) > 1, chk=CHK)
    for k in ('how', 'pr', 'buy', 'h', 'tip', 'conflict', 'dq', 'ap'):
        if a.get(k): o[k] = a[k]
    pois.append(o)
# ---------------------------------------------------------------- Landesinneres: neue Stopps, Geschichten, Übernachten (inland.py)
import inland as IN
import strecke as ST
for a in IN.STOPS:
    link = g(a['la'], a['lo'], a['pid']) if a['pid'] else f"https://www.google.com/maps/search/?api=1&query={a['la']},{a['lo']}"
    src = ([{'t': 'Google Maps', 'u': link}] if a['pid'] else []) + [{'t': dom(x), 'u': x} for x in a.get('u', [])]
    o = dict(id=f'n{len([x for x in pois if x["id"][0]=="n"])}', n=a['n'], hub=a['hub'], reg='ma-i', la=round(a['la'], 5), lo=round(a['lo'], 5), g=link, c=a['c'], why=a['why'], best=a['best'], dur=a['dur'], kid=list(a['kid']), src=src, ver=len(src) > 1, chk=IN.CHK, off=1, neu=1)
    for k in ('tip', 'h', 'pr', 'ap'):
        if a.get(k): o[k] = a[k]
    pois.append(o)
# ---------------------------------------------------------------- Naturausflüge und kleine Wanderungen (natur.py)
import natur as NA
for i, a in enumerate(NA.A):
    link = g(a['la'], a['lo'], a['pid']) if a['pid'] else f"https://www.google.com/maps/search/?api=1&query={a['la']},{a['lo']}"
    src = ([{'t': 'Google Maps', 'u': link}] if a['pid'] else []) + [{'t': dom(x), 'u': x} for x in a['u']]
    o = dict(id=f'nw{i}', act=1, nat=1, et=a['et'], n=a['n'], hub=a['hub'], reg=a['reg'], la=round(a['la'], 5), lo=round(a['lo'], 5), g=link, c='a' + a['c'], why=a['why'], how=a['how'], best=a['best'], dur=a['dur'], kid=list(a['kid']), src=src, ver=len(src) > 1, chk=IN.CHK)
    for k in ('weg', 'tip', 'pr', 'conflict'):
        if a[k]: o[k] = a[k]
    if o['kid'][0] == 2: o['c'] += 'k'
    pois.append(o)
# ---------------------------------------------------------------- Mittelmeer und Kleinkind-Orte (mittelmeer.py)
import mittelmeer as MI
MCHK = '2026-12-29'
for a in MI.O:
    link = 'https://www.google.com/maps/search/?api=1&query=' + quote(a['q'])
    src = [{'t': 'Google Maps', 'u': link}] + [{'t': dom(x), 'u': x} if x.startswith('http') else {'t': x} for x in a['u']]
    c = a['c'] + ('' if a['kid'][0] != 2 or 'k' in a['c'] else 'k')
    o = dict(id='m_' + a['k'], et=a['et'], n=a['n'], hub=a['hub'], reg=a.get('reg', 'med'), la=round(a['la'], 5), lo=round(a['lo'], 5), g=link, c=c, why=a['why'], how=a['how'], best=a['best'], dur=a['dur'], kid=list(a['kid']), src=src, ver=len(src) > 1, chk=MCHK, mm=1)
    for k in ('weg', 'tip', 'pr', 'h', 'conflict', 'hg', 'gp', 'kt', 'ap'):
        if a[k]: o[k] = a[k]
    if 'n' in a['c']: o['nat'] = 1
    if a['kt'] or 'n' in a['c']: o['act'] = 1; o['c'] = 'a' + c
    pois.append(o)
# ---------------------------------------------------------------- Sehenswerte Strecken im Hohen Atlas (schoen.py)
import schoen as SW
for a in SW.ORTE:
    link = 'https://www.google.com/maps/search/?api=1&query=' + (quote(a['n'] + ' Marokko') if a['ap'] else f"{a['la']},{a['lo']}")
    o = dict(id='sw_' + a['k'], act=1, nat=1, n=a['n'], hub=a['hub'], reg='ma-i', la=a['la'], lo=a['lo'], g=link, c='a' + a['c'] + ('k' if a['kid'][0] == 2 else ''), why=a['why'], how=a['how'], best=a['best'], dur=a['dur'], kid=list(a['kid']), src=[{'t': dom(x), 'u': x} for x in a['u']], ver=len(a['u']) > 1, chk=SW.CHK, off=1, neu=1)
    if a['c'] == 'g': del o['nat'], o['act']; o['c'] = o['c'][1:]
    for k in ('tip', 'pr', 'ap', 'et'):
        if a[k]: o[k] = a[k]
    pois.append(o)
assert not set(MI.KT) - {p['n'] for p in pois}, set(MI.KT) - {p['n'] for p in pois}
for p in pois:
    if p['n'] in MI.KT: p['kt'] = MI.KT[p['n']]
CITY.update(MI.C)
assert not set(NA.NATUR_ALT) - {p['n'] for p in pois}, set(NA.NATUR_ALT) - {p['n'] for p in pois}
for p in pois:
    if p['n'] in NA.NATUR_ALT: p['nat'] = 1; p['et'] = NA.NATUR_ALT[p['n']]; p['c'] += 'n'
for p in pois:
    if p['n'] in KIDS: p['kid'] = list(KIDS[p['n']]); p['c'] += '' if 'k' in p['c'] else 'k'
    m = MORE.get(p['n'])
    if m:
        for k in ('tip', 'conflict'):
            if m.get(k): p[k] = m[k]
        p['src'] += [{'t': dom(x), 'u': x} for x in m.get('u', [])]; p['ver'] = len(p['src']) > 1
HUBS = {p['hub'] for p in pois}
assert not set(CITY) - HUBS, set(CITY) - HUBS
assert not {n for n in list(KIDS) + list(MORE)} - {p['n'] for p in pois}

# ---------------------------------------------------------------- Mikro-Routen
by = {}
for p in pois: by.setdefault(p['n'], p['id'])
R = lambda n, reg, hub, mins, intro, *names: dict(id='r'+str(len(routes)), n=n, reg=reg, hub=hub, min=mins, intro=intro, pts=[by[x] for x in names])
routes = []
for a in [
 ('Werkstätten von Fès','ma-i','Fès',150,'Vom Holzmuseum zu den Kupferschmieden und über den Fluss ins ruhige andalusische Viertel.','Fondouk Nejjarine','Place Seffarine','Andalusisches Viertel'),
 ('Beton und Garten in Agadir','ma-s','Agadir',150,'Die Stadt nach dem Erdbeben: Museum, Garten, Post und Kunst.','Museum des Wiederaufbaus','Garten Jardim de Olhão','Hauptpost von Zevaco','Kunstmuseum Agadir'),
 ('Essaouira ohne Hauptgasse','ma-n','Essaouira',150,'Kunst, jüdische Geschichte, gegrillter Fisch und Abendlicht am Hafen.','Galerie La Kasbah','Bayt Dakira, Haus der Erinnerung','Fischmarkt im Souk Jdid','Hafen und Skala'),
 ('Cádiz von unten nach draußen','es-a','Cádiz',180,'Erst unter die Stadt, dann über den Markt ins Fischerviertel und zum Sonnenuntergang aufs Meer.','Phönizische Stadt Gadir','Mercado Central','Hospital de Mujeres','Barrio de la Viña','Steg zum Castillo de San Sebastián'),
 ('Viana, Architektur am Fluss','pt-n','Viana do Castelo',150,'Drei große Namen der portugiesischen Architektur auf wenigen hundert Metern.','Hospitalschiff Gil Eannes','Kulturzentrum am Fluss','Stadtbibliothek von Siza','Trachtenmuseum'),
 ('Matosinhos mit Siza','pt-n','Matosinhos',180,'Markthalle, Meerwasserbecken und Teehaus in den Klippen, am besten mit dem Rad.','Markthalle Matosinhos','Piscina das Marés','Casa de Chá da Boa Nova'),
 ('A Coruña bis zum Leuchtturm','ga','A Coruña',210,'Glasfronten, Goya, Domus und Abendlicht am Herkulesturm.','Glasgalerien der Marina','Museum der Schönen Künste','Domus','Skulpturenpark am Herkulesturm'),
] + MI.ROUTEN: routes.append(R(*a))

# ---------------------------------------------------------------- Nähe Spot <-> Ort (Luftlinie)
for p in pois:
    n = sorted(((km(p['la'], p['lo'], s['la'], s['lo']), s['id']) for s in spots if not s.get('no')))[:2]
    n = [[i, round(d, 1)] for d, i in n if d <= 30]
    if n: p['near'] = n
for s in spots:
    n = sorted(((km(s['la'], s['lo'], p['la'], p['lo']), p['id']) for p in pois))[:4]
    n = [[i, round(d, 1)] for d, i in n if d <= 40]
    if n: s['near'] = n

# ---------------------------------------------------------------- Regeln
RULES = {
 'MA': dict(n='Marokko', p=['Für Foil Drive und eFoil wurde keine ausdrückliche Regel gefunden: vor Ort fragen.','Bouznika: im Sommer Verbot für motorisierte Wasserfahrzeuge in der Badezone (Le360, Juli 2026).','Dakhla liegt in der Westsahara; das Auswärtige Amt rät von Reisen dorthin dringend ab.'], q='Le360, mybato.ma, Auswärtiges Amt', ok=False),
 'ES': dict(n='Spanien', p=['Markierte Badezonen sind für Segel und Motor tabu. Ohne Markierung gelten 200 m vor Stränden höchstens 3 Knoten, An- und Ablandung senkrecht (RD 876/2014).','Foil Drive und eFoil: seit 1. Oktober 2026 führerscheinfrei bei Tag, bis 2 Seemeilen vom Start, ab 18 Jahren (RD 1188/2025, laut Foilfun).','Tarifa: Badesaison 15. Juni bis 15. September. Kite nur mit Karte Level III und Haftpflicht. Lagune an Los Lances gesperrt.','A Coruña: Surfen nur ohne Badegäste, bei Unwetter gesperrt.'], q='Real Decreto 876/2014, Junta de Andalucía, Nomadreef (Strandordnung vom 16.11.2026), Foilfun', ok=True, u=[JUNTA, NOMAD]),
 'PT': dict(n='Portugal', p=['In der Badesaison keine Fahrt näher als 300 m vor Badestränden, nur senkrecht durch markierte Korridore. Die Termine der Saison 2027 standen im Dezember 2026 noch aus.','Viana do Castelo: Wingfoil nur mit Helm und Weste (Edital 321/2023). Cascais: Windfoil mit Helm und Weste (Edital 5/2021).','Motorboards zählen im Hafenbezirk Caminha als Jetskis (Edital 653/2023): Führerschein, Registrierung und Versicherung klären.','Surfverbot bei Warnstufe Orange des Wetterdienstes IPMA.'], q='Editais der Capitanias, e-surfer.com', ok=True),
 'FR': dict(n='Frankreich', p=['Foil Drive zählt seit 7. Juni 2026 nicht als Motorboard, solange der Motor nur zeitweise hilft (Kiteculture). Örtliche Badezonen beachten.'], q='Kiteculture', ok=False),
}

# ---------------------------------------------------------------- Kartenebenen aus dem Bestand
camps = [dict(n=i['name'], reg=ST2REG[i['st']], la=i['locs'][0]['la'], lo=i['locs'][0]['lo'], k='c' if i['cats'][0]=='campsite' else 'p', kt=i.get('kindtxt',''), t=i['txt'], w=i.get('warn') or '', u=i.get('src'), g=i['locs'][0]['g'], ex=bool(i['locs'][0].get('ex'))) for i in D['items'] if i['k']=='camp']
camps += ST.PLAETZE
import plaetze as PL
camps += [dict(x) for x in PL.NATUR]
for et, n, la, lo, p4, k, kt, au, t, w, ko, zr in MI.CAMPS: # immer ganz hinten, die Nummern der übrigen Plätze stehen in Links
    camps.append(dict(et=et, n=n, reg='med', la=la, lo=lo, k=k, kt=kt, t=t, w=w, u=None, p4=p4, au=au, ex=True, g=f'https://www.google.com/maps/search/?api=1&query={la},{lo}', **({'ko': [ko, zr]} if ko else {})))
def zusatz(x):
    # Park4Night-Nummer, Kurzfassung und Kommentare an einen Schlafplatz hängen
    m = re.search(r'park4night\.com/\w+/place/(\d+)', x.get('u') or '')
    if not x.get('p4'):
        p = PL.P4N.get(x['n']) or (int(m[1]) if m else None)
        if p: x['p4'] = p
    if x['n'] in PL.AUS: x['au'] = PL.AUS[x['n']]
    if x['n'] in PL.KO: x['ko'] = list(PL.KO[x['n']])
    if x['n'] in PL.NATUR_ALT: x['nat'] = 1
    return x
import sicher as SI
for x in camps:
    if x['n'] in SI.KORR: x['la'], x['lo'] = SI.KORR[x['n']]; x['g'] = f"https://www.google.com/maps/search/?api=1&query={x['la']},{x['lo']}"; x['ex'] = True
camps = [zusatz(x) for x in camps]
water = [dict(n=i['name'], reg=ST2REG[i['st']], la=i['locs'][0]['la'], lo=i['locs'][0]['lo'], t=i['txt'], w=i.get('warn') or '', u=i.get('src'), g=i['locs'][0]['g']) for i in D['items'] if i['k']=='water']
def svc(k): return [dict(n=p['n'], hub=p['pl'], la=p['la'], lo=p['lo'], t=p['t'], w=p.get('w',''), f=p.get('f',[]), u=p.get('u'), ul=p.get('ul'), g=p['g'], tel=p.get('tel'), ap=p.get('ap')) for p in D['pois'] if p['k']==k]
stages = [dict(n=s['n'], lab=s.get('lab') or str(s['n']), t=s['t'], h=s['h'], when=s['when'], what=s['what'], best=s['best'], intro=s['intro'], reg=ST2REG[s['n']], sw=seas(SEAS[s['n']][0]), sv=seas(SEAS[s['n']][1]), tref=ST2T.get(s['n'])) for s in D['stages'] if s['n'] > 0]
out = dict(meta=dict(version='2.0.0', built=CHK, lastChecked=CHK), regions=REG, stages=stages, cities=CITY, temps=TEMP, spots=spots, pois=pois, routes=routes, rules=RULES,
           camps=camps, water=water, parking=svc('pk'), guides=svc('gd'), ferries=D['ferries'], ports=D['ports'], lines=D['lines'], tour=D['tour'],
           ms=[[m['n'], m['la'], m['lo'], m.get('dir',''), m.get('typ',''), m.get('len',''), m.get('lvl','')] for m in D['ms']])
# Parkplätze: Stufe und Erfahrungen zum Bestand, danach die neuen Plätze (Nummern k0 bis k16 bleiben gleich)
for x in out['parking']:
    x['s'], x['gr'], x['er'], p4, x['q'] = SI.ALT.pop(x['n'])
    if p4: x['p4'] = p4
assert not SI.ALT, SI.ALT
for a in SI.NEU:
    x = {k: a[k] for k in ('n', 'hub', 't', 'w', 's', 'gr', 'er', 'q')}; x['la'], x['lo'] = round(a['la'], 5), round(a['lo'], 5)
    x['f'] = [['Kosten', a['ko']]] + ([['Google', a['gg'].replace(' (', ' von 5, ').replace(')', ' Bewertungen')]] if a['gg'] else []) + [['Bewacht', a['bw']]]
    x['g'] = g(a['la'], a['lo'], a['pid']) if a['pid'] else f"https://www.google.com/maps/search/?api=1&query={a['la']},{a['lo']}"
    if a['p4']: x['p4'] = a['p4']
    out['parking'].append(x)
assert {x['hub'] for x in out['parking']} == set(SI.ORTE), {x['hub'] for x in out['parking']} ^ set(SI.ORTE)
out['stufen'], out['pkregeln'], out['pkorte'] = SI.STUFEN, SI.REGELN, SI.ORTE
def pid(n):
    m = [p['id'] for p in pois if p['n'] == n]; assert len(m) == 1, (n, m); return m[0]
out['nights'] = [dict(x, g=g(x['la'], x['lo'], x['pid']) if x['pid'] else f"https://www.google.com/maps/search/?api=1&query={x['la']},{x['lo']}") for x in IN.NIGHTS]
for x in out['nights']: x.pop('pid'); zusatz(x)
alle = {x['n'] for x in camps + out['nights']}
import ankommen as AN
assert set(AN.A) == alle, set(AN.A) ^ alle # jeder Platz braucht einen Eintrag, notfalls mit Stufe 'offen'
for x in camps + out['nights']:
    k, r, s, z, t, *q = AN.A[x['n']]; assert k in AN.STUFEN, x['n']
    x['an'] = {a: b for a, b in dict(k=k, r=r, s=s, z=z, t=t, p=int(bool(x.get('p4')) and x['n'] not in AN.OHNE_P4), q=q[0] if q else None).items() if b}
out['anstufen'] = AN.STUFEN; out['meta']['an'] = AN.STAND
assert not (set(PL.P4N) | set(PL.AUS) | set(PL.KO) | set(PL.NATUR_ALT)) - alle, (set(PL.P4N) | set(PL.AUS) | set(PL.KO) | set(PL.NATUR_ALT)) - alle
out['lese'] = [dict(x, vor=[pid(n) for n in x['vor']]) for x in IN.S]
ids = {x['id'] for x in IN.S}; assert {k for s in IN.SEC for k in s[4]} == ids
out['inland'] = [dict(t=s[0], f=s[1], i=s[2], st=[pid(n) for n in s[3]], ge=s[4]) for s in IN.SEC]
out['ntips'] = IN.TIPS
_mr = {r['hub']: '#route/' + r['id'] for r in routes}
_ci = {x['n']: i for i, x in enumerate(camps)}
def _absatz(x): return [x[0], x[1]] + ([_mr[x[2][7:]] if x[2].startswith('#route/') else x[2]] if len(x) > 2 else [])
_mo = {o['k']: 'm_' + o['k'] for o in MI.O}
out['mittel'] = [dict(k=s[0], t=s[1], f=_mo[s[2]], i=s[3], st=[_mo[k] for k in s[4]], ca=[_ci[n] for n in s[5]], ab=[_absatz(x) for x in s[6]], gp=s[7]) for s in MI.SEK]
_fehlt = {o['k'] for o in MI.O if o.get('reg', 'med') == 'med'} - {k for s in MI.SEK for k in s[4]}; assert not _fehlt, _fehlt
out['mtips'] = MI.TIPS
out['strecke'] = ST.bauen(out['nights'], camps)
out['schoen'] = SW.bauen(pois, out['nights'], camps)
for s in out['schoen']['s']:
    if s.get('sl'): s['sl'] = [[*x, *AN.SL[x[0]]] for x in s['sl']] # Ankommen, siehe ankommen.py
import parken as PA
for o in MI.O:
    if o['pk']: PA.OHNE['m_' + o['k']] = o['pk']
PA.OHNE.update({'sw_' + k: t for k, t in SW.PARKEN.items()})
out['pk'] = PA.bauen(pois, out['nights'], camps, out['parking']); out['pkk'] = dict(PA.KRIT, stand=PA.STAND)
# Abstand zur Fahrstrecke (Luftlinie) für alles mit Etappe, ab 8 km als Abstecher ausgewiesen
def linie(s):
    i = a = o = 0; P = []
    while i < len(s):
        v = []
        for _ in 'ao':
            r = h = 0
            while True:
                b = ord(s[i]) - 63; i += 1; r |= (b & 31) << h; h += 5
                if b < 32: break
            v.append(~(r >> 1) if r & 1 else r >> 1)
        a += v[0]; o += v[1]; P.append((a / 1e5, o / 1e5))
    return P
LIN = {e['i']: linie(e['g']) for e in out['strecke']['et']}
for x in pois + camps:
    if x.get('et'):
        d = min(km(x['la'], x['lo'], a, o) for e in x['et'] for a, o in LIN[e])
        if d >= 8: x['ab'] = round(d)
json.dump(out, open(HERE / 'data.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('Spots', len(spots), 'belegt', sum(s['ver'] for s in spots), 'gesperrt/Warnung', sum(1 for s in spots if s.get('no')), Counter(x for s in spots for x in s['sp']))
print('ohne Quelle', [s['n'] for s in spots if not s['src']])
print('Orte', len(pois), 'neu', sum(1 for p in pois if p['id'][0]=='n'), 'belegt', sum(p['ver'] for p in pois), 'Widersprüche', sum(1 for p in pois if p.get('conflict')), Counter(p['reg'] for p in pois))
print('Tide bekannt', sum(1 for s in spots if s.get('td')), 'Grund', sum(1 for s in spots if s.get('ground')), 'Koordinate genau', sum(s['ex'] for s in spots), 'mit Ort nah', sum(1 for s in spots if s.get('near')))
print('Region', Counter(s['reg'] for s in spots), 'Level', Counter(s['lvl'] for s in spots))
print('KB', (HERE/'data.json').stat().st_size//1024)
