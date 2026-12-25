# Foil und Stadt

Reise-App für Marokko bis Galicien: stündlicher Forecast für 148 Spots, dazu 126 Orte abseits der Top-10-Listen und sieben fertige Spaziergänge.

- `index.html`: die fertige App in einer Datei (Schriften, Leaflet, Daten und Code sind enthalten). Sie läuft auch direkt vom Datenträger.
- `schema.json`: Datenmodell. `ver` = verified, `chk` = lastChecked.
- `sw.js`: hält nur die App-Hülle für den Start ohne Netz bereit.
- `src/`: Quelltext. `build_data.py` erzeugt die Daten aus `../../data.json` und den Ergänzungen, `build.py` setzt die Datei zusammen.

## Neu bauen

    npm i @fontsource-variable/besley @fontsource-variable/schibsted-grotesk leaflet@1.9.4
    pip install brotli
    python3 app/src/build_data.py && python3 app/src/build.py .

## Andere Wetterquelle anbinden

In `src/app.js` einen weiteren Adapter mit `load(points)` in `ADAPTERS` eintragen. Er liefert das Format `forecast` aus `schema.json`.

Fällt nur eine der beiden Open-Meteo-Schnittstellen aus (zum Beispiel durch das Tageslimit pro Internetanschluss), zeigt die App den vorhandenen Teil, nennt die fehlenden Werte und vergibt keine Wertung. Ein vollständiger Stand vom selben Tag hat Vorrang. Erst wenn alles fehlt, erscheinen gekennzeichnete Demo-Daten.

## Daten und Lizenzen

Wetter und Meer: Open-Meteo.com (CC BY 4.0). Karte: © OpenStreetMap-Mitwirkende, Satellitenbild © Esri. Leaflet: BSD-2. Schriften: SIL Open Font License. Gezeiten sind Modellwerte und nicht zur Navigation geeignet.
