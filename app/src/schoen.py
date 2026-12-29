"""Besonders sehenswerte Strecken im Hohen Atlas: die zwei grünen Ringe auf Roshans Papierkarte (29.12.2026).
schoen_geo.txt: Linie, Meter und Sekunden aus OSRM, Aufbau wie strecke_geo.txt. 
Die obere Dadès-Schlucht ist seit dem 29.12.2026 Teil der Route (Etappe i11), N10 ist die Ausweichroute x2. et = Etappe, fo = Bildergalerie (Kürzel aus fotos.py).
Der Straßenzustand stammt aus datierten Berichten (q). Straßenlage z wie in strecke.py."""
import pathlib
GEO = {}
for _l in (pathlib.Path(__file__).parent / 'schoen_geo.txt').read_text().splitlines():
    if _l.strip():
        i, m, s, a, b, g = _l.split(' ', 5); GEO[i] = (int(m), int(s), [float(x) for x in a.split(',')], [float(x) for x in b.split(',')], g)
CHK = '2026-12-29'
WP = 'https://en.wikipedia.org/wiki/'
SO = ['sahara-overland.com, Stand April und November 2025', 'https://sahara-overland.com/morocco-4-updates-corrections/']
TA = ['Tripadvisor, 20.5.2026', 'https://www.tripadvisor.ie/ShowTopic-g293730-i9195-k15537755-Two_recent_road_updates_R704_and_N7-Morocco.html']
GR = 'https://www.gigaplaces.com/en/article-driving-through-the-gorge-dades-2/'
SBT = 'https://www.stepbeyondtravel.com/blog/msemrir-souk-and-dades-gorge-morocco'
FT = ['franzek.com, Todra und Dadès', 'https://www.franzek.com/todra-dades-schlucht-marokko-campervan-2wheel/']
WK = ['wiedekamm.com, Wohnmobil, Februar 2026', 'https://www.wiedekamm.com/2026/03/01/ma26-hoher-atlas-imichil-lac-tislit/']
MC = ['maroc-campingcar.com', 'https://www.maroc-campingcar.com/t33374-carburant-routes-police-boucle-au-depart-de-boulmane-du-dades-agoudal-tinerhir']
M24 = ['Médias24, 4.10.2026', 'https://medias24.com/2026/10/04/intemperies-inondations-a-al-hoceima-et-crues-dans-la-region-dimilchil-1771665/']
RT = ['Routard-Forum, Mai 2026', 'https://www.routard.com/forums/t/route-rn23-entre-demnate-et-ouarzazate/491074']

# ------------------------------------------------ Orte an den Strecken (id = 'sw_' + k)
def O(k, n, hub, la, lo, c, why, how, best, dur, kid, tip='', pr='', u=(), ap=0, et=()): return dict(et=list(et), k=k, n=n, hub=hub, la=la, lo=lo, c=c, why=why, how=how, best=best, dur=dur, kid=kid, tip=tip, pr=pr, u=list(u), ap=ap)
ORTE = [
 O('ouzo', 'Wasserfälle von Ouzoud', 'Ouzoud', 32.0152, -6.7198, 'n', 'In drei Stufen stürzt das Wasser rund 110 Meter tief in eine rote Schlucht. Wikipedia übersetzt den Namen Ouzoud mit Mahlen von Getreide.',
   'Vom Campingplatz Zebra rund einen Kilometer zu Fuß. Oben gibt es Aussichtspunkte, zum Becken geht es hinunter.', 'früh', 150, (1, 'Oben gut machbar, an den Kanten an die Hand. Für den Weg zum Becken die Trage nehmen.'), '', '', [WP + 'Ouzoud_Falls', 'https://park4night.com/en/place/21833']),
 O('ifri', 'Felsbrücke Imi n’Ifri', 'Demnate', 31.7242, -6.9716, 'n', 'Der Fluss hat sich einen riesigen Tunnel durch den Fels gegraben, darüber führt die Straße. Unter dem Bogen hängen Tropfsteine.',
   'Rund 6 km östlich von Demnate. Rund 300 Stufen führen in die Schlucht und unter dem Bogen hindurch.', 'vormittags', 90, (1, 'Von oben schauen geht immer. Unten sind Stellen ohne Geländer: nur mit Rückentrage.'), 'Bei hohem Wasser nicht hinunter.', 'frei', ['https://showcaves.com/english/ma/karst/IminIfri.html']),
 O('boug', 'Aït Bouguemez, das glückliche Tal', 'Aït Bouguemez', 31.66032, -6.43372, 'n', 'Grünes Hochtal auf 1.800 Metern und mehr, umgeben von kahlen Viertausendern. Über dem Dorf Timit steht der runde Speicher Sidi Moussa, in dem die Familien ihre Ernte einschlossen.',
   'Abstecher über Azilal. Der Hügel mit dem Speicher ist der schönste Blick über das Tal.', 'nachmittags', 120, (1, 'Der Hügel ist rund 200 Meter hoch: Trage mitnehmen. Unten im Tal ist es flach und grün.'), 'Für den Abstecher eine Nacht einplanen. Die Straße nach Süden über den Pass hat noch rund 10 km ohne Asphalt: mit dem Camper auf demselben Weg zurück.', '', ['https://dewiki.de/Lexikon/Timit', 'https://www.komoot.com/highlight/1097991', 'https://www.routard.com/fr/guide/afrique/maroc/haut-atlas/vallee-de-boumeguez', SO[1]]),
 O('rose', 'Blick ins Rosental bei Bou Tharar', 'Kelaat M\'Gouna', 31.3707, -6.1213, 'n', 'Rote Hänge, unten ein grünes Band aus Feldern und Rosenhecken. Von der Straße oberhalb von Bou Tharar seht ihr das ganze Tal.',
   'Von Kelaat M’Gouna die Stichstraße nach Norden bis Bou Tharar und auf demselben Weg zurück.', 'nachmittags', 90, (2, 'Kurze Stopps, im Tal Wasser und Tiere. Am Aussichtspunkt an die Hand.'), 'Das Rosenfest in Kelaat M’Gouna liegt in der ersten Maihälfte, die Ernte kurz davor. Die Verbindung von Bou Tharar hinüber ins Dadès-Tal war 2025 am Ende sehr rau: nicht nehmen.', 'frei', ['https://www.journeybeyondtravel.com/blog/festival-of-roses-morocco.html', SO[1]]),
 O('ouan', 'Schlucht am Tizi n’Ouano', 'Agoudal', 31.95, -5.62, 'n', 'Hinter Msemrir wird die Dadès-Schlucht zum Canyon mit gestreiften Felsstufen. Danach steigt die Straße auf über 2.900 Meter.',
   'An der R704 zwischen Msemrir und Agoudal. Nur an breiten Stellen halten.', 'vormittags', 45, (1, 'Zum Schauen kurz raus, die Kanten sind ungesichert. Oben ist es kalt und windig.'), 'Im April kann oben noch Schnee liegen. Vorher in Msemrir oder Agoudal fragen.', 'frei', [TA[1], SO[1], MC[1]], 1, ['i11']),
 O('msem', 'Bergdorf Msemrir', 'Msemrir', 31.7064, -5.8147, 'g', 'Bergort im oberen Dadès-Tal zwischen Feldern und kahlen Hängen. Am Samstagvormittag kommen die Familien aus den Dörfern zum Souk.',
   'Die R704 führt durch den Ort. Am Markttag am Ortsrand halten und zu Fuß hinein.', 'vormittags', 60, (2, 'Am Markttag gibt es viel zu schauen. Im Gedränge an die Hand.'), 'Warme Jacken bereithalten. Vor Fotos von Menschen fragen.', 'frei', [GR, SBT], 1, ['i11']),
 O('cany', 'Aussicht in den Dadès-Canyon', 'Msemrir', 31.6572, -5.8402, 'n', 'Zwischen Msemrir und den Serpentinen hat sich der Dadès tief in waagerechte Felsstufen gegraben. Reisende vergleichen den Blick mit dem Grand Canyon.',
   'An der R704 südlich von Msemrir. Es gibt mehrere Aussichtspunkte, an einem verkaufen Händler Andenken.', 'nachmittags', 30, (1, 'Kurz schauen, dann weiter: Die Kanten sind ungesichert, das Kind an die Hand oder in die Trage.'), '', 'frei', [GR], 1, ['i11']),
 O('enge', 'Engstelle der Dadès-Schlucht', 'Dadès-Schlucht', 31.55484, -5.90815, 'n', 'Hier rücken die Felswände so eng zusammen, dass nur noch Fluss und Straße hindurchpassen.',
   'An der R704, oberhalb der Serpentinen. Das Gasthaus Berbère de la Montagne liegt nur rund 300 Meter entfernt.', 'nachmittags', 30, (1, 'Die Straße hat keinen Gehweg: Trage nehmen und auf Autos achten.'), 'Bei Regen nicht in der Enge anhalten.', 'frei', [GR, FT[1]], 0, ['i11']),
 O('tisl', 'Bergsee Tislit', 'Imilchil', 32.192, -5.637, 'n', 'Türkiser See auf über 2.100 Metern vor oft noch weißen Bergen. Der Sage nach weinten ihn zwei Liebende voll, die nicht heiraten durften: Tislit heißt Braut, der Nachbarsee Isli Bräutigam.',
   'Die Straße führt direkt am See vorbei. Am Ufer ist Platz zum Laufen.', 'abends', 90, (2, 'Offenes Ufer zum Steinewerfen und Laufen. Warm anziehen.'), 'Nachts wird es im Frühling noch frostig.', 'frei', [WP + 'Tislit_Lake', 'https://www.routard.com/fr/guide/afrique/maroc/haut-atlas/imilchil/lac-de-tislit', WK[1]]),
 O('isli', 'Bergsee Isli', 'Imilchil', 32.2184, -5.5508, 'n', 'Der größere und einsamere der beiden Seen, fast kreisrund und bis zu 95 Meter tief. In ihm lebt eine Forelle, die es nur hier gibt.',
   'Rund 9 km östlich von Tislit.', 'vormittags', 120, (1, 'Weit offen und leer, kein Schatten und keine Versorgung.'), 'Zur Zufahrt widersprechen sich die Quellen: Eine Straßenseite beschreibt rund 10 km raue Piste, ein Reiseführer überwiegend Asphalt. Mit dem Camper erst am See Tislit fragen.', 'frei', [WP + 'Isli_Lake', 'https://www.dangerousroads.org/africa/morocco/8707-lac-disli.html', 'https://www.routard.com/fr/guide/afrique/maroc/haut-atlas/imilchil/lac-de-tislit'], 1),
 O('asso', 'Lehmdorf Assoul', 'Assoul', 31.94583, -5.20833, 'g', 'Ein Dorf aus Lehm am Hang, davor Felder und Obstbäume. Hier kommt kaum ein Reisebus vorbei.',
   'Am Ortsrand parken und auf den Feldwegen um das Dorf spazieren.', 'nachmittags', 60, (2, 'Flache Feldwege, Esel und Bewässerungsgräben.'), 'Vor Fotos von Menschen fragen.', 'frei', ['https://fanaumaroc.canalblog.com/archives/2018/11/12/36862846.html']),
 O('gher', 'Ghéris-Schlucht', 'Amellago', 31.86, -5.0, 'n', 'Schmale, stille Schlucht zwischen Amellago und Tadighoust, mit Lehmdörfern, Palmen und Höhlenwohnungen. Ein Camper-Paar beschreibt sie als kurvig und eng, aber fast ohne Verkehr.',
   'Die Straße R706 führt mitten hindurch.', 'vormittags', 60, (2, 'Pausen am Fluss, solange kein Hochwasser ist.'), 'Die Straße quert das Flussbett. Nach Regen nicht hineinfahren.', 'frei', ['https://www.myatlas.com/campingcar/maroc1/t/808232', 'https://voyages-en-cc-et-randonnees.eklablog.com/une-boucle-goulmima-goulmima-a125737368'], 1),
]
# Parken: kein geprüfter Platz in der Datenbank, darum der beste bekannte Rat
PARKEN = {
 'ouzo': 'Am einfachsten auf dem Camping Zebra stehen und rund einen Kilometer zu Fuß gehen.',
 'ifri': 'Einen geprüften Parkplatz für 6 m haben wir nicht gefunden. An der Felsbrücke vor Ort schauen, Wertsachen mitnehmen.',
 'boug': 'Einen geprüften Parkplatz haben wir nicht gefunden. Unten im Dorf Timit fragen und zu Fuß auf den Hügel gehen.',
 'rose': 'Nur kurz an einer breiten Stelle der Straße halten, einen geprüften Parkplatz haben wir nicht gefunden.',
 'ouan': 'Nur kurz an einer breiten, gut einsehbaren Stelle halten. Der Parkplatz am Gasthaus in Agoudal ist der nächste sichere Halt.',
 'msem': 'Einen geprüften Parkplatz haben wir nicht gefunden. Am Ortsrand halten, am Samstag wird es im Zentrum voll.',
 'cany': 'Nur an einer breiten, gut einsehbaren Stelle halten, einen geprüften Parkplatz haben wir nicht gefunden.',
 'enge': 'Nicht in der Engstelle halten. Am einfachsten am Gasthaus Berbère de la Montagne stehen und zu Fuß gehen.',
 'tisl': 'Am Ufer ist laut Reisenden Platz zum Stehen. Das Camping Amskou liegt direkt darüber.',
 'isli': 'Am See Tislit stehen bleiben und dort nach dem Zustand der Zufahrt fragen.',
 'asso': 'Einen geprüften Parkplatz haben wir nicht gefunden. Am Ortsrand halten und die Dorfstraße frei lassen.',
 'gher': 'Nur an breiten Stellen oberhalb des Flussbetts halten, nie im Flussbett selbst.',
}
# ------------------------------------------------ Strecken. o = Orte: eigenes Kürzel oder Name eines vorhandenen Orts. nk = Schlafplätze der Seite, sl = weitere (Name, Text, Link)
AMS = ['Auberge Camping Amskou am See Tislit', 'Einfacher Platz mit Seeblick und warmen Duschen, laut Gästen meist kein Strom. Schmale Zufahrt, Vans mit 6 m kamen hin. Einzelne Gäste standen im Frühling vor verschlossener Tür.', 'https://park4night.com/en/place/395137']
AGO = ['Auberge Agoudal', 'Stellplatz am Gasthaus auf rund 2.400 m, bis 7 m Länge, enges Tor. Strom und Dusche gegen Aufpreis.', 'https://www.campercontact.com/en/morocco/draa-tafilalet/agoudal/159848/auberge-agoudal']
S = [
 dict(i='sw1', r='w', n='Ouzoud bis Demnate', f='sw_ouzo', z=2, st='R304 und N25, zuletzt N23', t='Von den Wasserfällen durch Hügel mit Olivenbäumen zur Felsbrücke Imi n’Ifri.',
   zu='Asphalt, kurvig, keine hohen Pässe.', ac='', cp='Gut machbar. Einen aktuellen Bericht zu genau diesem Stück haben wir nicht gefunden.', o=['ouzo', 'ifri', 'boug'], nk=[], sl=[['Camping Zebra, Ouzoud', 'Sehr gut bewerteter Platz mit Pool und Restaurant, rund einen Kilometer von den Wasserfällen. 120 DH für zwei, Strom 30 DH.', 'https://park4night.com/en/place/21833']], q=[['park4night, Camping Zebra', 'https://park4night.com/en/place/21833']]),
 dict(i='sw2', r='w', n='Demnate bis Skoura über den Hohen Atlas', f='sw_ifri', z=3, st='N23, früher R307, zuletzt P1508', t='Einmal quer über das Gebirge: Terrassenfelder im Norden, kahle Pässe in der Mitte, rote Wüstenberge im Süden. Auf eurer Papierkarte ist die Straße blau nachgezogen.',
   zu='Wird seit Jahren ausgebaut: neuer breiter Asphalt wechselt mit einspurigen, geschotterten Baustellen. Im Mai 2026 waren die Arbeiten nicht fertig, die Strecke aber befahrbar.', ac='Pässe weit über 2.000 m: nur bei stabilem Wetter und Tageslicht fahren, vorher in Demnate nach Schnee und Baustellen fragen.', cp='Mit 6 m möglich, aber die anstrengendste der sieben Strecken. Im südlichen Teil gilt der Abzweig nach Skoura als neu und sehr gut.', o=['ifri', 'Kasbah Amridil und Palmenhain'], nk=['Camping Amridil'], sl=[], q=[RT, SO]),
 dict(i='sw3', r='w', n='Skoura bis Boumalne durchs Rosental', f='sw_rose', z=1, st='N10', t='Straße der Kasbahs: Lehmburgen, Palmenhaine und rund um Kelaat M’Gouna Rosenhecken, die ab Ende April blühen können.',
   zu='Gute Nationalstraße.', ac='', cp='Ohne Einschränkung. Diese Strecke liegt schon auf eurer Route.', o=['Kasbah Amridil und Palmenhain', 'Dolchschmiede Azlag', 'rose'], nk=['Camping Amridil', 'Camping Chabab Saghro'], sl=[], et='i12', q=[['journeybeyondtravel.com, Rosenfest', 'https://www.journeybeyondtravel.com/blog/festival-of-roses-morocco.html']]),
 dict(i='sw4', r='o', n='Dadès-Schlucht bis Agoudal', f='sw_ouan', z=3, st='R704 über Msemrir und den Tizi n’Ouano', t='Hinter den berühmten Serpentinen fängt der einsame Teil an: tiefer Canyon, kleine Lehmdörfer und ein Pass auf über 2.900 m.',
   zu='Früher eine Piste, laut Bericht vom Mai 2026 durchgehend asphaltiert.', ac='Schnee kann bis in den April liegen. Die Serpentinen sind eng: langsam und vor Kurven hupen. Im April 2025 war die Straße nach Starkregen zeitweise gesperrt.', cp='Fest eingeplant, ihr fahrt sie von Agoudal hinunter. Bei schneefreiem Pass und trockenem Wetter machbar, sonst weicht ihr auf die N10 aus.', et='i11', fo=['sw_ouan', 'swpass', 'swkehr', 'sw_cany', 'swnord', 'swdorf', 'swtiss', 'sw_enge'], o=['ouan', 'msem', 'cany', 'enge', 'Dadès-Schlucht', 'Zu den Affenfingern im Dadès-Tal'], nk=['Camping Aït Oudinar', 'Berbère de la Montagne'], sl=[AGO], q=[TA, SO, MC, ['Horizons Unlimited, April 2025', 'https://horizonsunlimited.com/hubb/morocco/route-conditions-road-closures-send-80051-29']]),
 dict(i='sw5', r='o', n='Agoudal bis zu den Seen von Imilchil', f='sw_tisl', z=2, st='N12, früher R317', t='Hochebene auf über 2.000 m mit Schafherden, kleinen Dörfern und zwei Bergseen, um die sich eine Liebesgeschichte rankt.',
   zu='Ein Wohnmobilfahrer fand die N12 Ende Februar 2026 überwiegend gut, mit Schäden durch Regen und Schnee.', ac='Im Oktober 2026 blieben zwischen Imilchil und Tinghir nach Regen Fahrzeuge stecken. Nachts oft Frost.', cp='Gut machbar bei trockenem Wetter. Abstecher: hin und auf demselben Weg zurück nach Agoudal.', o=['tisl', 'isli'], nk=[], sl=[AMS, AGO], q=[WK, M24]),
 dict(i='sw6', r='o', n='Agoudal bis zur Todra-Schlucht', f='todra', z=2, st='N12, früher R703, über den Tizi Tirherhouzine', t='Von der Hochebene über einen Pass auf 2.700 m hinunter, bis die Felswände der Todra-Schlucht rund 300 m hoch neben euch stehen.',
   et='i11', zu='Asphalt. Im Februar 2026 mit dem Wohnmobil gefahren.', ac='Bei Regen laufen Flussbetten voll, dann warten. Am Pass ist im frühen Frühling Schnee möglich.', cp='Euer Weg von der Todra-Schlucht hinauf zur oberen Dadès-Schlucht. Gut machbar bei trockenem Wetter.', o=['Todra-Schlucht', 'Durch die Palmengärten von Tinghir'], nk=['Camping Le Soleil', 'Camping Tizmoutine'], sl=[AGO], q=[WK, M24]),
 dict(i='sw7', r='o', n='Aït Hani bis Goulmima durch die Ghéris-Schlucht', f='sw_asso', z=2, st='P7103 über Assoul, dann R706 über Amellago', t='Die stille Schwester der Todra-Schlucht: Lehmdörfer, grüne Felder und eine enge Schlucht fast ohne Verkehr.',
   zu='Asphalt, stellenweise schmal, mit mehreren Furten. Mehrere Reisende sind sie mit dem Wohnmobil gefahren.', ac='Die Furten sind meist flach oder trocken, nach Regen aber gefährlich. Nie in ein Flussbett mit strömendem Wasser fahren. Die Berichte sind älter, vorher in Goulmima fragen.', cp='Gut machbar bei trockenem Wetter. Unser Tipp: von Goulmima so zur Todra-Schlucht fahren, statt über die N10.', o=['asso', 'gher', 'Ksar von Goulmima'], nk=['Camping Les Tamaris'], sl=[], q=[['myatlas.com, Wohnmobil', 'https://www.myatlas.com/campingcar/maroc1/t/808232'], ['eklablog.com, Wohnmobil, April 2016', 'https://voyages-en-cc-et-randonnees.eklablog.com/une-boucle-goulmima-goulmima-a125737368'], MC]),
]
RINGE = [dict(k='w', n='Westlicher Ring', t='Ouzoud, der Weg über den Hohen Atlas und das Rosental. Das Rosental liegt auf eurer Route, Ouzoud und Demnate wären ein größerer Umweg.'),
         dict(k='o', n='Östlicher Ring', t='Dadès, Bergseen, Todra und Ghéris. Die obere Dadès-Schlucht ist fest eingeplant: Ihr fahrt von der Todra-Schlucht über Agoudal und Msemrir dorthin. Die Seen und die Ghéris-Schlucht wären kleine Umwege.')]
def bauen(pois, nights, camps):
    ix = {c['n']: f'c{j}' for j, c in enumerate(camps)} | {c['n']: f'b{j}' for j, c in enumerate(nights)}; pi = {p['n']: p['id'] for p in pois}; eig = {o['k'] for o in ORTE}
    def eins(s):
        m, sec, a, b, g = GEO[s['i']]
        return {k: v for k, v in dict(s, o=['sw_' + x if x in eig else pi[x] for x in s['o']], nk=[ix[n] for n in s['nk']], km=round(m / 1000), min=int(round(sec * 1.1 / 60 / 15)) * 15, a=a, b=b, g=g).items() if v not in ('', [])}
    return dict(ringe=RINGE, s=[eins(s) for s in S])
