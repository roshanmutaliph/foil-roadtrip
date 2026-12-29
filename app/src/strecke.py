"""Fahrstrecke in Etappen: Straßenführung, Kilometer und Fahrzeit aus OSRM (OpenStreetMap-Daten), abgefragt am 27.12.2026 (Mittelmeer m1 bis m16 und i11: 29.12.2026).
strecke_geo.txt: Kürzel, Meter, Sekunden (Pkw), Start, Ziel, Linie (Encoded Polyline, 5 Stellen).
Straßenlage z: 1 gut ausgebaut, 2 kurvig, schmal oder stellenweise schlecht, 3 vorher nachfragen. Einschätzung aus Reiseberichten und Meldungen."""
import pathlib
GEO = {}
for _l in (pathlib.Path(__file__).parent / 'strecke_geo.txt').read_text().splitlines():
    if _l.strip():
        i, m, s, a, b, g = _l.split(' ', 5); GEO[i] = (int(m), int(s), [float(x) for x in a.split(',')], [float(x) for x in b.split(',')], g)
ZUSCHLAG = 1.10  # Camper fährt langsamer als der Pkw, mit dem OSRM rechnet

M24 = ['Médias24, 7.1.2026', 'https://medias24.com/2026/01/07/au-dela-des-intemperies-les-causes-de-laffaissement-dun-troncon-de-la-rn13-entre-chefchaouen-et-ouezzane-1608159']
TQ = ['TelQuel, 27.2.2026', 'https://telquel.ma/instant-t/2026/02/27/chefchaouen-des-etudes-prealables-avant-la-reparation-des-routes-endommagees-par-les-crues_1976790']
LB = ['Le Brief, 13.2.2026', 'https://www.lebrief.ma/chefchaouen-les-routes-rouvrent-progressivement-apres-les-fortes-pluies-100141738/']
H24 = ['H24info, 25.1.2026', 'https://h24info.ma/maroc/societe/chutes-de-neige-routes-bloquees-ifrane-midelt/']
FW = ['franzek.com, Pässe im Winter', 'https://www.franzek.com/marokko-winter-wohnmobil-wetter-paesse-routen/']
FT = ['franzek.com, Todra und Dadès', 'https://www.franzek.com/todra-dades-schlucht-marokko-campervan-2wheel/']
HP = ['Hespress, Oktober 2026', 'https://fr.hespress.com/491872-errachidia-midelt-tinghir-les-crues-provoquent-des-coupures-de-routes-et-des-evacuations.html']
EQ = ['Ministerium für Ausrüstung, 2022', 'https://www.equipement.gov.ma/Carte-Region/RegionErrachidia/Pages/Actualites.aspx?IdNews=3773']
CS = ['Carsalis, Agadir–Tafraoute', 'https://carsalis.com/en/agadir-tafraoute-en-voiture/']
MF = ['motorhomefun.co.uk', 'https://www.motorhomefun.co.uk/forum/threads/morocco-23.261251/page-37']
IMS = ['agadircarrentals.com', 'https://agadircarrentals.com/de/destinations/imsouane']
N1 = ['marhire.com', 'https://marhire.com/de/article/agadir-to-essaouira-by-car']
MT = ['travelinformation.eu', 'https://travelinformation.eu/de/portugal/maut/']
TA = ['Tripadvisor, 20.5.2026', 'https://www.tripadvisor.ie/ShowTopic-g293730-i9195-k15537755-Two_recent_road_updates_R704_and_N7-Morocco.html']
SO = ['sahara-overland.com, Stand April und November 2025', 'https://sahara-overland.com/morocco-4-updates-corrections/']
SL = ['spanienleben.de', 'https://spanienleben.de/reise-guide/mautbox']

TEILE = [
 dict(k='m', n='Mittelmeer: Leucate bis Tarifa', t='Der Anfang der Reise: am Mittelmeer entlang bis zur Fähre. Reiseführer mit allen Orten unter „Mittelmeer“.'),
 dict(k='i', n='Marokko: Landesinneres', t='Von der Fähre über Fès und die Dünen bis ans Meer bei Sidi Ifni.'),
 dict(k='c', n='Marokko: die Küste hinauf', t='Von Sidi Ifni zurück zur Fähre in Tanger Med.'),
 dict(k='e', n='Andalusien', t='Von Algeciras bis kurz vor die portugiesische Grenze.'),
 dict(k='p', n='Portugal', t='Algarve, Westküste und der Norden bis Viana do Castelo.'),
 dict(k='g', n='Galicien', t='Von der Grenze bis zum nördlichsten Punkt Spaniens.'),
]
# Kürzel, von, nach, Straßenlage, Straßen, Zustand, Achtung, Schlafplätze (Name, erster = Etappenziel), Pause oder Teilung, Via, Quellen
def E(i, von, nach, z, st, zu, ac='', nk=(), tl='', via=(), q=()): return dict(i=i, von=von, nach=nach, z=z, st=st, zu=zu, ac=ac, nk=list(nk), tl=tl, via=list(via), q=list(q))
ETAPPEN = [
 E('m1', 'Leucate', 'Empuriabrava', 1, 'Autobahn A9 und AP-7 oder die Küstenstraße', 'Autobahn, in Frankreich mit Maut, in Spanien ist die AP-7 hier frei.', 'Bei starkem Tramontane ist die Autobahn südlich von Leucate für hohe Fahrzeuge unangenehm. Auf die Windwarnung an der Strecke achten.', ['Autocaravaning Empuriabrava', 'Las Palmeras'], 'Pausen in Salses oder Collioure.'),
 E('m2', 'Empuriabrava', 'Vilanova i la Geltrú', 1, 'AP-7 und C-32 an Barcelona vorbei', 'Autobahn, die C-32 durch das Garraf-Gebirge kostet Maut.', 'Rund um Barcelona viel Verkehr. Nicht durch die Stadt fahren, dort gilt eine Umweltzone mit Anmeldung.', ['Vilanova Park'], 'Pausen in Empúries oder S’Agaró.'),
 E('m3', 'Vilanova', 'Poblenou del Delta', 1, 'C-32 und AP-7 über Tarragona', 'Autobahn, zuletzt schmale ebene Straßen durch Reisfelder.', '', ['TAIGA Delta de l’Ebre'], 'Pausen am Pumptrack in Vila-seca und in Tarragona.'),
 E('m4', 'Ebrodelta', 'Peñíscola', 1, 'N-340 oder AP-7', 'Flach und gut ausgebaut. Die AP-7 ist hier mautfrei.', '', ['Camping Edén Peñíscola'], 'Kurze Etappe, Zeit für die Burg.'),
 E('m5', 'Peñíscola', 'Valencia, Albufera', 1, 'AP-7 über Benicàssim, dann V-31 und CV-500', 'Autobahn, um Valencia mehrspurig und voll.', 'Im Berufsverkehr die Stadt weiträumig umfahren.', ['Devesa Gardens', 'Valencia Camper Park'], 'Zwischenplatz: Bravoplaya. Pausen an der Vía Verde, in der Höhle Sant Josep oder in Sagunt.', via=[[40.0893, 0.1352]]),
 E('m6', 'Valencia, Albufera', 'Dénia', 1, 'CV-500, N-332 über Cullera', 'Gute Landstraße, durch die Orte langsam.', '', ['Los Pinos Dénia', 'Kiko Park Oliva'], 'Pause in Cullera oder Oliva. Xàtiva liegt als Ausflug im Hinterland.', via=[[39.1640, -0.2520]]),
 E('m7', 'Dénia', 'Altea', 2, 'N-332 über Calp', 'Kurvig am Hang mit kurzen Tunneln, gut ausgebaut.', 'Zwischen Calp und Altea ist die Straße eng und viel befahren.', ['Cap Blanch Altea'], 'Pause am Fels von Ifach.', via=[[38.6448, 0.0450]]),
 E('m8', 'Altea', 'La Marina', 1, 'N-332 oder AP-7 an Alicante vorbei', 'Gut ausgebaut.', '', ['La Marina'], 'Pausen in Villajoyosa und Alicante.'),
 E('m9', 'La Marina', 'Cartagena', 1, 'N-332, dann AP-7', 'Nationalstraße an den Salinen entlang, danach fast leere Autobahn, teils mit Maut.', '', ['Los Olivos Camper Park', 'TAIGA Costa Cálida, El Portús'], 'Pause an der rosa Lagune und am Pumptrack von Torrevieja.'),
 E('m10', 'Cartagena', 'Cabo de Gata', 2, 'AP-7 bis Águilas und Vera, dann Küste über Mojácar', 'Erst Autobahn, hinter Mojácar kurvige Küstenstraße mit starken Steigungen.', 'Bei Carboneras ist die Straße steil und eng. Wer es ruhiger mag, bleibt auf der A-7 bis Níjar.', ['Camping Los Escullos'], 'Lange Etappe. Pausen in Bolnuevo, Mojácar und am Aussichtspunkt Los Muertos.', via=[[37.4063, -1.5810], [37.1390, -1.8510]]),
 E('m11', 'Cabo de Gata', 'Granada', 1, 'A-7, A-92 über Guadix', 'Autobahn ohne Maut, bis auf rund 1.400 m Höhe.', 'Im frühen Frühling kann es am Pass Puerto de la Mora schneien.', ['Reina Isabel, La Zubia', 'Las Lomas, Güéjar Sierra'], 'Lange Etappe. Pausen in Tabernas oder bei den Höhlen von Guadix.', via=[[37.3000, -3.1350]]),
 E('m12', 'Granada', 'Torrox bei Nerja', 1, 'A-44, dann A-7', 'Autobahn durch die Berge ans Meer hinunter.', 'Lange Gefällstrecke: im kleinen Gang bremsen.', ['El Pino, Torrox'], 'Pause in Salobreña.'),
 E('m13', 'Torrox', 'Málaga', 1, 'A-7', 'Autobahn ohne Maut.', 'Mit dem Camper nicht in die Innenstadt, dort gilt eine Umweltzone.', ['Área Parking Rivera, Málaga', 'Camping Torremolinos', 'Almayate Costa'], 'Kurze Etappe.'),
 E('m14', 'Málaga', 'Ronda', 2, 'A-45 über Antequera, dann A-384 und A-367', 'Bis Antequera Autobahn, danach ruhige Landstraße durch Hügel.', 'Die Auffahrt zum Torcal ist kurvig, bei Andrang wird sie gesperrt.', ['Camping El Sur, Ronda'], 'Pause in Antequera: Dolmen, Spielplatz und El Torcal.', via=[[37.0190, -4.5600]]),
 E('m15', 'Ronda', 'Estepona', 2, 'A-397 hinunter zur Küste', 'Breite, sehr kurvige Bergstraße mit rund 1.000 m Gefälle.', 'Mit kleinem Gang bergab, bei Nebel und Regen langsam. Kindern wird hier leicht schlecht.', ['Parque Tropical, Estepona', 'Camping Cabopino']),
 E('m16', 'Estepona', 'Tarifa', 1, 'A-7 über Algeciras, dann N-340', 'Gut ausgebaut bis Algeciras, danach kurvige Nationalstraße mit Blick auf Afrika.', 'Am Pass El Cabrito weht es oft kräftig von der Seite.', ['Área de Autocaravanas de Tarifa', 'Valdevaqueros Motorhome Spaces'], 'Von Tarifa sind es rund 20 km zurück zum Hafen Algeciras. Die nächste Etappe beginnt in Tanger Med.'),
 E('i1', 'Tanger Med', 'Chefchaouen', 2, 'Küstenstraße bis Tétouan, dann N2', 'Bis Tétouan gut ausgebaut, danach Bergstraße mit Lkw und vielen Kurven.', 'Die Provinz Chefchaouen hatte im Winter 2025/26 schwere Straßenschäden, mehr als 60 Strecken waren betroffen. Rechnet mit Baustellen und geflickten Stellen.', ['Camping Azilan'], q=[TQ, LB]),
 E('i2', 'Chefchaouen', 'Moulay Idriss', 3, 'N13 über Ouezzane', 'Hügelige Landstraße. Zwischen Chefchaouen und Ouezzane ist im Januar 2026 ein Stück der N13 abgesackt.', 'Ob die Stelle inzwischen repariert ist, ließ sich nicht herausfinden. Fragt am Platz in Chefchaouen nach, bevor ihr losfahrt.', ['Camping Zerhoune Belle Vue'], 'Lange Etappe. Zwischenplätze: Menzah Bellota kurz vor Ouezzane oder Motel Rif dahinter.', q=[M24]),
 E('i3', 'Moulay Idriss', 'Fès', 1, 'Landstraße, dann Autobahn A2', 'Kurz über Land, danach Autobahn mit Maut.', 'Bargeld in Dirham für die Mautstelle bereithalten.', ['Hôtel Diamant Vert, Camping', 'Parking Aïn Azliten']),
 E('i4', 'Fès', 'Azrou', 1, 'N8 über Ifrane', 'Gut ausgebaute Bergstraße, stetig bergauf durch Zedern und Eichen.', 'Ifrane liegt auf rund 1.650 m: Nachts kann es im Frühling noch frieren.', ['Camping Amazigh', 'Euro Camping'], q=[FW]),
 E('i5', 'Azrou', 'Midelt', 2, 'N13 über den Col du Zad', 'Im Sommer gut ausgebaute Bergstraße, der Pass liegt auf rund 2.200 m.', 'Im Winter 2025/26 war die Strecke wegen Schnee mehrfach ganz gesperrt. Im April ist meist frei, nach einem Kälteeinbruch vorher nachfragen. Umleitung: über Khénifra nach Zaïda.', ['Ksar Timnay', 'Camping Municipal'], 'Ksar Timnay liegt in Zaïda, rund 30 km vor Midelt. Der städtische Platz in Midelt hatte zuletzt kaum noch benutzbare Toiletten. Wer in Zaïda schläft, fährt am nächsten Tag rund 30 km mehr.', q=[FW, H24]),
 E('i6', 'Midelt', 'Ziz-Schlucht', 1, 'N13 über den Tizi n’Talghemt', 'Gute Passstraße auf rund 1.900 m, danach hinunter in die Schlucht. Der Abschnitt wurde ab 2022 verbreitert.', 'Bei Starkregen laufen die Flussbetten voll: Im Oktober 2026 standen Straßen bei Zaïda und Errachidia unter Wasser.', ['Camping Jurassique'], q=[HP, EQ]),
 E('i7', 'Ziz-Schlucht', 'Aoufous', 1, 'N13 über Errachidia', 'Gute Straße durch Schlucht und Palmenhain, mit vielen Haltepunkten.', '', ['Camping Tissirt', 'Camping Hakkou']),
 E('i8', 'Aoufous', 'Merzouga', 1, 'N13 über Erfoud und Rissani', 'Durchgehend Asphalt, flach und gerade.', 'Bei Wind kann Sand auf der Fahrbahn liegen. Die Zufahrten zu den Plätzen am Dünenrand sind teils sandig: langsam rollen, nicht anhalten.', ['Les Pyramides', 'La Liberté']),
 E('i9', 'Merzouga', 'Goulmima', 2, 'R702 über Jorf und Tinejdad, dann N10', 'Asphalt durch flaches, leeres Land.', 'Zwischen Tinejdad und Goulmima war die N10 im Oktober 2026 nach Regen überflutet und gesperrt. Nie in ein Flussbett mit Wasser fahren.', ['Camping Les Tamaris'], 'Pause in Tinejdad: Quellenmuseum und Ksar El Khorbat.', q=[HP]),
 E('i10', 'Goulmima', 'Todra-Schlucht', 2, 'N10 bis Tinghir, dann R703', 'Bis Tinghir gut. Die Stichstraße in die Schlucht ist schmaler, mit Bussen und Fußgängern.', 'Am besten vormittags oder am späten Nachmittag hinein, mittags stauen sich die Reisebusse.', ['Camping Le Soleil', 'Panorama Toudgha', 'Camping Tizmoutine']),
 E('i11', 'Todra-Schlucht', 'Dadès-Schlucht', 3, 'N12 (früher R703) über Aït Hani nach Agoudal, dann R704 über den Tizi n’Ouano, Tilmi und Msemrir', 'Laut einem Bericht vom Mai 2026 ist die R704 durchgehend asphaltiert. Sie ist schmal und kurvig, stellenweise fällt der Hang steil ab. Der Tizi n’Ouano liegt auf über 2.900 m.', 'Im April kann am Pass noch Schnee liegen, nach Starkregen war die Straße 2025 zeitweise gesperrt. Vorher in Tamtattoucht oder Agoudal fragen und nur bei stabilem Wetter und Tageslicht fahren. Sonst die Ausweichroute über die N10 nehmen. Die engen Serpentinen kommen bergab kurz vor Aït Oudinar: langsam und vor Kurven hupen.', ['Camping Aït Oudinar', 'Berbère de la Montagne'], 'Lange Etappe, besonders mit Kleinkind. Zwischenplatz: Auberge Agoudal, auf rund 2.400 m und nachts kalt. Berbère de la Montagne liegt noch vor den Serpentinen, dann fahrt ihr sie ausgeruht am nächsten Tag.', via=[[31.985, -5.529], [31.83285, -5.74917]], q=[TA, SO, ['campercontact.com, Auberge Agoudal', 'https://www.campercontact.com/en/morocco/draa-tafilalet/agoudal/159848/auberge-agoudal'], FT]),
 E('i12', 'Dadès-Schlucht', 'Skoura', 1, 'R704 talabwärts, dann N10', 'Ab Boumalne gute Nationalstraße durch das Rosental.', '', ['Camping Amridil', 'Camping Chabab Saghro'], 'Pause oder Zwischennacht in Kelaat M’Gouna.'),
 E('i13', 'Skoura', 'Aït Ben Haddou', 1, 'N10 und N9 über Ouarzazate', 'Gute Straße, gut zum Einkaufen ist Ouarzazate.', '', ['Camping Atlas View', 'Camping L’Escale de Ouarzazate', 'Camping Ouarzazate']),
 E('i14', 'Aït Ben Haddou', 'Taliouine', 2, 'N9, dann N10 über Taznakht', 'Asphalt, zwei Pässe zwischen 1.600 und 1.900 m, einsame Strecke mit weiten Blicken.', 'In Ouarzazate oder Taznakht volltanken und Wasser auffüllen.', ['Camping Toubkal'], 'Pause in Taznakht, dem Ort der Teppichweberinnen.'),
 E('i15', 'Taliouine', 'Taroudant', 1, 'N10', 'Gute Nationalstraße hinunter in die Souss-Ebene.', 'In den Dörfern viele Mopeds, Karren und Kinder am Straßenrand.', ['Grand Camping de Taroudant', 'Camping du Jardin']),
 E('i16', 'Taroudant', 'Tafraoute', 2, 'über Tioute und Igherm (R105)', 'Asphalt, sehr kurvig und einsam, über mehrere Höhenzüge des Anti-Atlas. Ein Camper-Gast auf park4night beschreibt sie als gut fahrbar.', 'Fast keine Tankstellen: voll losfahren. Nur bei Tageslicht. OSRM nennt eine kürzere Nebenstraße (154 km), deren Zustand ist nicht bekannt.', ['La Palmeraie', 'Camping Tazka'], 'Lange Etappe. Pausen in der Oase Tioute und in Igherm.', via=[[30.087, -8.465]]),
 E('i17', 'Tafraoute', 'Sidi Ifni', 2, 'R104 über den Col du Kerdous, dann Küste', 'Asphalt, Pass auf rund 1.100 m. Ab der Küste bei Mirleft schön und gut zu fahren.', 'Kurz vor Tafraoute stehen laut Forum hohe Kanaldeckel aus der Fahrbahn: langsam fahren.', ['Camping El Barco, Sidi Ifni', 'Campingplatz 18 km südlich von Sidi Ifni'], 'Lange Etappe. Zwischenplätze in Tiznit: Camping Tinbar oder Camping Targa.', q=[MF, CS]),
 E('c1', 'Sidi Ifni', 'Aourir bei Agadir', 1, 'Küste über Mirleft, dann N1', 'Bis Tiznit Küstenstraße, danach breite Nationalstraße.', 'Rund um Agadir dichter Verkehr.', ['Camping Aourir', 'Atlantica Parc, Imi Ouaddar'], 'Lange Etappe. Zwischenplätze in Tiznit: Camping Tinbar oder Camping Targa.'),
 E('c2', 'Aourir', 'Imsouane', 2, 'N1, dann R211', 'Asphaltierte Küstenstraße mit Kurven und Lkw. Die letzten Kilometer hinunter nach Imsouane sind schmal und kurvig.', 'In Imsouane stehen Camping-Verbotsschilder, übernachten nur auf dem Campingplatz.', ['Camping Ocean Point, Imsouane'], q=[IMS, N1]),
 E('c3', 'Imsouane', 'Sidi Kaouki', 2, 'R211 und N1 über Smimou', 'Kurvig durch Arganwald, zuletzt kleine Landstraßen.', 'Navis schicken euch gern auf Pisten: auf dem Asphalt bleiben.', ['Camping Soleil, Sidi Kaouki', 'Sidi Kaouki Beach Camping', 'Parkplatz am Meer, Sidi Kaouki'], q=[N1]),
 E('c4', 'Sidi Kaouki', 'Oualidia', 2, 'über Essaouira und Safi', 'Regionalstraßen, stellenweise schmal und geflickt, viel landwirtschaftlicher Verkehr.', '', ['Wohnmobilparkplatz Oualidia'], 'Lange Etappe. Zwischenplätze: Moulay Bouzerktoun oder der sehr einfache Camping municipal in Safi.', via=[[31.5125, -9.77]]),
 E('c5', 'Oualidia', 'Mohammedia', 1, 'Küstenstraße, dann Autobahn an Casablanca vorbei', 'Ab El Jadida Autobahn mit Maut.', 'Casablanca möglichst außerhalb des Berufsverkehrs passieren.', ['Camping Said'], 'Zwischenplatz: Strandparkplatz am Hotel Ibis in El Jadida. Der Campingplatz dort ist laut Campercontact geschlossen.'),
 E('c6', 'Mohammedia', 'Moulay Bousselham', 1, 'Autobahn, mit Stopp in Rabat', 'Autobahn mit Maut, dazwischen Stadtverkehr in Rabat.', '', ['Le Nid du Hibou', 'Moulay Bousselham', 'Parking Bab Al Had, Rabat'], 'Rabat teilt die Etappe gut.', via=[[34.02389, -6.8414]]),
 E('c7', 'Moulay Bousselham', 'Asilah', 1, 'Autobahn A5', 'Autobahn mit Maut, flach.', '', ['Bewachter Parkplatz Asilah']),
 E('c8', 'Asilah', 'Tanger Med', 1, 'Autobahn bis zum Hafen', 'Autobahn bis zum Hafen, mit Maut.', 'Vor der Fähre Zeit für Zoll und Scanner einplanen.', []),
 E('e1', 'Algeciras', 'Tarifa', 1, 'N-340', 'Kurze Bergstrecke mit Blick auf Afrika.', 'Bei Levante kräftige Böen, mit Hochdach langsam fahren.', ['Área de Autocaravanas de Tarifa', 'Camping TAIGA Valdevaqueros']),
 E('e2', 'Tarifa', 'El Palmar', 1, 'N-340 und A-2230', 'Gut, im Sommer viel Verkehr am Strand.', '', ['Área El Palmar Beach', 'Área Caños de Meca']),
 E('e3', 'El Palmar', 'Sanlúcar de Barrameda', 1, 'A-48 und A-4', 'Schnellstraßen, vorbei an Cádiz und Jerez.', '', ['Sanlúcar AC Parking']),
 E('e4', 'Sanlúcar', 'Isla Cristina', 1, 'AP-4 und A-49 über Sevilla', 'Autobahn, der Umweg um den Guadalquivir ist nötig: Eine Brücke an der Mündung gibt es nicht.', 'Sevilla ist im Sommer sehr heiß, Fahrt am Morgen.', ['Camping Giralda, Isla Cristina', 'Camper Park Playas de Luz, zwischen Isla Cristina und Ayamonte'], 'Lange Etappe. Zwischenplatz: Área Autocaravanas Sevilla, einfach und laut.'),
 E('p1', 'Isla Cristina', 'Alvor', 1, 'A-49 und A22', 'Autobahn durch die ganze Algarve.', 'Die A22 ist seit Januar 2025 mautfrei.', ['Camping Alvor', 'Stellplatz bei Faro'], 'Pause in Tavira oder Olhão.', q=[MT]),
 E('p2', 'Alvor', 'Sagres', 1, 'N125', 'Landstraße, im Sommer viel Verkehr rund um Lagos.', '', ['Área Vento Norte, Sagres', 'Camping-Car Park Burgau']),
 E('p3', 'Sagres', 'Vila Nova de Milfontes', 1, 'N268 und N120', 'Ruhige Landstraße, kurvig rund um Aljezur.', 'Im Naturpark ist Übernachten außerhalb von Plätzen verboten und wird kontrolliert.', ['Camping Milfontes']),
 E('p4', 'Milfontes', 'Costa da Caparica', 1, 'Landstraße, dann Autobahn A2', 'Erst Landstraße, dann Autobahn.', 'Die A2 kostet Maut.', ['Orbitur Costa da Caparica'], 'Zwischenplatz: São Torpes bei Sines.', q=[MT]),
 E('p5', 'Costa da Caparica', 'Ericeira', 1, 'über die Brücke des 25. April, dann Autobahn', 'Stadtverkehr rund um Lissabon, danach entspannt.', 'Die Brücke kostet Richtung Lissabon Maut. Nicht im Berufsverkehr fahren.', ['Stellplatz am Busbahnhof Ericeira', 'Stellplatz Praia da Foz do Sizandro']),
 E('p6', 'Ericeira', 'Peniche', 1, 'A21 und A8', 'Gut ausgebaut.', 'Die A8 kostet Maut.', ['ASA Peniche']),
 E('p7', 'Peniche', 'Figueira da Foz', 1, 'A8 und A17', 'Autobahn.', 'Maut, auf manchen Abschnitten in Portugal nur elektronisch: vorher eine Zahlungsart einrichten.', ['Parque Autocaravanas Figueira da Foz', 'Camping-Car Park Lavos', 'Parque de Pernoita Foz do Arelho'], q=[SL]),
 E('p8', 'Figueira da Foz', 'Viana do Castelo', 1, 'A17, A1 und A28', 'Autobahn, rund um Porto dichter Verkehr.', 'Die A28 kostet zwischen Porto und Esposende noch elektronische Maut, weiter nördlich nicht mehr.', ['Stellplatz Avenida do Cabedelo, Viana', 'Parkplatz Rua Alves Cerqueira, Viana'], 'Zwischenplatz: Aveiro, Canal de São Roque.', via=[[40.64386, -8.65906]], q=[SL]),
 E('g1', 'Viana do Castelo', 'Nigrán', 1, 'über Valença nach Galicien', 'Gute Landstraße und Autobahn.', '', ['Strandparkplatz in Nigrán', 'Parkplatz am Strand von Caminha']),
 E('g2', 'Nigrán', 'San Vicente do Mar', 1, 'AP-9 und AG-41', 'Autobahn an Vigo und Pontevedra vorbei.', 'Die AP-9 ist auf Teilen mautpflichtig.', ['Área O Faro, San Vicente do Mar', 'Parkplatz A Lanzada']),
 E('g3', 'San Vicente do Mar', 'Outes', 1, 'AG-41, AP-9 und AG-56', 'Schnellstraßen, zuletzt Landstraße an der Ría.', '', ['Praia de Broña, Outes']),
 E('g4', 'Outes', 'Fisterra', 2, 'AC-550', 'Kurvige Küstenstraße durch viele Orte, landschaftlich ein Höhepunkt.', '', ['Área O Campo, Fisterra']),
 E('g5', 'Fisterra', 'Muxía', 2, 'kleine Landstraßen über Lires', 'Kurvig, aber in gutem Zustand.', '', ['Área de Autocaravanas de Muxía', 'Camping Lago Mar, Muxía']),
 E('g6', 'Muxía', 'Valdoviño', 1, 'über Laxe, dann AG-55, A Coruña und AP-9', 'Erst kurvige Landstraße an der Costa da Morte, dann Schnellstraße.', 'Auf der AP-9 fällt Maut an. Der Dünenparkplatz von Traba bei Laxe liegt im Schutzgebiet: gut für eine Pause, übernachten ist dort nicht erlaubt.', ['A Frouxeira Camper Park, Valdoviño', 'Campo Base 360, Valdoviño', 'Camperbereich am Strand von Valdoviño'], 'Pause am Strand von Traba oder in A Coruña.', via=[[43.205, -8.9]]),
 E('g7', 'Valdoviño', 'Estaca de Bares', 2, 'AC-862 über Ortigueira', 'Kurvige Landstraße mit viel Aussicht.', 'Die letzten 2 km zum Leuchtturm sind sehr schmal.', ['Parkplatz am Strand von Porto de Bares', 'Parkplatz am Leuchtturm Estaca de Bares', 'Picknickplatz am Strand von Esteiro']),
]
ALT = [
 E('x1', 'Tafraoute', 'Aourir bei Agadir', 2, 'R105 über Aït Baha', 'Durchgehend Asphalt, oben kurvig bis über 1.500 m. Führt an den Speicherburgen vorbei.', 'Lohnt sich, wenn ihr Sidi Ifni auslasst. Bei Tageslicht fahren.', q=[CS]),
 E('x2', 'Todra-Schlucht', 'Dadès-Schlucht', 2, 'N10 über Tinghir und Boumalne, dann R704', 'N10 gut, die Schluchtstraße ist asphaltiert, schmal und kurvig.', 'Eure Ausweichroute, wenn am Tizi n’Ouano Schnee liegt oder Regen angesagt ist. Den oberen Teil der Dadès-Schlucht könnt ihr dann von Aït Oudinar aus als Tagesausflug ansehen, soweit die Straße frei ist.', ['Camping Aït Oudinar', 'Berbère de la Montagne'], q=[FT]),
 E('x3', 'Aourir bei Agadir', 'Tanger Med', 1, 'Autobahn über Marrakesch und Rabat', 'Fast durchgehend Autobahn mit Maut.', 'Der schnelle Rückweg, falls ihr die Küste abkürzen wollt. Auf mehrere Fahrabschnitte verteilen.', via=[[31.6, -8.08]]),
]

# ------------------------------------------------ Zusätzliche Schlafplätze für Etappenziele und lange Etappen
G = 'https://www.google.com/maps/search/?api=1&query={}%2C{}&query_place_id={}'
def P(n, reg, la, lo, pid, k, kt, t, w=''): return dict(n=n, reg=reg, la=round(la, 5), lo=round(lo, 5), k=k, kt=kt, t=t, w=w, u=None, g=G.format(round(la, 5), round(lo, 5), pid), ex=True)
PLAETZE = [
 P('Menzah Bellota, bei Ouezzane', 'ma-i', 34.9523783, -5.5276519, 'ChIJTypOYgTlCg0RAAbz8kmIavg', 'c', 'Campingplatz mit Restaurant, laut Gästen rund 70 DH, Google 4,5', 'Schattiger Platz im Grünen an der N13, Gäste loben Küche und Hofladen', 'Kein Strom, Sanitär einfach, Mücken und nachts Hunde.'),
 P('Motel Rif, Ouezzane', 'ma-i', 34.7732299, -5.5446214, 'ChIJoRi8tnPtCg0RqnsPayeNEaM', 'c', 'Stellplätze am Hotel, Preis erfragen, Google 4,1', 'Stehen rund um den Pool, mit Strom, Duschen und Entsorgung', 'Mittags halten hier Reisebusse.'),
 P('Camping L’Escale de Ouarzazate', 'ma-i', 30.9749136, -7.0979009, 'ChIJk6RUUQDjug0R-p9yGUNQHU0', 'c', 'Campingplatz mit Pool, laut Gästen rund 90 DH mit Strom, Google 4,7', 'Zwischen Ouarzazate und Aït Ben Haddou, saubere Duschen, Restaurant', 'Noch wenig Schatten, Pool kostet extra.'),
 P('Camping Tinbar, Tiznit', 'ma-s', 29.705575, -9.7303429, 'ChIJ25Lkxl3Hsw0RimgqvVAldck', 'c', 'Campingplatz, Preis erfragen, Google 4,3', 'Ebene Plätze mit Strom, warme Duschen, Waschmaschine, zu Fuß in die Stadt', 'In der Hauptsaison sehr voll.'),
 P('Camping Targa, Tiznit', 'ma-s', 29.7132233, -9.7305394, 'ChIJJ-g_3sZ5tA0RhKlNFnhVOic', 'c', 'Campingplatz, laut Gästen rund 105 DH mit Strom, Google 4,3', 'Sehr saubere Sanitäranlagen, 15 Minuten zu Fuß in die Stadt', 'Viele Dauercamper.'),
 P('Camping municipal, Safi', 'ma-n', 32.3172634, -9.2385649, 'ChIJHwCvewAhrA0RBzmOLboYxu4', 'c', 'Städtischer Platz, laut Gästen 30 bis 42 DH, Google 2,9', 'Günstige Notlösung, um die lange Etappe zu teilen', 'Sanitär in schlechtem Zustand, einzelne Gäste fanden das Tor verschlossen.'),
 P('Camping International, El Jadida', 'ma-n', 33.2402772, -8.4880865, 'ChIJszHiTf4dqQ0Rww6l_6RSYJM', 'c', 'Campingplatz, Preis erfragen, Google 3,3', 'Viele Bäume, Strand und Altstadt zu Fuß', 'Laut Campercontact seit 2020 dauerhaft geschlossen, nicht einplanen.'),
 P('Camping Said, El Mansouria bei Mohammedia', 'ma-n', 33.7253395, -7.3370559, 'ChIJ1wzDqnexpw0RMfFDKiF3JZ8', 'c', 'Kleiner Familienplatz, laut Gästen rund 130 DH mit Strom, Google 4,3', 'Heiße Duschen, Entsorgung, Laden und Café am Eingang, zehn Minuten zum Strand', 'Streunende Hunde in der Umgebung.'),
 P('Parking Bab Al Had, Rabat', 'ma-n', 34.0238947, -6.8413975, 'ChIJZXMQX3Fspw0RkPnBapJbWS4', 'p', 'Bewachter Parkplatz, nach Stunden abgerechnet, Google 3,6', 'Direkt gegenüber der Medina, Gäste haben hier im Camper übernachtet, WC und Trinkwasser', 'Schmale Einfahrt. Einzelne Gäste klagen über zu hohe Forderungen: Preisliste zeigen lassen.'),
 P('Le Nid du Hibou, Moulay Bousselham', 'ma-n', 34.8730464, -6.2774346, 'ChIJk2a4HX8lCg0Rpp30HsaEiSM', 'c', 'Kleiner Familienplatz, Preis erfragen, Google 4,3', 'Weniger als zwölf Plätze, Strom, Bootstouren zu den Vögeln der Lagune', 'Nur zwei Duschen und zwei Toiletten.'),
 P('Sanlúcar AC Parking', 'es-a', 36.7619681, -6.3946002, 'ChIJCW-VOO3fDQ0RU3vBYhI7XrM', 'p', 'Stellplatz, laut Gästen 10 €, Strom extra, Google 4,2', 'Große ebene Plätze unter Bäumen, Duschen, Waschmaschine, fünf Minuten zum Strand', ''),
 P('Área Autocaravanas Sevilla', 'es-a', 37.3619612, -5.9943245, 'ChIJZa0bKgBtEg0RFQhAxBZsuiA', 'p', 'Bewachter Platz auf einem Speditionshof, laut Gästen 20 €, Google 2,7', 'Rund 30 Minuten zu Fuß ins Zentrum', 'Laut und einfach, Tor nicht immer besetzt.'),
 P('Aveiro, Canal de São Roque', 'pt-n', 40.6438638, -8.6590593, 'ChIJcxaYPmGZIw0RaOKbu6WZVPY', 'p', 'Kostenloser Stellplatz, Google 3,9', 'Am Kanal, zehn Minuten zu Fuß in die Altstadt', 'Neben der Schnellstraße, ohne Wasser.'),
]
def bauen(nights, camps):
    """Etappen mit Kilometern, Zeiten und Verweisen auf Schlafplätze (b = Landesinneres, c = Stellplätze)."""
    ix = {}
    for j, c in enumerate(camps): ix[c['n']] = f'c{j}'
    for j, c in enumerate(nights): ix[c['n']] = f'b{j}'
    kurz = {'Le Nid du Hibou': 'Le Nid du Hibou, Moulay Bousselham', 'Camping Said': 'Camping Said, El Mansouria bei Mohammedia'}
    def fertig(e):
        m, s, a, b, g = GEO[e['i']]
        return dict({k: v for k, v in e.items() if v not in ('', [], ())}, km=round(m / 1000), min=int(round(s * ZUSCHLAG / 60 / 15)) * 15, a=a, b=b, g=g, nk=[ix[kurz.get(n, n)] for n in e['nk']])
    def ohne(e): return {k: v for k, v in e.items() if v != []}
    return dict(teile=TEILE, et=[ohne(fertig(e)) for e in ETAPPEN], alt=[ohne(fertig(e)) for e in ALT])
