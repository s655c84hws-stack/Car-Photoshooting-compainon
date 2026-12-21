# Shoot-Planer

Planer für Auto-Foto- und Video-Shootings. Läuft als Web-App auf dem Home-Bildschirm, auch offline.

Alle Einträge, Fotos und Videos bleiben auf dem Gerät. In diesem Repository liegt nur der Code der App.

Internet braucht die App nur für TikTok-Videos und das Wetter. Für die Vorhersage gehen auf rund 1 km gerundete Koordinaten an [Open-Meteo](https://open-meteo.com/) (Wetterdaten: CC BY 4.0).

- `index.html`, `app.js`: Oberfläche
- `store.js`: Speicher auf dem Gerät und Backup-Dateien
- `sw.js`: Offline-Betrieb. Bei jeder Änderung `VERSION` hochzählen, sonst bekommt das Handy das Update nicht.

Schrift: Archivo (SIL Open Font License, siehe `FONT-LICENSE.txt`).
