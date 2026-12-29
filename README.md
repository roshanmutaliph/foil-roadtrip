# Marokko bis Galicien – Reise, Karte und App

**https://roshanmutaliph.github.io/foil-roadtrip/**

Eine Seite für den Roadtrip von Leucate über Marokko bis Estaca de Bares: Reiseführer, Karte, stündlicher Forecast für 139 Spots, 372 Orte und Aktivitäten, neun Spaziergänge und eine Merkliste. Bis Dezember 2026 waren Karte und App zwei Seiten. Der alte Link mit `/app/` leitet weiter.

## Aufbau

- `index.html`: die fertige Seite in einer Datei (Schriften, Leaflet, Daten und Code sind enthalten). **Nicht von Hand ändern**, sie wird erzeugt.
- `sw.js`: hält die Seite für den Start ohne Netz bereit, ebenfalls erzeugt.
- `data.json`: Ausgangsdaten der Karte (Spots, Stellplätze, Wasser, Fähren, Märkte, Parkplätze, Guides, Rundreise). Hier weiter pflegen.
- `app/src/`: Quelltext, `app/README.md` erklärt den Bau. `app/index.html` ist nur die Weiterleitung.

- `vendor/`: MapLibre für den 3D-Flug, wird erst beim Öffnen geladen. `icons/` und `manifest.webmanifest`: Installation auf dem Homescreen und Vorschaubild beim Teilen.

## Reise und Extras

- `#reise`: Startseite mit 31 Kapiteln, Fotos und einer Karte, auf der der Camper beim Scrollen mitfährt. `#reise/9` springt in ein Kapitel. Inhalte: `KAP` und `WEG` in `app/src/reise.js`.
- `#mittelmeer`: Reiseführer von Leucate bis Tarifa in 15 Abschnitten mit Karte, Stellplätzen und Hinweisen für Kleinkind und Großeltern. `#mittelmeer/valencia` springt in einen Abschnitt. Inhalte mit Quellen: `app/src/mittelmeer.py`, Darstellung: `app/src/mittelmeer.js`.
- `#kinder`: Pumptracks, Spielplätze, Tiere und Mitmach-Orte an der ganzen Route für Zwei- bis Dreijährige, nach Art filterbar. `#kinder/ga` springt zu einer Region. Inhalte: `kt` in `app/src/mittelmeer.py`.
- `#flug`: 3D-Flug über Satellitenbild (Esri) und Höhendaten (Terrain Tiles bei AWS).
- `#inland`: die Strecke durchs Landesinnere in acht Abschnitten mit Stopps, 16 Geschichten (`#lesen/glaoui`) und 29 Schlafplätzen (`#nacht/17`, auf der Karte `#karte/nacht`). `#inland/5` springt in einen Abschnitt. Neben jeder Liste liegt eine Karte des Gebiets, beim Überfahren eines Eintrags leuchtet der Ort dort auf. Inhalte mit Quellen: `app/src/inland.py`, Darstellung: `app/src/inland.js`.
- `#parken`: zu jedem Ort der beste gefundene Tagesparkplatz für 6 m Länge und 2,80 m Höhe, mit Sicherheitsstufe, Fuß- oder Radminuten und Warnungen. `#parken/Fès` springt zu einer Stadt, `#parkplatz/fes1` öffnet einen Platz. Inhalte und Regeln: `app/src/parken.py`, Darstellung: `app/src/parken.js`.
- `#duenung`: Spots mit langer Dünung für Foil Assist (Motor nur zum Reinfahren), getrennt nach „Foiler berichten“ und „nur lange Welle belegt“; Karte `#karte/du`. Inhalte: `app/src/duenung.py`. Verleih, Schulen und eFoil-Anbieter zeigt die Seite bewusst nicht.
- `#sicher`: 52 Parkplätze in Marokko mit Sicherheitsstufe, Begründung und Erfahrungsberichten (`#park/k23`, Karte `#karte/parken`). Inhalte und Stufen: `app/src/sicher.py`, Darstellung: `app/src/sicher.js`.
- Bilder der Park- und Schlafplätze: `PLATZ` in `app/src/fotos.py` ordnet Fotos von Wikimedia Commons nach dem Namen zu. Ohne Eintrag zeigt die Seite ein Luftbild (Esri). Fotos von Park4Night und Google nicht übernehmen.
- Ankommen: Jeder Schlaf- und Stellplatz hat eine Rubrik mit Rezeption, später Ankunft und Bezahlung. Inhalte: `app/src/ankommen.py`. Lücken bleiben als „Nicht gefunden“ sichtbar, neue Plätze brauchen dort einen Eintrag, sonst bricht der Bau ab.
- `#schoen`: sieben besonders sehenswerte Strecken im Hohen Atlas (die zwei grünen Ringe auf der Papierkarte) mit Bildern, Straßenzustand und Eignung für den Camper. `#schoen/4` springt zu einer Strecke, `#karte/schoen` und `#karte/sw4` zeigen sie als breites grünes Band auf der Karte. Die obere Dadès-Schlucht (Strecke 4 und 6) gehört zur Route: Etappe `i11` in `app/src/strecke.py`, die N10 ist als Ausweichroute `x2` hinterlegt. Bilder je Strecke stehen im Feld `fo`. Inhalte und Quellen: `app/src/schoen.py`, Linien: `app/src/schoen_geo.txt` (OSRM, ODbL), Darstellung: `app/src/schoen.js`.
- `#wahl`: zu zweit durch die Orte wischen, Treffer landen in „Mein Plan“. Die Auswahl der anderen Person kommt vom selben Gerät oder über einen Link.
- `#meer`: Dünung und Wind der aktuellen Stunde als Bild und Rauschen, mit Timer.
- Karte: Ebene „Wind in Bewegung“, gemittelt aus den Windwerten der Spots in der Region.
- Mein Plan: Reisepass mit Stempeln, Fotos für unterwegs sichern.
- Fotos: Bilder von Wikimedia Commons unter freier Lizenz, gepflegt in `app/src/fotos.py` und für einzelne Orte in `app/src/fotos_orte.py`, Nachweise auf der Seite unter `#bilder`. Gezeigt werden nur Fotos vom Ort selbst, keine Beispiel- oder Umgebungsbilder. Orte ohne freies Originalfoto stehen in `OHNE`, die Seite verlinkt dort die Fotos bei Google Maps. Kleine Fassungen liegen unter `bilder/` (`app/src/bilder.py`), große lädt die Seite von Wikimedia.

## Karte

- Umschalter „Karte | Satellit“ unten links: Satellitenbild von Esri mit Straßen und Ortsnamen. Wo die feinste Zoomstufe fehlt, erscheint das nächstgröbere Bild vergrößert.
- Bedienfeld (am Handy hinter „Ebenen und Route“): Spots nach Sportart, mit Foil-Drive-Angebot oder nach Bedingungen je Tag, 13 Ebenen, Etappen, Rundreise Fès bis Agadir, Fähren nach Preis.
- Mittelmeer (M1 bis M4): 40 Spots am ersten Abschnitt der Reise. Die Ausrichtung stammt dort aus der GSHHG-Küstenlinie (Wessel & Smith) und ist auf etwa ±10° genau, einzelne Werte sind gröber.
- Fähren: Gesamtpreis für 2 Erwachsene, 1 Kind unter 2 und ein Fahrzeug bis 6 m, abgefragt am 25.12.2026 bei GNV und Baleària für eine Überfahrt Mitte April. Linien schematisch.
- Parkplätze und Guides: Kosten und Bewertungen stammen von park4night, Google und Tripadvisor und sind je Eintrag verlinkt. Telefonnummern nur, wenn der Guide sie selbst im eigenen Profil veröffentlicht. Lizenzen sind nicht geprüft.

## Direkte Links

`#karte/s12` (Spot), `#karte/a5` (Aktivität), `#karte/p3` oder `#karte/n4` (Ort), `#karte/e10` (Etappe), `#karte/f0` (Fähre), `#karte/t4` (Station der Rundreise), `#karte/h-Porto` (Stadt), `#stadt/Porto` (Stadtseite), `#spot/s12`, `#ort/a5`.

## Quellen

Wetter und Meer: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Kartengrundlage: © OpenStreetMap-Mitwirkende, Satellitenbild © Esri. Alle Quellen je Eintrag stehen auf der Seite selbst.
