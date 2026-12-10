# Uhrzeit-Abenteuer (Standalone PWA)

Eine moderne, liebevoll gestaltete **Progressive Web App** zum spielerischen Uhrzeit-Lernen für Kinder ab ca. 6 Jahren – pädagogisch inspiriert von [GCompris `clockgame`](https://gcompris.net), aber eigenständig ausgekoppelt, komplett offline-fähig und ohne externe Abhängigkeiten.

## Was drin steckt

- **6 GCompris-Stufen:**
  1. **Volle Stunden** (nur korallenroter Stundenzeiger + farbige Stundenzonen)
  2. **Halbe Stunden** (ganze & halbe Stunden mit farbcodiertem Minuten-Ring)
  3. **Viertelstunden** (*Viertel nach* & *Viertel vor*)
  4. **5-Minuten-Sprünge** (alle Fünfer-Schritte)
  5. **Auf die Minute** (jede einzelne Minute 00–59)
  6. **Uhr-Meister** (Zifferblatt ohne Zahlen, wie GCompris-Profistufe)
- **Entdecker-Uhr (Freies Spielen):** Einfach an den Zeigern drehen, live die deutsche Uhrzeit hören & lesen und zuschauen, wie Sonne, Mond, Sterne und beleuchtete Hausfenster durch Tag und Nacht wandern.
- **Kindgerechtes Feedback:** Keine strengen Fehlertöne, sondern sanfte Tipps von Eule Tiki – inklusive extra Hilfe beim klassischen deutschen *„halb vier“*-Stolperstein.
- **Sticker-Album & 100 % Offline-Audio:** Synthetische Web-Audio-Sounds + deutsche Sprachausgabe (`speechSynthesis`).

## Lokal starten & als App (PWA) installieren

Da Service Worker und ES-Module über HTTP(S) laufen, startest du die App einfach mit einem lokalen Webserver:

```bash
cd kinder-spiele
python3 server.py 8765
```

Dann im Browser öffnen:
- Übersicht aller Spiele: `http://localhost:8765/`
- Direkt zum Uhrzeit-Spiel: `http://localhost:8765/uhrzeit/` → oben rechts in der App (oder in der Adressleiste) auf **„App installieren“** klicken.
- Auf Tablet/iPad im gleichen WLAN: `http://<DEINE-PC-IP>:8765/uhrzeit/` öffnen (für dauerhafte Offline-Installation auf iPad/Android empfiehlt sich z. B. GitHub Pages oder HTTPS im Heimnetz, da iOS/Android Service Worker über HTTPS erwarten).
