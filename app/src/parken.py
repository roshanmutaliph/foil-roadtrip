#!/usr/bin/env python3
"""Tagesparkplätze zu jeder Sehenswürdigkeit für einen Transporter mit 6 m Länge und 2,80 m Höhe.
PLATZ: geprüfte Plätze. OHNE: Orte, zu denen kein belegter Platz gefunden wurde, mit der besten Lösung.
Stufe s: 3 Aufsicht Tag und Nacht, 2 Aufsicht tagsüber oder Zutrittskontrolle, 1 ohne Aufsicht, 0 meiden.
Größe h: 1 Gäste standen hier mit Camper oder Transporter, 0 unter freiem Himmel und keine Grenze gefunden, aber nicht bestätigt, -1 Halle: Höhe vorher erfragen.
Grundlage: Google-Rezensionen und Park4Night, in eigenen Worten zusammengefasst. Kein Platz wurde angerufen oder besucht."""
import math
STAND = '28.12.2026'
P4 = 'https://park4night.com/de/place/'
def G(la, lo, pid=None): return f'https://www.google.com/maps/search/?api=1&query={la}%2C{lo}' + (f'&query_place_id={pid}' if pid else '')
PLATZ = {}
def P(k, n, hub, la, lo, s, h, pr, no, t, w='', pid=None, p4=None, ung=0):
    assert k not in PLATZ, k
    PLATZ[k] = dict(n=n, hub=hub, la=la, lo=lo, s=s, h=h, pr=pr, no=no, t=t, w=w, g=G(la, lo, pid), **({'p4': p4} if p4 else {}), **({'ung': 1} if ung else {}))

# ------------------------------------------------ Marokko, Norden
P('tet1','Parkplatz Bab Tut am Feddan-Park','Tétouan',35.5717,-5.3729,2,1,'20 DH am Tag, mit Nacht meist 50 DH','Park4Night 3,6 (53)','Wächter vor Ort, direkt an der Stadtmauer. Camper mit 7,20 m hatten Platz. Fragt nach der oberen Ebene, von dort ist es näher zur Medina.','Einmal schickte die Polizei nachts Camper weg: nur tagsüber einplanen. Die Tiefgarage nebenan meiden.',p4=170992)
P('tan1','Parking Merkala','Tanger',35.79061,-5.81483,3,1,'4 bis 5 DH pro Stunde, 74 DH für 24 Stunden','Google 3,8 (105)','Schranke mit Ticket, Büro rund um die Uhr besetzt, Polizei gegenüber. Eine Treppe führt hinauf zur Kasbah.','Klein und nachts laut. Einzelne Gäste fanden es nachts zu dunkel.',pid='ChIJG9DAHHF5DA0Ru0U-t-0HX5o',p4=481607)
P('tan2','Parkplatz Rue Ibn Zaidoun','Tanger',35.7821,-5.8202,3,1,'30 bis 50 DH pro Nacht','Park4Night 4,0 (37)','Aufmerksamer Wächter, rund 30 Plätze, auch große Camper kamen hinein. Nah am Großen Souk.','Erdboden, bei Regen matschig. Moschee direkt nebenan.',p4=450363)
P('tan3','Parking Cap Spartel','Tanger',35.78958,-5.924,2,0,'3 bis 4 DH pro Stunde, 40 DH für 24 Stunden','Google 3,9 (31)','Offizieller Parkplatz am Leuchtturm, die Preise hängen an der Einfahrt.','Am Wochenende mittags voll, die Zufahrt ist schmal. Früh kommen.',pid='ChIJjSx8SlR3DA0RHFYrXl5RMl4')
P('tan0','Parking Bab El Marsa','Tanger',35.78453,-5.80836,0,1,'5 DH pro Stunde','Google 2,9 (180)','','Viele Berichte über Betrüger und Drohungen, ein Gast wurde mit Pfefferspray angegriffen.',pid='ChIJV0od855_DA0RmUD73Zy_4mo')
P('asi1','Bewachter Parkplatz Asilah','Asilah',35.465,-6.035,2,1,'60 bis 100 DH','Park4Night, neueste Berichte 3 bis 5 Sterne','Bewachter Platz am Hafen, fünf Minuten zur Medina.','Abends laut. Lage auf etwa 200 m genau. Preis vorher klären.',p4=106677,ung=1)
P('rab1','Parking Bab Al Had','Rabat',34.02389,-6.8414,3,1,'5 DH pro Stunde','Google 3,6','Bewacht, WC und Trinkwasser, direkt gegenüber der Medina. Gäste haben hier im Camper übernachtet.','Schmale Einfahrt. Preisliste zeigen lassen.',pid='ChIJZXMQX3Fspw0RkPnBapJbWS4')
P('rab2','Parkplatz am Hassan-Turm','Rabat',34.02217,-6.82301,2,0,'Trinkgeld, 5 DH reichten','Google 4,2 (31)','Offener Platz direkt am Turm, ein Wächter passt auf.','Klein: Mit 6 m am besten morgens kommen.',pid='ChIJd3cDSpBrpw0RGj2yGn9JG2A')
P('rab3','Parkplatz am Zoo','Rabat',33.95499,-6.89294,2,0,'15 DH am Tag','Google 1,0 (4), Kritik nur am Preis','Eigener Parkplatz des Zoos, zu den Öffnungszeiten besetzt.','Schließt mit dem Zoo.',pid='ChIJxzi_UgATpw0Rt0R5lHqUB7E')
P('rab0','Parking Oued Bouregreg','Rabat',34.02722,-6.83068,0,0,'30 DH verlangt','Google 3,1 (63)','','Gäste wurden aggressiv zum Zahlen gedrängt, auch zweimal.',pid='ChIJW5Htm4trpw0R-74A2kjuEBI')
P('meh1','Parkplatz am Sidi-Boughaba-See','Mehdia',34.23516,-6.68252,1,0,'5 DH','Nur Hinweise in Google-Rezensionen','Parkfläche am See, sonntags viel los.','Erdboden mit tiefen Löchern. Eine Rezension rät, Zeiten mit mehr Besuchern zu wählen. Lage ungefähr.',ung=1)
P('cas1','Parkplatz vor der Moschee Hassan II.','Casablanca',33.6057,-7.6332,2,1,'30 bis 50 DH, einzelne Gäste zahlten 100 DH','Park4Night, viele Berichte 2026','Offener Platz am Haupteingang, Wächter mit Weste. Hier stehen regelmäßig Camper.','Nachts ist nicht immer jemand da. Preis vorher festlegen.',p4=72053)
P('elj1','Strandparkplatz am Hotel Ibis','El Jadida',33.24487,-8.48974,2,1,'20 bis 50 DH','Google 4,0 (6)','Tagsüber Wächter, auch für Wohnmobile geeignet, Blick aufs Meer.','Abends laut.',pid='ChIJnwMuNwkdqQ0RwrpBy6W6SbE')
P('saf1','Parkplatz am Töpferviertel','Safi',32.30018,-9.24037,2,0,'5 DH laut Schild','Google 3,7 (28)','Bezahlter Platz direkt an Töpfermarkt und Medina, oft steht ein Polizeiauto an der Einfahrt.','Aufdringliche Einweiser: Zwei Gästen wurde aufs Auto geschlagen, als sie wieder fuhren. Nicht mehr als 5 DH zahlen.',pid='ChIJU1-D-CUhrA0RGbdBCeL-_Lo')
P('ess1','Parking Rédouane','Essaouira',31.51465,-9.76525,3,-1,'50 DH für 24 Stunden','Google 4,9 (726)','Halle vor der Stadtmauer, Personal Tag und Nacht, von Mitternacht bis 8 Uhr abgeschlossen. Gäste ließen hier einen Sprinter drei Nächte stehen.','Durchfahrtshöhe nicht belegt: vor der Einfahrt nach 2,80 m fragen und den Schlüssel selbst behalten.',pid='ChIJhYeN5PqbrQ0RkW_oIpyuJHs')
P('ess2','Parking Bab Marrakech','Essaouira',31.51155,-9.76526,2,0,'20 DH am Tag, 50 DH pro Nacht','Google 3,1 (410)','Großer Platz neben dem Stadttor, rund um die Uhr offen, Bezahlung bei der Einfahrt.','Viele Klagen: Geld wird auch genommen, wenn alles voll ist. Erst freien Platz sehen, dann passend zahlen, Zettel aufheben.',pid='ChIJV9cg2pObrQ0RSsHJeOyVq1o')
P('ims1','Camper-Parkplatz über Imsouane','Imsouane',30.83435,-9.79964,1,1,'nicht angegeben','Google 4,5 (2)','Platz für Camper mit Aussicht und Café.','Bei der Einfahrt aufpassen. Kaum Berichte.',pid='ChIJ493nMABdsg0RkQD6mUjkwb0')
# ------------------------------------------------ Landesinneres
P('che1','Bewachter Hof Av. Allal Ben Abdellah','Chefchaouen',35.16589,-5.26208,3,1,'10 DH am Tag, 20 DH pro Nacht, zuletzt auch 50 DH','Park4Night, Berichte bis Ende 2023','Ummauerter Platz mit Wächter und WC, kurzer Weg in die Medina.','Nicht sehr sauber. Neuere Berichte fehlen, Lage ungefähr. Die enge Garage „Jour et Nuit“ meiden: Dort werden Autos umgeparkt.',p4=45746,ung=1)
P('akc1','Parking Akchour','Chefchaouen',35.23952,-5.1823,2,0,'10 bis 20 DH','Google 4,1 (32)','Großer Platz am Start beider Wege, ihr bekommt ein Ticket.','An Wochenenden voll. Für Schäden haftet laut Betreiber niemand.',pid='ChIJgVG9bAAvCw0Rp2U32UuZrRA')
P('vol1','Parkplatz an den Ruinen','Moulay Idriss',34.07106,-5.5526,2,0,'5 bis 10 DH','Google 3,3 (21)','Gegenüber dem Eingang, Wächter mit gelber Weste, 7 bis 19:30 Uhr.','Manche verlangen 20 DH, 5 bis 10 DH sind üblich.',pid='ChIJWaUFQ31ooA0RjauP_3ARriI')
P('mek1','Parking Zine El Abidine','Meknès',33.89127,-5.56584,3,1,'10 bis 20 DH, einmal 50 DH für einen Camper','Google 4,0 (24)','Großer geteerter Platz, rund um die Uhr offen, bezahlte Toiletten. Nachts standen hier fünf Camper.','Führungen und Autowäsche freundlich ablehnen.',pid='ChIJw1M0Kf9boA0R_TORRvoXk4U')
P('fes1','Parking Aïn Azliten','Fès',34.06533,-4.98269,3,1,'40 DH für 24 Stunden','Park4Night 4,5 (118), Google 4,2 (139)','Schranke, Kasse und Personal Tag und Nacht, Platz für rund 40 Camper. Fünf Minuten in die Medina.','Nur an der Kasse zahlen. Auf den unteren Ebenen geben sich Fremde als Personal aus.',pid='ChIJa-FmXFTznw0RKDqlW6mszLg',p4=507700)
P('fes2','Parking Bab Jdid – Rcif','Fès',34.05535,-4.97415,3,1,'40 bis 50 DH für 24 Stunden','Park4Night 4,4 (44), Google 4,1 (150)','Großer Platz mit Toiletten und Gratisbus in die Altstadt.','Kein Schatten.',pid='ChIJ3QN6VFTznw0ROVkS4SjB7sg',p4=665652)
P('fes3','Parking Bab Guissa','Fès',34.06984,-4.9758,3,1,'40 DH für 24 Stunden','Google 4,1 (48)','Rund um die Uhr bewacht, nimmt Camper jeder Größe, mit längeren Buchten.','Nur Bargeld, nachts laut.',pid='ChIJ4faRTl_znw0RzFGhVBkiWcU',p4=556259)
P('fes0','Parking Bin Lamdoun','Fès',34.06548,-4.9707,0,0,'','Google 4,0 (18)','','Ein Gast berichtet von einem zerstochenen Reifen, nachdem er den geforderten Preis nicht zahlen wollte.',pid='ChIJs_YItGzznw0R9XuiH9mMNu4')
P('sef1','Parkplatz am Busbahnhof','Sefrou',33.8306,-4.8416,2,1,'kostenlos','Park4Night 3,0 (9)','Wächter im Häuschen, nah an der Medina.','Wenige Berichte.',p4=109664)
P('azr1','Parkplatz am Cèdre Gouraud','Azrou',33.42644,-5.1555,1,0,'Trinkgeld','Google 4,3 (2.774) für den Wald','Direkt am Waldrand bei den Affen.','Aufdringliche Erdnussverkäufer. Fenster und Dachluke schließen: Die Affen klettern aufs Auto.',pid='ChIJk4xBMvfboQ0Rqlc6Zt7cAjQ')
P('azr2','Parking du Centre','Azrou',33.4352,-5.21978,2,0,'vorher erfragen','Google 3,3 (44)','Zentral neben der Moschee.','Klagen über dreifache Nachtpreise: nur tagsüber, Preis vorher klären.',pid='ChIJjdh5_kvboQ0RlT2e7Qyo-4I')
P('oum1','Parkplätze an den Quellen','Azrou',33.05163,-5.41215,1,0,'Trinkgeld','Google-Rezensionen','Parkwächter vor Ort. In der Hochsaison dient ein großer Platz etwa 1,5 km davor.','Lage ungefähr. Viele Schlepper der Teestuben.',ung=1)
P('ris1','Parkplatz am Souk','Rissani',31.28249,-4.2662,1,0,'nicht angegeben','Google 3,9 (57)','Direkt am Markt, belebt.','An Markttagen (Di, Do, So) stehen hier Stände.',pid='ChIJD2LUNihylw0RfEtFNB_SvRw')
P('kho1','Hof des Gasthauses El Khorbat','Tinejdad',31.49454,-5.08549,1,0,'einkehren oder fragen','Google 4,6 (161) für das Gasthaus','Parkfläche des Gasthauses am Ksar, tagsüber immer jemand da.','Nur von Norden erreichbar: der Beschilderung ab der N10 durch das Flussbett folgen, nicht der Navigation von Süden. Nach Regen vorher fragen.',pid='ChIJQRv61RFVvQ0RWC5wDhBiudI')
P('tin1','Parkplatz im Zentrum','Tinghir',31.52024,-5.53248,2,0,'3 bis 5 DH','Google 3,5 (4)','Zentral, ein Mann kassiert.','Kein Preisschild. Laut Polizist reichen 3 DH.',pid='ChIJRR7FeDDNog0RcZJcPiGOwMA')
P('tin2','Parkplatz Boulevard Mohamed V','Tinghir',31.5099,-5.53878,1,0,'kostenlos','Google 4,6 (5)','Freier Platz an der Hauptstraße.','Ohne Aufsicht.',pid='ChIJL3x-IzXNog0RZ-KGYI1SJ0A')
P('tin3','Panorama Toudgha','Tinghir',31.5533,-5.5815,1,1,'kostenlos','Park4Night 4,8 (59)','Aussichtsplatz über dem Palmenhain, der Kioskbetreiber hat ein Auge darauf.','Am Wochenende laut.',p4=467046)
P('tod1','Parkplatz in der Todra-Schlucht','Tinghir',31.58922,-5.59637,1,0,'kostenlos','Google 4,5 (2)','Große Schotterfläche, wenige Minuten zur engsten Stelle.','Kaum Berichte und keine Aufsicht. Nicht im Flussbett parken.',pid='ChIJ35rVYADTog0Rxatkys8PzB0')
P('dad1','Aussichtsparkplatz über den Serpentinen','Boumalne',31.52995,-5.92531,1,0,'kostenlos','Google 4,8 (4)','Mit Café und Toilette, dadurch immer Leute da.','Von hier fahrt ihr zur Schlucht weiter.',pid='ChIJqZYN9tczow0R143V5N7suaw')
P('oua1','Parkplatz Kasbah Taourirt und Filmmuseum','Ouarzazate',30.92046,-6.89861,1,0,'nicht angegeben','Noch keine Bewertung','Offener Platz zwischen Kasbah und Filmmuseum.','Ob jemand aufpasst, ist nicht belegt. Üblich sind 5 bis 10 DH für einen Wächter.',pid='ChIJWz33egARuw0RmakVQKYyD7A')
P('oua2','Parkplatz Atlas-Studios','Ouarzazate',30.94037,-6.96672,2,0,'kostenlos, Trinkgeld freiwillig','Google 2,3 (16), Kritik an Geldforderungen','Direkt am Eingang, ein Wächter ist da.','Forderungen von 20 DH braucht ihr nicht zu zahlen.',pid='ChIJawhGYQAbuw0RqcuBw9_DU-4')
P('abh1','Parkplatz im Ort','Aït Ben Haddou',31.0426,-7.1297,2,1,'30 DH','Park4Night 4,0','Kürzester Weg zum Ksar, tagsüber bewacht.','Kleingeld mitbringen.',p4=67858)
P('tel1','Parkplatz an der Kasbah','Telouet',31.28715,-7.2352,1,0,'nicht angegeben','Google 5,0 (1)','Direkt vor der Kasbah.','Aufsicht nicht belegt.',pid='ChIJjcdi617Rug0RG7CGozKRv0o')
P('tar1','Camperplatz an der Stadtmauer','Taroudant',30.4688,-8.8892,3,1,'30 bis 50 DH','Park4Night 4,1 (73)','Am Bab Targhount, rund um die Uhr bewacht, das Tor wird nachts geschlossen. Duschen.','Sehr eng: Gäste kamen erst hinaus, als andere umparkten. Vorn an der Ausfahrt stehen.',p4=651184)
P('tar2','Parking Benyara','Taroudant',30.46548,-8.87804,3,1,'5 DH für ein paar Stunden, 50 DH mit Nacht','Park4Night, viele Berichte','Innerhalb der Stadtmauer, Tag und Nacht bewacht, saubere Duschen. Für Transporter gut, für große Wohnmobile zu knapp.','',p4=164335)
P('tar3','Parking Bab Targhount','Taroudant',30.46901,-8.8891,2,0,'10 DH am Tag, 30 DH pro Nacht','Google 4,2 (11)','Am Stadttor, bewacht, mit Toiletten.','',pid='ChIJcRKFsuBzsQ0RsOtvU7nq93g')
P('tar0','Parkplatz Route Privée','Taroudant',30.4775,-8.8694,0,1,'20 DH','Park4Night 3,9 (47)','','Im Januar 2026 wurde hier ein Camper bestohlen. Laut einem Gast nachts kein Wächter.',p4=45689)
P('taf1','La Palmeraie','Tafraoute',29.72064,-8.98442,2,1,'15 DH pro Nacht','Google 4,7 (99)','Palmenhain am Ortsrand, meist stehen andere Camper da. Ein Wächter kommt abends.','Tagsüber keine feste Aufsicht.',pid='ChIJEZcpQEqxtg0RR_3_w1rX-aQ',p4=46812)
P('taf2','Parkplatz an den Bemalten Felsen','Tafraoute',29.67234,-8.97286,1,1,'kostenlos','Park4Night 4,4 (15)','Freie Fläche direkt an den Felsen, auch Camper stehen hier.','Einsam, Zufahrt über eine Piste: nur bei Trockenheit. Lage ungefähr.',p4=70250,ung=1)
P('ino1','Parkplatz an der Kasbah Inoumar','Anti-Atlas',30.16276,-9.10892,2,0,'10 DH','Google 4,8 (271) für die Speicherburg','Oben an der Kasbah, ein Parkwächter ist da. Von dort geht ihr zu Fuß hinunter.','Google Maps führt auf die falsche Seite: vorher den Wächter der Speicherburg nach dem Weg fragen. Lage ungefähr.',ung=1)
P('par1','Parkplatz Paradise Valley','Agadir',30.58873,-9.53117,2,0,'10 DH','Google 4,4 (36)','Am Weg zu den Becken, ein Restaurant betreut den Platz.','Sonntags sehr voll.',pid='ChIJr9k6dwA1sg0Rj21N1kjuEn8')
# ------------------------------------------------ Agadir und Süden
P('aga1','Parkplatz Talborjt','Agadir',30.42425,-9.59583,2,1,'rund 20 DH','Park4Night 3,0 (2)','Zentral neben dem Olhão-Garten, bewacht.','Nur tagsüber.',p4=656839)
P('aga2','Parking Bijaouane','Agadir',30.41869,-9.60561,1,1,'kostenlos','Google 3,7 (74)','Großer beleuchteter Platz an der Strandpromenade, laut Gästen gut für Wohnmobile und Camper.','Keine feste Aufsicht.',pid='ChIJKT7Axe62sw0R83-g4UaWc4E')
P('aga3','Parkplatz Souk El Had','Agadir',30.411,-9.5791,1,1,'kostenlos laut Schild','Google 3,8 (78)','Direkt am Markt, tagsüber sehr belebt.','Selbst ernannte Einweiser verlangen Geld. Schlüssel nie abgeben.',p4=73370)
P('tiz1','Parkplatz Boulevard Hassan II','Tiznit',29.69494,-9.7321,2,1,'kleiner Betrag an den Wächter','Park4Night 3,7','Abseits der Hauptstraße, bewacht, gleich an der Stadtmauer. Hier stehen viele Camper.','Früh kommen.',p4=397837,pid='ChIJ96L7NgB7tA0RiVqHH4cJxqA')
P('leg1','Camperplatz über dem Strand','Legzira',29.4462,-10.1147,2,1,'70 bis 100 DH','Google 2,6 (11)','Ein Mann betreut den Platz, eben, Blick aufs Meer.','Sanitär schlecht. Zum Bogen etwa 2 km am Strand, nur bei Ebbe.',pid='ChIJgaffRsGTtA0Rc49EaiJR4MU')
P('ifn1','Strandparkplatz Rue des Plages','Sidi Ifni',29.38426,-10.17399,2,0,'3 bis 5 DH','Google 4,5 (2)','Vor Hotel und Cafés, oft passt jemand auf.','Nicht immer besetzt.',pid='ChIJrfWyim_rtA0R56JNNGQDH_Q')

# ------------------------------------------------ Andalusien
P('alg1','Parkplatz am Honigfluss-Weg','Algeciras',36.1186,-5.47668,1,0,'kostenlos','Google 5,0 (3)','Parken an der Straße, direkt am Beginn des Wegs.','Ohne Aufsicht, am Stadtrand.',pid='ChIJqdTrYyeVDA0RPtQruCODQho')
P('trf1','Mirador del Estrecho','Tarifa',36.05373,-5.55038,1,1,'kostenlos','Google 4,5 (5.954)','Aussichtspunkt mit Café, 9:30 bis 19:30 Uhr belebt. Auch mit Wohnmobil leicht zu parken.','Nur ein kurzer Stopp, Wagen im Blick behalten.',pid='ChIJNYXsgBmSDA0RiC2kC39WhQI')
P('bol1','Parkplatz Duna de Bolonia','Bolonia',36.08843,-5.7716,1,0,'kostenlos, Trinkgeld üblich','Google 3,6 (63)','Sehr groß, mit Toiletten, 9 bis 21 Uhr. Einweiser mit Warnweste freuen sich über einen Euro.','Keine echte Bewachung.',pid='ChIJTa3CXQBhDA0R69F7hIzqdS8')
P('bol0','Straßenrand direkt an der Düne','Bolonia',36.09251,-5.78644,0,0,'3 € verlangt','Google 2,5 (13)','','Ein Paar kassiert auf öffentlicher Straße und wurde aggressiv, dazu ein bissiger Hund.',pid='ChIJHe8kSgBhDA0RUQaJAz41Rk0')
P('bar1','Parkplatz Pinar de la Breña','Barbate',36.18608,-5.93654,1,0,'kostenlos','Google 4,7 (610) für den Wald','Ausgangspunkt des Klippenwegs bei Barbate, viele Wanderer.','Waldparkplatz ohne Aufsicht: nichts im Auto lassen. Der Weg zum Turm gehört zur Wanderung.',pid='ChIJo6pRGnRDDA0RMakQbrRXoGY')
P('cad1','Parking Muelle Reina Sofía','Cádiz',36.53757,-6.29,2,1,'8 bis 9 € für 24 Stunden','Google 4,0 (1.607)','Großer Hafenparkplatz mit Schranke, hier stehen viele Wohnmobile. Fünf bis 15 Minuten in die Altstadt.','Manche Gäste sahen Wachpersonal, andere nicht. Nachts laute Clubs.',pid='ChIJhdhwJXvRDQ0RsiPZQvo5I68')
P('cma1','Parking Cuesta Maneli','Matalascañas',37.0805,-6.68637,1,0,'3 € für 24 Stunden','Google 4,7 (242)','Offizieller Platz am Beginn des Holzstegs.','Abgelegen an der Landstraße, keine Wertsachen im Auto.',pid='ChIJgzH0a0IeDg0RGhD90uQbGYE')
P('roc1','Besucherzentrum La Rocina','El Rocío',37.1238,-6.49654,1,0,'kostenlos','Google 4,4 (500)','Parkplatz am besetzten Besucherzentrum, 9 bis 15 und ab 16 Uhr.','Schnell voll.',pid='ChIJvZFmkf79EQ0R1yQaynvAfWA')
P('roc2','Parking P3 hinter der Tankstelle','El Rocío',37.13792,-6.49226,2,0,'nicht angegeben','Google 4,1 (21)','Bezahlter Platz mit Personal, 24 Stunden offen.','Zur Wallfahrt an Pfingsten (16. Mai 2027) meiden.',pid='ChIJ8QIrG3_9EQ0RpWvVfrZ82tk')
P('sev1','Área Autocaravanas Sevilla','Sevilla',37.36196,-5.99432,3,1,'20 €, Strom 5 €','Google 2,7 (582)','Hinter einem Speditionshof mit Tor, laut Gästen rund um die Uhr überwacht. 25 bis 30 Minuten zu Fuß ins Zentrum, mit dem Rad etwa 15.','Einfach und laut. Mittags von 13 bis 15 Uhr ist oft niemand am Tor.',pid='ChIJZa0bKgBtEg0RFQhAxBZsuiA',p4=399458)
P('sev2','Área Parking Caravane','Sevilla',37.41037,-5.94076,3,1,'bis 30 €','Google 3,9 (458)','Bewachung rund um die Uhr, auch überdachte Plätze. Bus 28 hält vor der Tür und fährt zur Plaza de España.','Abfahrtszeit genau klären, sonst zahlt ihr einen zweiten Tag.',pid='ChIJLaqRBNZoEg0RpJX3uXJxgS4',p4=21148)
P('sev0','Parking Las Razas','Sevilla',37.36345,-5.98939,0,1,'22 € für 5 Stunden','Google 2,7 (324)','','Bewacht, aber Berichte über Drohungen und versteckte Tagespreise für Camper.',pid='ChIJZValEixsEg0RCQZpjHwpp00')
# ------------------------------------------------ Portugal
P('tav1','Algarve Parque de Autocaravanas','Tavira',37.13272,-7.63111,2,1,'10 €, mit Strom 12,50 €','Google 4,3 (1.566)','Stellplatz mit Personal, fünf bis acht Minuten mit dem Rad in die Stadt.','Zu Fuß 20 bis 25 Minuten.',pid='ChIJsWQ_ysQDEA0RvO2xNzcPe8I')
P('tav2','Parkplatz an der Markthalle','Tavira',37.12313,-7.64397,1,1,'kostenlos','Google 3,8 (43)','Viel Platz, auch für große Camper, öffentliche Toiletten.','Ohne Aufsicht. Campingstühle draußen sind nicht erlaubt.',pid='ChIJWZCUzW8DEA0RKUT6TUDqTHI')
P('tav3','Parking Praia do Barril','Tavira',37.09262,-7.67657,2,0,'rund 5 € für einen halben Tag, höchstens 18 €','Google 3,8 (674)','Schranke, Ticket und Kassenhäuschen. Der ebene Steg zum Strand ist 1,2 km lang, dazu fährt ein Bähnchen.','Der Automat nimmt nicht jeden Schein.',pid='ChIJ_SuWoMoDEA0RhImKhvynLX4')
P('olh1','Parkplatz Largo da Feira','Olhão',37.02477,-7.84729,1,1,'kostenlos','Google 4,0 (14)','Große Schotterfläche, nachts standen hier rund 30 Camper. Kurzer Weg zu Markt und Fähre.','Ohne Aufsicht. Selbst ernannte Einweiser ignorieren.',pid='ChIJZXUFCwBVBQ0R7cnFEUIo2T0')
P('olh2','Parkplatz Zona E am Fähranleger','Olhão',37.02523,-7.83603,1,0,'rund 3,60 € am Tag','Google 4,1 (117)','Offener Platz neben den Inselfähren.','Der Automat braucht passende Münzen.',pid='ChIJGcMuxv5VBQ0R3RCQocYeKbs')
P('car1','Parkplatz Praia da Marinha','Carvoeiro',37.09118,-8.4129,1,0,'kostenlos','Google 3,1 (53)','Am Ausgangspunkt des Klippenwegs, keine Höhenschranke.','Nur etwa 32 Plätze, keine Aufsicht. Im Sommer sperrt die Polizei die Zufahrt, wenn alles voll ist. Der obere Platz in Benagil endet bei 2,20 m Höhe.',pid='ChIJj5q7OwDXGg0RR7mvieo18Q4')
P('lag1','Stellplatz am Stadion','Lagos',37.11554,-8.67801,2,1,'3 € für 24 Stunden','Google 3,5 (153)','Neben der Polizeiwache, mit Ver- und Entsorgung.','Die offizielle Fläche ist oft von Dauergästen belegt, dahinter ist mehr Platz.',pid='ChIJyy3hHzcwGw0RthypNrYp1_I')
P('crp1','Klippenparkplatz Pontal','Carrapateira',37.19697,-8.90805,1,0,'kostenlos','Google 4,9 (1.141) für die Aussicht','Freie Flächen an den Aussichtspunkten.','Einsam und ohne Aufsicht: Wertsachen mitnehmen oder zu zweit abwechselnd gehen. Lage ungefähr.',ung=1)
P('sin1','Parkplatz Largo Ramos da Costa','Sines',37.9552,-8.86453,1,1,'kostenlos','Google 5,0 (1)','Nah am Zentrum, ein Camper stand hier ohne Ärger.','Kaum Berichte.',pid='ChIJf2BW0yGVGw0ROmbu463cdKg')
P('sar1','Parkplatz am Leuchtturm','Cavaleiro',37.59865,-8.81605,1,0,'kostenlos','Google 4,6 (3.764) für das Kap','Am Leuchtturm, tagsüber Besucher.','Ohne Aufsicht, Lage ungefähr.',ung=1)
P('esp1','Parkplatz am Santuário','Sesimbra',38.42012,-9.21552,1,0,'kostenlos','Google 4,5 (2.916) für das Kloster','Am Kloster mit Café, von hier geht ihr zu den Spuren.','Ohne Aufsicht. Oft sehr windig.',pid='ChIJQyh7Jh-tHg0RzTjgoIiNJnI')
P('alm1','Parkplatz der Feuerwehr Cacilhas','Almada',38.68322,-9.1481,2,1,'rund 2,40 € am Tag, bar','Google 3,7 (24)','Mit Schranke, neben der Feuerwache. Fünf Minuten zur Fähre nach Lissabon.','Über Nacht nicht mehr erlaubt. Das Schild für Wohnmobile vor der Einfahrt lesen.',pid='ChIJ8wtrLB41GQ0R1mqFPIGvGSc')
P('alm0','Estacionamento do Morro','Almada',38.68592,-9.14782,0,0,'1,20 € am Tag','Google 3,7 (41)','','Ein Gast fand Glasscherben, Wohnmobile sind dort nicht erlaubt.',pid='ChIJDXCfqr41GQ0RpNWKATTrKTc')
P('lis1','Parque Docas Telpark','Lissabon',38.6998,-9.17505,2,0,'5 bis 6 € am Tag','Google 4,1 (602)','Vier große Flächen mit Kameras, Schranke und Polizeiwache nebenan. Radweg am Fluss entlang ins Zentrum.','Für Camper nicht bestätigt: an der Einfahrt nach Höhenbalken schauen.',pid='ChIJ8dzBMrs0GQ0RTrTEVcCV8HU')
P('lis2','Rua Marquês de Fronteira','Lissabon',38.7324,-9.1585,2,1,'rund 4,50 € am Tag','Park4Night 4,4 (64)','Bezahlter Platz neben Gericht und Polizeiposten, 6-m-Transporter passen. Metro 200 m entfernt.','2024 lagen dort Glasscherben. Mit Rädern am Heck wird die Bucht zu kurz.',p4=314147)
P('lis3','Estrada de São Cornélio','Lissabon',38.7641,-9.1066,1,1,'10 € am Tag, bar','Park4Night 4,2 (109)','Mit Pförtnerhaus und Schranke, 300 m zur Metro, 15 Minuten zum Ozeanarium.','Widersprüchlich: Im März 2026 meldete ein Gast ein Verbot für Wohnmobile, andere standen problemlos. Schild lesen. Im Oktober beobachtete abends ein Auto einen Camper.',p4=60576)
P('lis4','Avenida da Torre de Belém','Lissabon',38.697,-9.2147,2,1,'kostenlos','Park4Night 4,7 (17)','Botschaftsstraße mit Polizei, laut Gästen sehr sicher am Tag. Tram 15 fährt ins Zentrum.','Nur tagsüber. Viele Buchten gehören den Botschaften, weiter oben ist freies Parken.',p4=473541)
P('cai1','Parkplatz am Hippodrom','Cascais',38.69427,-9.42631,1,0,'rund 0,80 € pro Stunde','Google 3,3 (16)','Groß und meist halb leer, wenige Minuten zum Museum.','Lose große Steine: vor dem Einparken aussteigen. Etwas abgelegen.',pid='ChIJB6Zh7SbEHg0RjK4PXWj9K7w')
P('pen1','ASA Peniche','Peniche',39.36628,-9.3792,2,1,'rund 11 €','Google 4,4 (1.382)','Umschlossener Hof mit Personal, ein Gast ließ den Wagen dort jeden Tag ohne Sorge stehen.','Rezeption bis 19 Uhr.',pid='ChIJI6NT8O9FHw0RdLOFmRzytrc')
P('pen2','Parkplatz am Hafen','Peniche',39.3528,-9.37848,1,0,'2 bis 3 €','Google 4,4 (18)','Offener Platz neben der Festung, auch Buchten für Busse und Anhänger.','Nur Münzen.',pid='ChIJjQ1pgghGHw0RTUc91IqyDME')
P('ilh1','Parkplatz am Schifffahrtsmuseum','Ílhavo',40.6044,-8.66602,1,0,'kostenlos','Google 4,6 (3.520) für das Museum','Laut Besuchern viele Plätze direkt vor der Tür.','Ohne Aufsicht.',pid='ChIJHwhsjTG9Iw0RQ2xDNzwFMws')
P('por1','Parque Dantas','Porto',41.13564,-8.61062,3,1,'rund 2 € pro Stunde, 22,50 bis 25 € für 24 Stunden','Google 4,4 (256)','Tag und Nacht Personal vor Ort, rund fünf Minuten zur Brücke Dom Luís. Das Personal winkt auch Camper mit 7,50 m hinein.','Enge Zufahrt und klein: früh kommen. Nur bar.',pid='ChIJSVemHJxlJA0RNsf3qpZ0SEs')
P('por2','Parking Afurada','Porto',41.14285,-8.64818,1,1,'kostenlos','Google 4,4 (20)','Am Fischerhafen in Gaia, flach, Camper stehen hier.','Samstags 5 bis 16 Uhr Halteverbot wegen des Markts. Ein Mann verlangt unberechtigt 10 €.',pid='ChIJ451VY4xlJA0R05nJl_6Efaw')
P('mat1','Parkplatz Rua Edmundo Alves Ferreira','Matosinhos',41.18206,-8.68099,1,0,'kostenlos','Google 5,0 (3)','Offen und geräumig, laut Gästen sicher.','Kaum Berichte. Die SABA-Parkplätze am Markt sind Parkhäuser.',pid='ChIJE69sCf9vJA0RkjmU9XAx-kg')
P('via1','Campo da Agonia','Viana do Castelo',41.69143,-8.83657,2,0,'3 € für 24 Stunden, erste Stunde frei','Google 4,1 (284)','Riesiger offener Platz mit Schranke und besetzter Kasse.','Bei Festen staut es sich an der Ausfahrt. Zum Stadtfest im August vorher prüfen, ob er offen ist.',pid='ChIJ-Va5LtbJJQ0RmkRZHc5Z6fg')
# ------------------------------------------------ Galicien
P('agu1','Parkplatz Monte Santa Trega','A Guarda',41.88872,-8.87094,1,0,'Eintritt pro Auto und Person, bar','Google 4,1 (12)','Kurz unter dem Gipfel, an der Zufahrt sitzt ein Kassenhäuschen.','Wenige Plätze.',pid='ChIJSVjocqnBJQ0Ru4rGVTsArKo')
P('vig1','Parking Vigo La Guía','Vigo',42.25141,-8.69424,3,1,'vor Ort erfragen','Google 4,5 (298)','Geschlossenes Tor mit Personal, für Camper ausgestattet. Bus vor dem Tor in die Stadt und zum Fährhafen.','Personal von 9:30 bis 20 Uhr.',pid='ChIJGVBmQvdjLw0RK4udvUpWggo')
P('vig2','Strandparkplatz Samil','Vigo',42.21117,-8.77512,1,0,'kostenlos','Google 4,3 (89)','Großer Platz am Strand.','Campingverhalten verboten, keine Aufsicht.',pid='ChIJOWds44uLJQ0RHABtE-ebKm4')
P('pon1','Área de autocaravanas','Pontevedra',42.43327,-8.63539,2,1,'nicht angegeben, höchstens 72 Stunden','Google 4,4 (1.196)','Am Fluss, die Polizei kontrolliert täglich. Zehn Minuten in die Altstadt.','Oft voll, gegen 11 Uhr werden Plätze frei. Einem Gast wurde eine Matte gestohlen.',pid='ChIJGXDZqblxLw0RMgJxybyNTwk')
P('aro1','Parkplatz am Naturpark Carreirón','Illa de Arousa',42.53031,-8.8721,1,0,'3 € am Tag','Google 4,6 (1.705) für den Park','Große Fläche am Ende der Zufahrtsstraße, Strandbar am Eingang.','Im Sommer früh voll, Lage ungefähr.',ung=1)
P('cor1','Parkplatz Dunas de Corrubedo','Ribeira',42.58455,-9.04478,1,0,'kostenlos','Google 3,8 (127)','Großer offizieller Platz beim Besucherzentrum.','Kein Schatten, keine Aufsicht.',pid='ChIJn52lPs0wLw0Rz9U0mfE6vmo')
P('eza1','Parkplatz am Wasserfall','Dumbría',42.91256,-9.12308,1,1,'kostenlos','Google 4,3 (23)','Laut Gästen Platz für alle Fahrzeugarten.','Zur Lichtschau sehr voll.',pid='ChIJMXNjfEnTLg0RVzqh9IxLfOw')
P('fis1','Parkplatz am Kap Fisterra','Fisterra',42.88681,-9.2721,1,1,'kostenlos','Google 4,5 (188)','Groß, tagsüber immer Besucher, zum Friedhof geht ihr die Straße zurück.','Schräg: Handbremse und Gang. Der Hafenparkplatz im Ort ist für Wohnmobile verboten.',pid='ChIJDR0SbCEtKQ0RTdjiu1857BA')
P('tou1','Parkplatz am Leuchtturm','Muxía',43.05338,-9.29772,1,0,'kostenlos','Noch keine Bewertung','Eingetragener Parkplatz am Leuchtturm.','Sehr abgelegen, keine Aufsicht.',pid='ChIJ1QrFHAA3KQ0RV7VIPXGtRBQ')
P('san1','Aparcadoiro dos Salgueiriños','Santiago de Compostela',42.89475,-8.53292,2,1,'vor Ort erfragen, eine Seite ist gratis','Google 3,9 (697)','Bus- und Wohnmobilparkplatz mit Zugangskontrolle und großen Buchten. Bus 1 hält davor.','An der Einfahrt wird der Ausweis verlangt. Daneben liegt der freie, unbewachte Teil.',pid='ChIJO80R8FX-Lg0R6IZQ6g8SMkw')
P('aco1','Marina Coruña','A Coruña',43.36954,-8.38775,3,1,'rund 33 € für 24 Stunden','Google 3,6 (451)','Umzäunt, Kameras und Personal, zehn Minuten in die Altstadt.','Teuer, nachts manchmal laut.',pid='ChIJN1YLUYJ7Lg0RpDbSXhPi7Eo')
P('aco2','Parkplatz am Herkulesturm','A Coruña',43.38391,-8.40219,1,0,'kostenlos','Google 3,7 (58)','Groß, ohne Zeitlimit, unter der Woche immer Platz.','Keine Aufsicht. Im Sommer voll.',pid='ChIJA6RIKgB9Lg0RSbJTKrCy1sM')
P('aco3','Parkplatz Monte de San Pedro, West','A Coruña',43.37684,-8.43527,2,0,'kostenlos','Google 4,8 (65)','Großer Platz oben am Park, laut einem Gast mit Wachmann. 10 bis 22 Uhr.','Zeitweise Baustelle.',pid='ChIJZTH33S59Lg0R61kGZ3JrjNI')
P('fer1','Área de autocaravanas A Malata','Ferrol',43.49325,-8.23991,1,1,'kostenlos','Google 4,1 (414)','Viele Plätze, etwa 20 Minuten zu Fuß in die Stadt.','Keine Aufsicht.',pid='ChIJf6A-MB52Lg0R2u0Ek4hGY8U')
P('eum1','Aparcadoiro Fragas do Eume','Pontedeume',43.42809,-8.1299,1,0,'kostenlos','Google 4,5 (135)','Offizieller Parkplatz mit Infozentrum und Bar. Von hier geht oder radelt ihr die Talstraße zum Kloster, rund 7 km.','Ostern und im Sommer ist die Talstraße für Autos gesperrt. Der Pendelbus fiel 2026 zeitweise aus: vorher prüfen.',pid='ChIJeevxM1QLLg0RqxHgGOybUnE')
P('fuc1','Städtischer Parkplatz Fuciño do Porco','O Vicedo',43.70951,-7.6143,2,1,'kostenlos','Google 4,3 (201)','Viel Platz, auch Camper stehen hier. Durch den Wald etwa 1 km zum Steg.','Im August nur mit Reservierung.',pid='ChIJBYnnkVgPMg0RqwIKe3QZXN0')

# Vorhandene Camping- und Stellplätze der Seite, die zugleich als Tagesparkplatz taugen: Schlüssel (n = Schlafplatz im Landesinneren, c = Stellplatz), Name, Stufe
BASIS = [('n','Camping Azilan',2),('n','Camping Amazigh',2),('n','Camping Municipal',2),('n','Camping Jurassique',2),('n','Camping Tissirt',2),('n','Camping Hakkou',2),('n','Les Pyramides',2),('n','La Liberté',2),('n','Camping Les Tamaris',2),('n','Camping Tizmoutine',2),('n','Camping Le Soleil',2),('n','Camping Aït Oudinar',2),('n','Berbère de la Montagne',2),('n','Camping Chabab Saghro',2),('n','Camping Amridil',2),('n','Camping Ouarzazate',2),('n','Camping Atlas View',2),('n','Camping Toubkal',2),('n','Camping du Jardin',2),('n','Camping Tazka',2),('n','Camping Aourir',2),
 ('c','Camping El Barco, Sidi Ifni',2),('c','Camping Ocean Point, Imsouane',2),('c','Sidi Kaouki Beach Camping',2),('c','Área de Autocaravanas de Tarifa',1),('c','Valdevaqueros Motorhome Spaces',2),('c','Camping Alvor',2),('c','Camping do Serrão, Aljezur',2),('c','Camping-Car Park Lavos',2),('c','Parque Autocaravanas Figueira da Foz',1),('c','Stellplatz Avenida do Cabedelo, Viana',1),('c','Área O Faro, San Vicente do Mar',2),('c','Strandparkplatz in Nigrán',1),('c','Área O Campo, Fisterra',2),('c','Camping Tinbar, Tiznit',2),('c','Camping municipal, Safi',2),('c','Le Nid du Hibou, Moulay Bousselham',2),('c','Aveiro, Canal de São Roque',1),('c','Zedernwald bei Azrou',1),('c','Bergsee Aguelmame Sidi Ali',1),('c','Gîte d’étape Gorges de Ziz, Ifri',2),('c','La Source Bleue, Meski',2),('c','Camping Tête de Lion, Tafraoute',2),('c','Camping Ancoradoiro, Muros',2)]

# Kein belegter Platz am Ort: was stattdessen gut geht
OHNE = {
 'n53':'In Moulay Idriss gibt es für 6 m kaum Platz, der Terrassenparkplatz ist laut Gästen für Wohnmobile unmöglich. Lasst den Camper an den Ruinen von Volubilis stehen und nehmt ein Taxi hinauf. Mit dem Rad sind es rund 4 km bergauf.',
 'n55':'Die Zufahrt zur Geisterstadt ist eine schlechte Piste. Lasst den Camper am Campingplatz in Midelt und fahrt mit einem Fahrer oder Guide.',
 'n60':'Nur mit Geländewagen und Fahrer erreichbar. Camper am Campingplatz Tissirt oder Hakkou lassen und dort abholen lassen.',
 'n59':'Freie Wüste, die letzten Kilometer sind Piste. Einen Parkplatz oder Wächter gibt es nicht. Am besten den Camper in Rissani lassen und mit Fahrer hin.',
 'p15':'Die Schächte liegen neben der Straße nach Erfoud. Haltet an einem der Teezelte, die Besucher hinunterlassen, dann ist jemand beim Wagen. Einen eingetragenen Parkplatz haben wir nicht gefunden.',
 'n58':'Kein eingetragener Parkplatz gefunden. Die Museen und Werkstätten liegen an der Straße: vor dem Eingang im Blick des Personals parken.',
 'p14':'Kein eingetragener Parkplatz gefunden. Im kleinen Dorf vor dem Musikhaus halten und den Gastgebern Bescheid geben. Oder mit dem Rad ab Merzouga, nur früh am Tag.',
 'nw4':'Kein Parkplatz eingetragen, die Straße ist laut Gästen nur teils geteert. Mit dem Rad ab Merzouga oder mit einem Fahrer. Nicht in weichen Sand fahren.',
 'n62':'Kein eingetragener Parkplatz gefunden. Das Museum liegt an der N10 und der Besitzer ist meist da: direkt am Eingang halten und kurz fragen.',
 'nw6':'Kein eingetragener Parkplatz gefunden. An einem der Hotels bei Tamellalt mit Blick auf die Felsen einkehren und dort stehen lassen.',
 'p23':'Die Zufahrt zur Oase endet an Gästehäusern. Dort mit Einkehr parken und vorher anrufen, ob ihr mit 6 m durchkommt. Sonst den Camper am Campingplatz Ouarzazate lassen und ein Taxi nehmen.',
 'p27':'Kein eingetragener Parkplatz gefunden. Direkt vor der Teppich-Kooperative halten, damit jemand ein Auge darauf hat.',
 'p31':'Kein eingetragener Parkplatz gefunden. Am Maison d’hôtes Oasis de Tiout anfragen, dort empfängt euch die Familie, und zu Fuß durch die Palmen gehen.',
 'p34':'Nicht mit dem Camper durch die Schlucht: Die Straße ist schmal, Palmen hängen tief, und auf der Runde fehlten Brücken. Ab Tafraoute mit Taxi oder Guide.',
 'p36':'Kein Parkplatz belegt, enge Bergstraße. Am sichersten mit einem Guide ab Taroudant oder Agadir, oder nur Inoumar besuchen: Dort gibt es einen Parkwächter.',
 'p37':'Kein Parkplatz belegt, enge Bergstraße. Am sichersten mit einem Guide ab Taroudant oder Agadir, oder nur Inoumar besuchen: Dort gibt es einen Parkwächter.',
 'p38':'Kein Parkplatz belegt, enge Bergstraße. Beim Wächter der Speicherburg nach einem Platz im Dorf fragen und ihm ein Trinkgeld fürs Aufpassen geben.',
 'p39':'Kein Parkplatz belegt. Die Speicherburg liegt an der R105. In der Burg ist ein Gästehaus: vorher anrufen und unten am Aufgang parken.',
 'a9':'Der Palast ist heute ein Hotel mit Museum. Beim Anmelden nach einem Stellplatz für 6 m und 2,80 m fragen.',
 'p56':'Einen eigenen Eintrag für den Parkplatz haben wir nicht gefunden. Vorher beim Park fragen, ob ihr mit 2,80 m Höhe aufs Gelände kommt, sonst Taxi ab Agadir.',
 'p57':'Lasst den Camper unten und nehmt die Seilbahn. Der überdachte Parkplatz an der Talstation ist für 2,80 m nicht bestätigt, deshalb besser am Platz Bijaouane parken.',
 'p58':'Der Zugang ist nur mit Führung sinnvoll. Vorher klären, wo ihr am Tor stehen könnt. Am Südeingang bei Massa gibt es einen Parkplatz am Ökomuseum mit vielen Guides.',
 'a11':'Kein eingetragener Parkplatz gefunden. Ab Agadir mit dem Taxi oder vorher dort nachfragen.',
 'p72':'Sehr dichter Markt, für den Camper ungeeignet. Ab Agadir mit dem Taxi.',
 'nw8':'Kein eingetragener Parkplatz gefunden. An der Quad-Station an der Straße fragen, dort ist den ganzen Tag jemand.',
 'nw10':'Kein eingetragener Parkplatz gefunden. Den Camper in Sidi Kaouki lassen und eine Tour ab dort nehmen, oder vorher im Restaurant Perle de Sidi Mbarek fragen.',
 'n9':'Kein eigener Eintrag gefunden. Das Töpferdorf liegt am Stadtrand mit Platz vor den Läden: dort halten, wo die Verkäufer euch sehen.',
 'a23':'Kein eingetragener Parkplatz gefunden. Am Tor des Parks nach einem Wächter schauen oder ab Tanger mit dem Taxi.',
 'a24':'Kein eingetragener Parkplatz gefunden. Beim Wasserpark vorher nach Platz für 6 m fragen, sonst Taxi ab Tanger.',
 'n28':'In Caldas haben wir nur eine Tiefgarage gefunden, die kommt mit 2,80 m kaum infrage. Ab dem Stellplatz in Foz do Arelho mit Bus oder Taxi.',
 'n34':'','n29':'Am Museum gibt es nur wenige Plätze an einer schmalen Sandstraße.',
 'nw23':'Kein eingetragener Parkplatz gefunden. Den Camper am Stellplatz in Figueira lassen, die Räder haben hier einen kräftigen Anstieg vor sich.',
 'nw24':'Kein eigener Eintrag für den Parkplatz gefunden. Am besetzten Infozentrum in Salreu halten, montags geschlossen.',
 'nw25':'Kein Parkplatz belegt. Von der Straße sind es etwa 15 Minuten zu Fuß. Einsam gelegen: nichts Sichtbares im Wagen lassen und kurz bleiben.',
 'n41':'Kein eingetragener Parkplatz gefunden. Der kleine Hafen liegt direkt am Museum: gut sichtbar im Ort parken.',
 'n42':'Die Zufahrt ist eine holprige Piste. Mehrere Gäste sind umgekehrt. Besser ab Camariñas mit dem Rad oder zu Fuß.',
 'nw33':'Kein eigener Eintrag für den Parkplatz gefunden. Am Eingang mit Picknickplatz ist an Wochenenden viel los, unter der Woche ist es einsam.',
 'n52':'Nicht durch das Dorf neben der Festung fahren, die Gassen sind zu eng. Von Ferrol außen herum fahren oder mit dem Rad, die Strecke ist sehr hügelig.',
}
OHNE = {k: v for k, v in OHNE.items() if v}
# Zusatz je Ort und Platz, wenn der Weg nicht einfach der Luftlinie folgt
HIN = {('n8','rab2'):'über die Brücke, mit der Tram oder dem Ruderboot',('a46','por1'):'über die Brücke Dom Luís',('a48','por1'):'über die Brücke Dom Luís',('n7','ess1'):'am Strand entlang bei Ebbe',('n7','ess2'):'am Strand entlang bei Ebbe'}
# Diese Verbindungen gibt es nicht (Wasser oder Schlucht dazwischen)
NICHT = {('a42','alm1'),('a47','por2'),('a48','por2'),('a46','por2')}

KRIT = dict(
 gut=['Eine Schranke, ein Tor oder ein Ticket: Wer hinein und hinaus fährt, wird gesehen.','Ein Wächter mit Weste oder ein besetztes Kassenhäuschen, am besten auch noch abends.','Ein Preisschild an der Einfahrt. Wo Preise hängen, gibt es selten Streit.','Andere Camper oder Reisebusse stehen schon da.','Belebt und hell: Café, Museum, Polizei oder Feuerwehr nebenan.','Unter freiem Himmel ohne Balken. Ihr braucht 2,80 m Höhe, Dachaufbauten kommen dazu.'],
 weg=['Glasscherben am Boden. Dann wieder fahren.','Jemand rennt euch entgegen, drängt oder will den Schlüssel.','Leerer Wander- oder Strandparkplatz, von der Straße nicht zu sehen.','Autobahnraststätten für längere Pausen.','Ein Balken oder Schild unter 3 m Höhe.'],
 tun=['Den Wächter grüßen, den Preis vorher klären und Kleingeld bereithalten. In Marokko sind am Tag 5 bis 20 DH üblich, für Camper auch mehr.','Mit dem Heck dicht an eine Wand, damit Hecktüren und Räder schwer zu erreichen sind.','Räder mitnehmen oder mit einem starken Schloss am Träger und zusätzlich untereinander sichern.','Vorhänge zu, nichts Sichtbares im Fahrerhaus, Handschuhfach leer und offen.','Pässe, Geld und Geräte mitnehmen oder in einen verschraubten Tresor legen.','Foto vom Wagen, vom Platz und vom Preisschild machen.'],
 src=[['VanLifeFamily: Sicherheit in Spanien','https://www.vanlifefamily.uk/spain/campervan-safety-in-spain-tips-for-a-worry-free-family-road-trip'],['CamperStyle: Schutz vor Einbruch','https://camperstyle.com/protecting-your-caravan-or-motorhome-from-break-ins-and-theft-46323/'],['Vicarious Media: Parken in Spanien und Portugal','https://www.vicarious-shop.com/blogs/vicarious-view/motorhome-parking-in-spain-and-portugal']])
FUSS, RAD = 4.5, 13 # km/h
def km(a, b, c, d): return 111.2 * math.hypot(a - c, (b - d) * math.cos(math.radians(a)))
# Dieselben Plätze stehen mit Erfahrungsberichten in sicher.py: eigener Schlüssel -> Name dort. Deren Stufe gilt.
GLEICH = {'fes1':'Parking Aïn Azliten','fes2':'Parking Bab Jdid – Rcif','fes3':'Parking Bab Guissa','fes0':'Parking Bin Lamdoun','sef1':'Parkplatz am Busbahnhof','azr1':'Parkplatz am Cèdre Gouraud','azr2':'Parking du Centre','ris1':'Parkplatz am Souk','tin3':'Panorama Toudgha','tod1':'Parkplatz in der Todra-Schlucht','dad1':'Aussichtsparkplatz Dadès','oua2':'Parkplatz Atlas-Studios','abh1':'Parkplatz im Ort','tar1':'Parking El Asswar','tar2':'Parking Benyara','tar3':'Parking Bab Targhount','tar0':'Parkplatz Route Privée','taf1':'La Palmeraie','aga3':'Parkplatz Souk El Had','aga1':'Parkplatz Talborjt','aga2':'Parking Bijaouane','par1':'Parkplatz Paradise Valley','leg1':'Legzira, Platz über dem Strand','che1':'Parking Lahfid, Av. Allal Ben Abdellah','akc1':'Parking Akchour','vol1':'Parkplatz an den Ruinen von Volubilis','mek1':'Parking Zine El Abidine','ess1':'Parking Rédouane','ess2':'Parking Bab Marrakech','cas1':'Parkplatz an der Moschee Hassan II.','rab1':'Parking Bab Al Had, Rabat','elj1':'Parkplatz am Strand beim Ibis','tan0':'Parking Bab El Marsa','tan1':'Parking Merkala','asi1':'Bewachter Parkplatz Asilah'}
def bauen(pois, nights, camps, sicher):
    """Ergänzt jeden Ort um pk = [[Schlüssel, Minuten, Art, Hinweis]], Art f zu Fuß, r mit dem Rad."""
    pl = {k: dict(v) for k, v in PLATZ.items()}
    for a, n, s in BASIS:
        L = nights if a == 'n' else camps; i = [i for i, x in enumerate(L) if x['n'] == n]
        if not i: print('parken: fehlt', n); continue
        x = L[i[0]]; k = ('b' if a == 'n' else 'c') + str(i[0])
        pl[k] = dict(n=n, hub='', la=x['la'], lo=x['lo'], s=s, h=1, pr=x.get('pr') or x.get('kt', ''), no='', t='Schlafplatz auf unserer Seite, auch als Basis für den Tag. Fragt, ob ihr nur tagsüber stehen könnt.' if s == 2 else 'Stellplatz auf unserer Seite, ohne Aufsicht.', w='', g=x['g'], u=('#nacht/' if a == 'n' else '#platz/') + str(i[0]), **({'p4': x['p4']} if x.get('p4') else {}))
    # Gemeinsame Stufe l: A bis D aus sicher.py, sonst aus der Aufsicht abgeleitet
    for x in pl.values(): x['l'] = {3: 'B', 2: 'B' if x.get('u') else 'C', 1: 'C', 0: 'D'}[x['s']]
    N = {x['n']: i for i, x in enumerate(sicher)}; assert not set(GLEICH.values()) - set(N), set(GLEICH.values()) - set(N)
    for i, q in enumerate(sicher):
        k = next((k for k, n in GLEICH.items() if n == q['n']), None); u = f'#park/k{i}'
        if k: x = pl[k]; q['h'] = x['h']
        else:
            if any(km(q['la'], q['lo'], x['la'], x['lo']) < .06 for x in pl.values()): continue # schon als Schlafplatz dabei
            k = f'k{i}'; x = pl[k] = dict(hub=q['hub'], h=0, no='', t=q['t'], w=q['w'], s=0)
        s = 0 if q['s'] == 'D' else 2 if q['s'] < 'C' else min(x['s'] or 1, 2) if x['s'] else 1
        x.update(n=q['n'], la=q['la'], lo=q['lo'], g=q['g'], l=q['s'], u=u, s=3 if q['s'] == 'A' or (q['s'] == 'B' and x['s'] == 3) else s, pr=dict(q['f']).get('Kosten', x.get('pr', '')))
    for p in pois:
        D = sorted((km(p['la'], p['lo'], x['la'], x['lo']) * 1.3, k) for k, x in pl.items())
        D = [(d, k) for d, k in D if (p['id'], k) not in NICHT]
        fu = [(round(max(1, d / FUSS * 60)), k) for d, k in D if d / FUSS * 60 <= 30.5]
        ra = [(round(max(2, d / RAD * 60)), k) for d, k in D if d / FUSS * 60 > 30.5 and d / RAD * 60 <= 40]
        w = lambda m, k: m + {'A': 0, 'B': 4, 'C': 12 if pl[k]['s'] > 1 else 24}[pl[k]['l']] + (4 if pl[k]['h'] < 0 else 0)
        gut = sorted([(w(m, k), m, k) for m, k in fu if pl[k]['s']])[:3]
        out = [[k, m, 'f'] for _, m, k in gut]
        best = max([pl[o[0]]['s'] for o in out], default=0)
        if best < 2: out += [[k, m, 'r'] for _, m, k in sorted([(w(m, k), m, k) for m, k in ra if pl[k]['s'] > best])[:2 if not out else 1]]
        for o in out:
            h = HIN.get((p['id'], o[0]));  o += [h] if h else []
        p['pk'] = out
        nein = [k for m, k in fu if pl[k]['s'] == 0]
        if nein: p['pkn'] = nein
        if p['id'] in OHNE: p['pkt'] = OHNE[p['id']]
    assert not set(OHNE) - {p['id'] for p in pois}
    ben = {o[0] for p in pois for o in p['pk']} | {k for p in pois for k in p.get('pkn', [])}
    return {k: v for k, v in pl.items() if k in ben}
if __name__ == '__main__':
    import json, pathlib
    d = json.loads((pathlib.Path(__file__).parent / 'data.json').read_text(encoding='utf8')); pl = bauen(d['pois'], d['nights'], d['camps'])
    for p in d['pois']: print(p['id'], p['n'][:34], '|', p['hub'], '|', ' ; '.join(f"{o[0]} s{pl[o[0]]['s']} {o[1]}{o[2]}" for o in p['pk']) or '--', '| X' + ','.join(p['pkn']) if p.get('pkn') else '', '| T' if p.get('pkt') else '')
    print(len(pl), 'Plätze', set(PLATZ) - set(pl)); print('OHNE ALLES', [p['id'] for p in d['pois'] if not p['pk'] and not p.get('pkt')])
