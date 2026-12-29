# Foil und Stadt

Reise-App für Marokko bis Galicien: stündlicher Forecast für 148 Spots, dazu 60 Aktivitäten, 139 Orte und sieben fertige Spaziergänge. Die fertige Seite liegt im Hauptordner.

- `index.html`: Weiterleitung vom alten Link auf die gemeinsame Seite im Hauptordner.
- `schema.json`: Datenmodell. `ver` = verified, `chk` = lastChecked.
- `src/`: Quelltext. `build_data.py` erzeugt die Daten aus `../../data.json` und den Ergänzungen, `aktivitaeten.py` enthält Aktivitäten und Stadtinfos mit Quellen, `reise.js` enthält Startseite, Fotos und Extras, `inland.py` und `inland.js` das Landesinnere (Stopps, Geschichten, Schlafplätze), `gebiet.js` die Karte neben den Listen (liest die Orte aus den Links der Liste daneben), `strecke.py`, `strecke_geo.txt` und `strecke.js` die Fahrstrecke in Etappen (Linien von OSRM mit OpenStreetMap-Daten, ODbL), `plaetze.py` Naturschlafplätze, Park4Night-Nummern und eigene Kurzfassungen der Kommentare (nie wörtlich übernehmen), `mittelmeer.py` und `mittelmeer.js` den Reiseführer Leucate bis Tarifa und die Kinderseite für die ganze Route, `natur.py` die Naturausflüge mit Etappe, `natur.js` die Seite „Natur am Weg“ und das Blatt der Stellplätze, `flaeche.js` die Zeichenfläche der Karte (Symbole und Linien auf einem Canvas), `weg.js` Standort und „Nächste 100 km“, `fotos_orte.py` je ein Bild für einzelne Orte (Schlüssel = Orts-ID), `fotos.py` die Bildliste, `land.json` die Küstenlinie (Natural Earth, gemeinfrei). `build.py` setzt `index.html` und `sw.js` im Hauptordner zusammen.

## Neu bauen

    npm i @fontsource-variable/besley @fontsource-variable/schibsted-grotesk leaflet@1.9.4 maplibre-gl@5
    pip install brotli
    python3 app/src/build_data.py && python3 app/src/fotos.py && python3 app/src/bilder.py && python3 app/src/build.py .

## Andere Wetterquelle anbinden

In `src/app.js` einen weiteren Adapter mit `load(points)` in `ADAPTERS` eintragen. Er liefert das Format `forecast` aus `schema.json`.

Fällt nur eine der beiden Open-Meteo-Schnittstellen aus (zum Beispiel durch das Tageslimit pro Internetanschluss), zeigt die App den vorhandenen Teil, nennt die fehlenden Werte und vergibt keine Wertung. Ein vollständiger Stand vom selben Tag hat Vorrang. Erst wenn alles fehlt, erscheinen gekennzeichnete Demo-Daten.

## Daten und Lizenzen

Wetter und Meer: Open-Meteo.com (CC BY 4.0). Karte: © OpenStreetMap-Mitwirkende, Satellitenbild © Esri. Leaflet: BSD-2. Schriften: SIL Open Font License. Gezeiten sind Modellwerte und nicht zur Navigation geeignet.

`bilder/` enthält von jedem Foto zwei kleine Fassungen (240 und 500 px), erzeugt von `src/bilder.py`. Listen und kleine Bilder kommen von dort, große von Wikimedia Commons. Wird ein Foto unter gleichem Namen ausgetauscht, in `src/sw.js` den Namen `foil-bilder-v1` hochzählen (auch in `saveFotos` in `src/reise.js`).
