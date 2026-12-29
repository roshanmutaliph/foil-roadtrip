"""Schlafplätze: was sie auszeichnet, was Gäste zuletzt schrieben, dazu besonders schöne Plätze in der Natur.
Kommentare werden NIE wörtlich übernommen (Nutzungsbedingungen von Park4Night), nur eigene Kurzfassungen. Die Originale öffnet ein Link.
P4N: Park4Night-Nummer je Platz. AUS: was den Platz auszeichnet. KO: Kurzfassung der neuesten Kommentare, Zeitraum. Stand 27.12.2026."""
STAND = '27.12.2026'
P4N = {
 'Camping Azilan': 29341, 'Camping Zerhoune Belle Vue': 45670, 'Hôtel Diamant Vert, Camping': 29666, 'Camping Amazigh': 46549, 'Euro Camping': 444589,
 'Camping Jurassique': 45816, 'Camping Tissirt': 67890, 'Les Pyramides': 47641, 'Camping Les Tamaris': 47858, 'Camping Aït Oudinar': 171976, 'Camping Amridil': 31448,
 'Camping Atlas View': 67112, 'Camping L’Escale de Ouarzazate': 21351, 'Camping Toubkal': 21280, 'Grand Camping de Taroudant': 110449, 'Camping du Jardin': 21341, 'Camping Aourir': 7816,
 'Camping Said, El Mansouria bei Mohammedia': 18030, 'Le Nid du Hibou, Moulay Bousselham': 464478, 'Camping municipal, Safi': 475630,
 # über Name und Koordinaten zugeordnet am 29.12.2026
 'Ksar Timnay': 30904, 'Camping Hakkou': 21560, 'La Liberté': 110630, 'Camping Tizmoutine': 396976, 'Berbère de la Montagne': 68447, 'Camping Chabab Saghro': 115808, 'Camping Ouarzazate': 13362,
 'PK25': 2550, 'Menzah Bellota, bei Ouezzane': 111671, 'Motel Rif, Ouezzane': 47631, 'Camping Targa, Tiznit': 388312, 'Parking Bab Al Had, Rabat': 109141, 'Área Caños de Meca': 191155,
 'Sanlúcar AC Parking': 17963, 'Orbitur Costa da Caparica': 22875, 'Área Autocaravanas Sevilla': 399458, 'Parque de Campismo de São Torpes': 23784, 'Aveiro, Canal de São Roque': 17364, 'Área de Autocaravanas de Muxía': 686415, 'Camping Lago Mar, Muxía': 427920,
}
AUS = {
 'Camping Azilan': 'Ruhige Lage im Grünen über der blauen Stadt, mit weitem Blick. Zur Altstadt geht es über Treppen, etwa eine Viertelstunde.',
 'Camping Zerhoune Belle Vue': 'Schlafen zwischen Olivenbäumen, sehr still, mit einfacher Küche am Platz und den Römerruinen von Volubilis um die Ecke.',
 'Hôtel Diamant Vert, Camping': 'Großer grüner Platz weit draußen, mit sauberen Duschen und ruhigen Nächten.',
 'Parking Aïn Azliten': 'Näher kommt ihr mit dem Camper nicht an die Medina: zwei Minuten bis zum Tor, bewacht und fast eben.',
 'Camping Amazigh': 'Schlichter Platz in der Natur zwischen Ifrane und Azrou, mit herzlichem Betreiber und frischem Brot am Morgen. Ein Hof mit Honig und Kirschen liegt gleich nebenan.',
 'Ksar Timnay': 'Lehmburg-Hotel mit Pool und Restaurant auf der Hochebene. Hier könnt ihr nach dem Pass einfach ankommen.',
 'Camping Municipal': 'Nur eine Notlösung: günstig, legal und mitten in der Stadt.',
 'Camping Jurassique': 'Mitten in der Ziz-Schlucht mit Blick auf die Felswände. Ebene, großzügige Plätze, heiße Duschen, gutes Essen und mit Salam ein sehr herzlicher Gastgeber.',
 'Camping Tissirt': 'Kleiner, sauberer Familienplatz am Palmenhain. Ali führt euch durch Dorf und Gärten und kocht Tajine.',
 'Les Pyramides': 'Die Dünen beginnen direkt am Platz. Abends sind noch Quads zu hören, danach nur noch Wüste.',
 'Camping Les Tamaris': 'Tee zur Begrüßung, abends ein Feuer, dazu Führungen durch Ksar und Palmenhain. Von allen Plätzen im Süden bekommt er mit das herzlichste Lob.',
 'Camping Aït Oudinar': 'Klein, sehr sauber und ruhig am Fluss im Dadès-Tal. Ibrahim empfängt euch mit Tee und Kuchen.',
 'Camping Amridil': 'Garten mit Pool in der Oase, freundliches Team, gutes Restaurant, und die Kasbah Amridil liegt gleich daneben.',
 'Camping Atlas View': 'Winziger Platz einer Familie mit Blick ins Tal und Gärten am Fluss. Morgens dürft ihr beim Brotbacken im Holzofen zusehen.',
 'Camping L’Escale de Ouarzazate': 'Geräumig und sauber, mit Pool und Blick auf den verschneiten Atlas.',
 'Camping Toubkal': 'Abgegrenzte Kiesplätze mit schöner Aussicht, sehr gepflegtes Sanitär und ein niedriger Preis.',
 'Grand Camping de Taroudant': 'Fast europäischer Standard: Plätze zwischen Hecken, saubere heiße Duschen, gute Waschmaschinen. Der Bus in die Stadt hält vor dem Tor.',
 'La Palmeraie': 'Viel Platz zwischen Palmen und rosa Granitfelsen, sehr ruhig und mit freundlichen Wächtern.',
 'Camping Aourir': 'Abgelegen in den Bergen hinter der Küste, still, mit Ziegen am Gegenhang. Nach Agadir sind es rund 25 Minuten.',
 'Camping El Barco, Sidi Ifni': 'Ihr steht direkt am Strand, für wenig Geld und mit freundlichen Leuten. Alles andere ist einfach.',
 'Camping Ocean Point, Imsouane': 'Zu Fuß sind es zehn Minuten zum Strand Cathedral. Mehr als die Lage solltet ihr nicht erwarten.',
 'Camping Soleil, Sidi Kaouki': 'Gepflegter Platz nah am breiten Strand, der Bus nach Essaouira fährt im Ort ab.',
 'Wohnmobilparkplatz Oualidia': 'Günstiger, ruhiger Stopp mit Wasser und Entsorgung. Ali bringt abends Tajine mit dem Moped.',
 'Camping Said, El Mansouria bei Mohammedia': 'Ruhiger Familienplatz mit außergewöhnlich hilfsbereiten Leuten, Strand und Laden um die Ecke.',
 'Le Nid du Hibou, Moulay Bousselham': 'Ein paar Plätze mitten in einer Familie, Essen aus der eigenen Küche und Bootstouren mit dem Vogelkenner Mohammed.',
 'Bewachter Parkplatz Asilah': 'Zu Fuß in fünf Minuten in der Altstadt, mit Blick auf den Hafen.',
}
KO = {
 'Camping Azilan': ('Meist 4 oder 5 Sterne: ruhig, sauber, netter Betreiber, tolle Aussicht. Ein Gast hatte kein warmes Wasser. Duschen kostet 10 DH extra, viele Plätze sind schräg. Das Taxi zurück aus der Stadt kostet rund 30 DH.', '23. bis 27.12.2026'),
 'Camping Zerhoune Belle Vue': ('Viel Lob für Ruhe, Grün und Essen. Zwei Gäste ärgerten sich über einen aufdringlichen Händler auf dem Platz, einer gab deshalb nur einen Stern. Laut Park4Night wird gerade gebaut.', '18. bis 26.12.2026'),
 'Hôtel Diamant Vert, Camping': ('Von 1 bis 5 Sternen ist alles dabei. Gelobt werden Duschen und Nachtruhe, kritisiert Baumfällarbeiten und überteuerte Taxis und Touren am Tor (einmal 40 €). Nehmt lieber ein Taxi von der Straße.', '22. bis 26.12.2026'),
 'Parking Aïn Azliten': ('Alle fünf Gäste geben 5 Sterne: sicher, hilfsbereites Personal, gutes Internet, sofort in der Medina. Sonntags wird es sehr voll.', '6. bis 27.12.2026'),
 'Camping Amazigh': ('4 bis 5 Sterne. Gäste nennen den Platz einfach, still und persönlich, der Betreiber spricht Englisch.', '12. bis 27.12.2026'),
 'Camping Municipal': ('Deutlicher Abstieg: Nur zwei der etwa acht Toiletten gingen, das Sanitär war stark verschmutzt. Strom und Entsorgung funktionieren, die Nächte sind ruhig.', '14. bis 25.12.2026'),
 'Camping Jurassique': ('4 bis 5 Sterne. Begeistert sind alle von der Aussicht und vom Gastgeber. Manchmal stehen Reisegruppen auf dem Platz. Rund 100 DH.', '7. bis 23.12.2026'),
 'Camping Tissirt': ('Fast nur 5 Sterne für Ali, die Spaziergänge und die Tajine. Das Wasser heizt die Sonne, warm wird es also nachmittags. Ein Gast gab 2 Sterne: kein Abfluss für Grauwasser, schwaches Internet.', '21.10. bis 14.12.2026'),
 'Les Pyramides': ('Gelobt werden Lage und Freundlichkeit. Sanitär ist in Ordnung, aber alt, der Strom fällt zeitweise aus. Quads fahren bis etwa 22 Uhr. Seit April schrieb niemand mehr.', '22.1. bis 13.4.2026'),
 'Camping Les Tamaris': ('Fünfmal 5 Sterne: Omar und Abdou kümmern sich um alles, die Anlage ist sehr gepflegt. 100 DH.', '17. bis 25.12.2026'),
 'Camping Aït Oudinar': ('Fünfmal 5 Sterne: sehr sauber, heiße Duschen, ebene Plätze, Berberpizza vom Hausherrn.', '21. bis 27.12.2026'),
 'Camping Amridil': ('Garten, Pool und Restaurant kommen gut an, Schatten ist knapp. Ein Gast gab 2 Sterne wegen kalter Dusche, altem Sanitär und Magenproblemen.', '20.7. bis 30.10.2026'),
 'Camping Atlas View': ('Durchweg 5 Sterne: Minztee zur Begrüßung, neue und sehr saubere Duschen, heißes Wasser. 100 DH für die Nacht, 150 DH für die Hähnchen-Tajine. In älteren Kommentaren störte der Gebetsruf am frühen Morgen.', '13.11. bis 5.12.2026'),
 'Camping L’Escale de Ouarzazate': ('4 bis 5 Sterne für Sauberkeit, Platz und Pool. Die Kommentare sind aus dem Frühjahr.', '2.2. bis 10.3.2026'),
 'Camping Toubkal': ('Viermal Lob für Plätze, Sanitär und Preis. Einen Stern gab es von einer Gruppe mit zwei langen Gespannen, die sich nicht auf mehrere Plätze stellen durfte. Für euren Transit ist das kein Thema.', '20. bis 27.12.2026'),
 'Grand Camping de Taroudant': ('Überwiegend 4 bis 5 Sterne, besonders für Platzwart Hassan und das Sanitär. Streitpunkt ist die Straße: Einer fand sie viel zu laut, ein anderer schlief gut. Sucht einen Platz weit hinten.', '13.10. bis 11.12.2026'),
 'La Palmeraie': ('Ruhig und weitläufig, 15 DH für den Wächter, Wasser 40 DH. Der Bereich für Camper liegt inzwischen auf der anderen Seite der Schule. Nach Regen wird es im Westen matschig, auf Glasscherben achten.', '10.11. bis 13.12.2026'),
 'Camping Aourir': ('4 bis 5 Sterne: sehr ruhig, schöne Umgebung, sauberes Sanitär, Brot am Platz. Die Duschen sind mal warm, mal kalt, der Pool war trüb. Taxi nach Agadir und zurück rund 30 €.', '1. bis 26.11.2026'),
 'Camping El Barco, Sidi Ifni': ('Zuletzt 4 Sterne von mehreren Gästen: Lage und Leute sind super, Dusche und Toilette gehen in Ordnung. 70 DH mit Strom, bei längerem Aufenthalt weniger. Der Gesamtschnitt ist schlechter.', '1. bis 21.12.2026'),
 'Camping Ocean Point, Imsouane': ('Zwei Welten: Im Oktober zweimal 1 Stern wegen Ungeziefer, Abwassergeruch und kaputtem Sanitär. Im November und Dezember zweimal 4 Sterne mit sauberen, heißen Duschen. Laute Hunde. 80 DH ohne Strom.', '30.9. bis 18.12.2026'),
 'Camping Soleil, Sidi Kaouki': ('3 bis 5 Sterne. Gute Ausstattung, aber oft voll: vorher reservieren. Der Bus nach Essaouira fährt um 10 Uhr, der letzte zurück um 18:10 Uhr.', 'bis 22.12.2026'),
 'Wohnmobilparkplatz Oualidia': ('3 bis 5 Sterne: ruhige Nächte, Toilette, Wasser und Entsorgung für 50 DH. Zum Meer sind es rund 500 m. Strom und WLAN fehlen.', '23. bis 26.12.2026'),
 'Camping Said, El Mansouria bei Mohammedia': ('Fast nur 5 Sterne. Saida und ihre Familie helfen sogar bei der Werkstattsuche. Kritik gab es nur am kleinen Sanitärraum.', '1. bis 26.12.2026'),
 'Le Nid du Hibou, Moulay Bousselham': ('4 bis 5 Sterne: herzlich, still, gutes Essen, warme Duschen. Die Vogeltour kostet rund 100 DH pro Person. Es gibt keine Entsorgung, im Ort liegen viel Müll und viele Hunde.', '19. bis 27.12.2026'),
 'Bewachter Parkplatz Asilah': ('3 bis 5 Sterne: praktisch für Altstadt und Mittwochsmarkt. 60 bis 100 DH, der Wächter klopft sonst bis spät am Abend. Weder Wasser noch Toilette.', '14. bis 26.12.2026'),
}
# Plätze aus dem Bestand, die selbst schön in der Natur liegen
NATUR_ALT = ['Camping Zerhoune Belle Vue', 'Camping Amazigh', 'Camping Jurassique', 'Camping Tissirt', 'Les Pyramides', 'Camping Aït Oudinar', 'La Palmeraie', 'Camping Aourir', 'Stellplatz Praia da Foz do Sizandro']

G = 'https://www.google.com/maps/search/?api=1&query={},{}'
FREI = 'Frei stehen ist in Marokko offiziell nicht erlaubt, wird hier aber laut Gästen geduldet. Wenn Polizei oder Anwohner euch wegschicken: freundlich weiterfahren.'
def N(et, n, reg, la, lo, p4, k, kt, t, w='', ko=None, pid=None, frei=0):
    d = dict(et=et, n=n, reg=reg, la=round(la, 5), lo=round(lo, 5), k=k, kt=kt, t=t, w=w, u=None, p4=p4, nat=1, ex=True, g=G.format(round(la, 5), round(lo, 5)) + (f'&query_place_id={pid}' if pid else ''))
    if frei: d['frei'] = 1
    if ko: d['ko'] = list(ko)
    return d
# et = Etappe(n), an der der Platz liegt. Reihenfolge in Fahrtrichtung
NATUR = [
 N(['i2'], 'Chez Faouzi et Coralie', 'ma-i', 35.02803, -5.47975, 643402, 'c', 'Camping auf dem Bauernhof', 'Bei einer Familie zwischen Olivenhügeln, auf halbem Weg von Chefchaouen nach Ouezzane. Gäste sitzen mit am Tisch und bleiben oft länger als geplant. Damit lässt sich die lange zweite Etappe gut teilen.', 'Nur sechs Plätze und nur mit Anmeldung über den Knopf „Kontakt“ bei Park4Night. 60 DH pro Nacht, Strom 20 DH, Abendessen 40 DH, Kinder essen frei. Keine Chemietoiletten entsorgen.',
   ('5 Sterne: herzlicher Empfang, sehr gutes Essen, ruhige Nächte. Zwei feierten hier Weihnachten mit der Familie.', '18. bis 27.12.2026')),
 N(['i4'], 'Zedernwald bei Azrou', 'ma-i', 33.4133, -5.1981, 439250, 'p', 'Frei stehen im Wald', 'Schattig unter riesigen alten Zedern, an einer ruhigen Forststraße. Morgens könnt ihr direkt in den Wald laufen, mit etwas Glück seht ihr Berberaffen.', 'Holprige Zufahrt mit Schlaglöchern, kaum Handynetz, keine Toilette. ' + FREI,
   ('5 Sterne: still, sicher und wie im Märchen. Affen sahen die letzten Gäste nicht, dafür drei friedliche Hunde.', '1.3.2025 bis 27.9.2026'), frei=1),
 N(['i5'], 'Bergsee Aguelmame Sidi Ali', 'ma-i', 33.0747, -5.0047, 67789, 'p', 'Frei stehen am See', 'Klarer Bergsee auf rund 2.000 Metern, kurz vor dem Pass Col du Zad. Ihr könnt am Ufer entlanglaufen oder in die Berge steigen.', 'Im Frühling nachts eiskalt und oft windig. Direkt an der Straße ist es unruhig, schöner ist der Bereich weiter hinten. ' + FREI,
   ('3 und 5 Sterne: herrliche Aussicht, gut zum Wandern, brauchbares Netz. Wer übernachtet, sollte sich von der Straße weg stellen.', 'bis 27.4.2026'), frei=1),
 N(['i5'], 'Weite Ebene bei Aït Ayach', 'ma-i', 32.8592, -4.9339, 495238, 'p', 'Frei stehen in der Hochebene', 'Freie Sicht bis zum Hohen Atlas, nachts ein riesiger Sternenhimmel und kein Mensch in der Nähe. Nur ein paar Meter Piste von der N13 entfernt.', 'Nach Regen nicht befahren. Auf Glasscherben achten. ' + FREI,
   ('5 Sterne für Ruhe und Weite. Es gibt viele Stellen zum Stehen.', '7.6. bis 17.11.2026'), frei=1),
 N(['i6'], 'Gîte d’étape Gorges de Ziz, Ifri', 'ma-i', 32.1257, -4.3656, 394559, 'p', 'Privater Stellplatz', 'Vor einer Lehmburg in der Ziz-Schlucht, zwischen Palmen und roten Bergen. Ali serviert Tee mit Datteln und führt euch zur verlassenen Kasbah.', 'Straße in Hörweite, der Gebetsruf weckt gegen 5:45 Uhr.',
   ('4 bis 5 Sterne, fast nur Schwärmerei über Ali, Suppe, Frühstück und den Spaziergang durch den Palmenhain.', '22. bis 25.12.2026')),
 N(['i7'], 'La Source Bleue, Meski', 'ma-i', 31.8564, -4.2819, 70459, 'c', 'Camping in der Oase', 'Unter hohen, alten Palmen nahe der blauen Quelle von Meski. Platzwart Momo spricht Deutsch.', 'Die Zufahrt wirkt verwirrend, der Platz liegt hinter dem Dorfrestaurant. Momo holt euch ab. Sanitär einfach, aber sauber.',
   ('4 bis 5 Sterne: warmherzig, sehr ruhig, heiße Dusche. 40 DH mit Strom, Waschmaschine 30 DH. Seine Frau kocht Tajine.', '14. bis 27.12.2026')),
 N(['i8'], 'Am Dünenrand von Merzouga', 'ma-i', 31.1080, -3.9960, 402970, 'p', 'Frei stehen in der Wüste', 'Allein neben den Dünen, mit Kamelen am Horizont und Sternen bis zum Boden. Laut Gästen auch ohne Allrad zu erreichen.', 'Lasst euch beim ersten Mal hinführen: Mit dem Transit sitzt man in weichem Sand schnell fest. Genug Wasser mitnehmen. ' + FREI,
   ('5 Sterne: wunderschön und fast menschenleer. Hassan aus der Gegend lotst Camper hin, spricht Deutsch und bietet Touren an.', '11.11. bis 10.12.2026'), frei=1),
 N(['i16'], 'Camping Tête de Lion, Tafraoute', 'ma-i', 29.7532, -8.9663, 304025, 'c', 'Camping', 'Im Tal der Ameln unter dem Felsen, der aussieht wie ein Löwenkopf. Bergdörfer und Mandelbäume beginnen vor dem Tor.', 'Nebenan spielt abends Musik, laut Gästen aber nicht störend.',
   ('5 Sterne: Tee zur Begrüßung, blitzsaubere Toiletten, Waschmaschine. Ihr bekommt sogar einen Teppich vor die Tür gelegt.', '8. bis 30.11.2026')),
 N(['i17'], 'Sous les Palmiers Bleus, Ouijjane', 'ma-s', 29.6308, -9.5346, 378991, 'c', 'Camping im Palmenhain', 'Stiller Platz zwischen Palmen und Olivenbäumen, 20 km vor Tiznit. Mit Pool, Wanderwegen und Couscous am Freitag. Hier könnt ihr die lange Etappe nach Sidi Ifni teilen.', 'Von Juli bis Ende August geschlossen.',
   ('5 Sterne: ein Ort zum Ausruhen, sehr herzliche Betreiberin, gutes Essen, frisches Brot an den Camper.', '3. bis 14.12.2026')),
 N(['i17', 'c1'], 'Erkounte Park, Mirleft', 'ma-s', 29.5094, -10.0680, 20739, 'c', 'Camping am Meer', 'Weitläufig über einer der schönsten Buchten der Gegend, viele Plätze mit Meerblick. Der Strand ist zu Fuß zu erreichen.', 'Im Winter viele Dauergäste.',
   ('5 Sterne: sehr sauber, hervorragendes Restaurant, Brot und Gebäck am Morgen, begeisterte Betreiberfamilie.', '20.11. bis 18.12.2026')),
 N(['c4'], 'Camping Esprit Nature, bei Essaouira', 'ma-n', 31.5527, -9.6260, 47725, 'c', 'Camping im Arganwald', 'Gartenplatz im Wald östlich von Essaouira mit Pool, Naturspielplatz und Baumhaus. Für die Fahrt mit Kind der beste Platz in dieser Gegend.', 'Für Marokko teuer. Zufahrt über Schotter, laut Gästen auch nach Regen gut befahrbar.',
   ('4 bis 5 Sterne. Ein Gast nennt ihn den schönsten Platz aus zwei Monaten Marokko. 140 bis 160 DH für zwei, ein Kind kostete einmal 50 DH extra.', '22. bis 25.12.2026')),
 N(['c4'], 'The Mogador’s Oasis', 'ma-n', 31.7877, -9.5842, 69937, 'c', 'Camping am Strand', 'Kleine grüne Anlage in völliger Abgeschiedenheit, dazu ein sauberer Strand fast für euch allein. Mit Pool und Dachterrasse.', 'Die letzten 1,8 km sind raue Piste: langsam fahren. Nicht billig.',
   ('5 Sterne: geschmackvoll, sehr sauber, heiße Duschen, aufmerksame Betreiber und absolute Ruhe.', '14. bis 23.12.2026')),
 # Europa: hier nur offizielle Plätze, frei stehen kostet in den Naturparks Bußgeld
 N(['p3'], 'Camping do Serrão, Aljezur', 'pt-s', 37.33956, -8.81303, 30711, 'c', 'Camping im Wald', 'Viel Platz unter Eukalyptusbäumen im Naturpark der Costa Vicentina, mit Pool und Spielplatz. Mehrere Strände erreicht ihr mit dem Rad.', 'Sanitär älter, aber sauber.',
   ('Durchweg gute Noten: weitläufig, ruhig, charmant. Der Pool war im Herbst noch offen. Zwei Erwachsene und zwei Kinder zahlten im Frühling 22 €.', '24.10. bis 13.11.2026'), 'ChIJ44L0TQ4VGw0RC-Ml4IY2ImA'),
 N(['p4'], 'Fauna Sesimbra', 'pt-n', 38.44597, -9.13951, 295854, 'c', 'Naturcamping', 'Einfaches Ökocamping auf dem Land mit Blick bis Lissabon und Nebel am Morgen. Ihr checkt selbst ein und zahlt in die Vertrauenskasse.', 'Trockentoiletten, kein Strom. Die Duschen sind warm, haben aber kaum Sichtschutz. Rund 20 €.',
   ('5 Sterne: sehr ruhig, liebevoll improvisiert, alles funktioniert, schnelle Antwort per WhatsApp.', '17.9. bis 26.10.2026'), 'ChIJu2Qg6hdTGQ0RC1fUSOH9-nI'),
 N(['g1'], 'Orbitur Caminha', 'pt-n', 41.86649, -8.85879, 87645, 'c', 'Camping an der Flussmündung', 'An der Mündung des Minho, mit Flussstrand und Meeresstrand in Gehweite. Gegenüber liegt schon Galicien.', '', None, 'ChIJ05H8nELAJQ0RhhHQNp4NFBI'),
 N(['g4'], 'Camping Ancoradoiro, Muros', 'ga', 42.7569, -9.11156, 429658, 'c', 'Camping am Strand', 'Kleine Landzunge zwischen zwei Naturstränden, mit Blick auf den Monte Louro.', 'Schließt Mitte September. Haustiere sind nicht erlaubt. Rund 33 €.',
   ('Zuletzt zweimal 1 Stern, aber nicht wegen des Platzes: Einmal war schon geschlossen, einmal durfte eine Katze nicht mit. Ältere Gäste loben Lage und Strände.', '24.7. bis 14.9.2026'), 'ChIJOSLBx48rLw0RDiwTPa7sLWg'),
 N(['g4'], 'Camping Ruta de Finisterre, Estorde', 'ga', 42.94441, -9.22028, 42733, 'c', 'Camping unter Pinien', 'Schattig unter hohen Pinien, hundert Meter vom Strand, kurz vor Fisterra.', '', None, 'ChIJMRbMAlUtKQ0R8FyIvO1TjRQ'),
 N(['g5', 'g6'], 'Camping Praia Barreira Leis', 'ga', 43.11516, -9.15981, 77564, 'c', 'Camping über dem Meer', 'Blick über die Bucht von Camariñas, der Strand liegt gleich darunter. Gäste mit zwei kleinen Kindern waren sehr zufrieden.', 'Rund 22 €.', None, 'ChIJrzf3omY1KQ0RHVv_REMLNG8'),
 N(['g6'], 'Camping Costa da Morte, Zas', 'ga', 43.11552, -8.92815, 411344, 'c', 'Camping im Eichenwald', 'Kleiner Familienplatz unter Eichen an einem Bach, mit Spielbereichen und Wegen direkt ab Platz. Ganzjährig offen.', 'Liegt im Hinterland, zum Meer fahrt ihr.',
   ('4 bis 5 Sterne: herzliche Betreiber, große ebene Plätze mit eigenem Tisch, alles bis zum Staubsauger durchdacht.', '14.10. bis 8.11.2026'), 'ChIJR0iOxdDHLg0R82mjIHrzofk'),
 N(['g6'], 'Camping Fragadeume', 'ga', 43.38595, -8.05322, 80971, 'c', 'Camping am Urwald', 'Am Rand der Fragas do Eume, eines der letzten Küstenregenwälder Europas. Mit Pool und Platz für Kinder.', 'Hunde sind nicht erlaubt. Rund 20 €.',
   ('Zweimal 4 Sterne für Ruhe und nettes Personal, einmal 2 Sterne wegen des Hundeverbots.', '6.8. bis 3.9.2026'), 'ChIJHxe7PdENLg0ReB1oDvqTsms'),
]
