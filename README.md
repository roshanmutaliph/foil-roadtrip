# Foil-Roadtrip Atlantik – Karte

Interaktive Karte für den Roadtrip von Dakhla bis Estaca de Bares: Spots (Prone-Foil, Lange Wellen, Wingfoil, Einsteiger), Stellplätze, Wasserstellen, Downwind-Strecken und alle Surfspots Marokkos mit Koordinaten.

Zusatzstrecke Mittelmeer (Montpellier bis Marbella, M1–M4): 40 Spots mit Koordinaten und Ausrichtung. Die Ausrichtung stammt dort aus der GSHHG-Küstenlinie (Wessel & Smith) und ist auf etwa ±10° genau, einzelne Werte sind gröber.

Wind und Dünung für die nächsten 7 Tage kommen live von [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Kartengrundlage: © OpenStreetMap-Mitwirkende, Satellitenbild © Esri.

Umschalter „Karte | Satellit“ oben rechts (in der App unten links): Satellitenbild von Esri mit Straßen und Ortsnamen. Die Auswahl merkt sich der Browser. Wo die feinste Zoomstufe fehlt, erscheint das nächstgröbere Bild vergrößert.

Die Seite besteht nur aus `index.html` und `data.json` und läuft über GitHub Pages.

Ebene „Foil Drive / eFoil“: Orte mit belegtem Angebot vor Ort (Anbieter, Preis, Regel je Land, Stand 25.12.2026). Reine Vermutungen sind nicht eingetragen.

Ebene „Fähren“: Autofähren nach Marokko, Ceuta und Melilla (`ferries` und `ports` in `data.json`). Preise als Gesamtpreis für 2 Erwachsene, 1 Kind unter 2 und ein Fahrzeug bis 6 m, abgefragt am 25.12.2026 bei GNV und Baleària für eine Überfahrt Mitte April. Linien schematisch.

Ebenen „Sehenswürdigkeiten“, „Märkte“, „Parkplätze Marokko“, „Lokale Guides“ und „Route Fès–Agadir“: `pois` und `tour` in `data.json`, Stand 25.12.2026. Kosten und Bewertungen stammen von park4night, Google und Tripadvisor und sind je Eintrag verlinkt. Telefonnummern nur, wenn der Guide sie selbst im eigenen Profil veröffentlicht; Lizenzen sind nicht geprüft. Die Route ist schematisch.

Bei neuen Daten die Versionsnummer in `fetch(...)` in `index.html` hochsetzen, damit Browser nicht die alte `data.json` verwenden.

Neue App „Foil und Stadt“ mit stündlichem Forecast, Gezeiten, Stadterkundungen und Merkliste: Ordner `app/` (siehe `app/README.md`).
