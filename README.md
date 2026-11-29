# LUNGOUT – Web Arcade

Ein Breakout (Homage an Atari, 1976) für den Browser – reines HTML5/Canvas +
JavaScript, keine Frameworks, keine externen Dateien, funktioniert auch per
Doppelklick auf `index.html` (file://).

Das Steinfeld zeigt schematisch eine Lunge: **zwei Lungenflügel mit Luftröhre**,
und dein Schläger ist eine **Filterzigarette**. Jeder getroffene Stein löst sich
in Rauch auf – und der Qualm bleibt liegen.

## Starten

Einfach **`index.html` per Doppelklick** im Browser öffnen (Chrome/Edge/Firefox).
Optional mit kleinem Webserver:

```powershell
python -m http.server 8000    # dann http://localhost:8000
```

## Steuerung

| Aktion      | Tastatur                  | Touch/Maus                    |
|-------------|---------------------------|-------------------------------|
| Bewegen     | Pfeil ← → (oder A/D)      | Auf dem Spielfeld ziehen      |
| Abschuss    | Leertaste / Enter         | Auf dem Spielfeld tippen      |
| Start       | Leertaste                 | ANZÜNDEN-Button               |
| Pause       | P                         | PAUSE-Button unterm Spielfeld |
| Neustart    | R                         | NEUSTART-Button               |
| Ton an/aus  | M                         | –                             |

Auf Touchgeräten erscheinen die Buttons und der Hinweis „Quer legen“; die Bühne
skaliert auf die Viewport-Höhe, der Startknopf bleibt immer sichtbar.

## Eingebaute Mechaniken

- **Lungen-Layout aus Steinen**: Lungenflügel als Steinmaske, Luftröhre mit
  Knorpelringen, Carina, Y-förmige Hauptbronchien, Bronchiolen-Netz in den
  Flügeln, dazu Herzkerbe, Hilus und Lappenfurchen als Ausschnitte.
- **Filterzigarette als Schläger**: Filter mit Beschriftung, glühende Brandzone,
  herabfallende Asche, eigener Qualm. Pro verlorenem Ball brennt sie kürzer ab –
  vier Züge: 190 / 172 / 154 / 136 mm.
- **Auflösen in Rauch**: Treffer-Steine fallen unscharf auseinander und werden zu
  weichen Qualmwolken (Auftrieb, Kräuseln, Funken). Der Ball zieht ständig eine
  Rauchspur und löst sich beim Runterfallen vollständig in eine Wolke auf.
- **Smog-Ablagerung**: der Qualm lagert sich dauerhaft im Spielfeld ab und füllt
  das RAUCH-Meter im HUD.
- **Atelektase**: Räumst du einen Atemwegs-Stein (Luftröhre, Bronchien,
  Bronchiolen) aus, kollabiert das umliegende Gewebe mit – Kette mit halben
  Punkten und großen Rauchwolken.
- **Anti-Hänger**: nach rund 4,5 Sekunden ohne Treffer zieht der glühende Ball
  sanft zum nächsten verbliebenen Stein (dezent gestrichelt markiert).
- **Drei Level**: ab Level 2 verschleimte Steine mit 2 Treffern, +12 % Tempo pro
  Level, Level-Bonus, Punktwerte, Tagesbestwert im Browser-Speicher.
- Nur prozedural gezeichnet (High-DPI-Canvas, atmen-des Licht pulsierende
  Steine, gestrichelte Hilfslinien als Schema) und **Sound komplett per WebAudio
  synthetisiert** – komplett ohne externe Asset-Dateien, abschaltbar.

## Projektstruktur

```
index.html        – Spiel: Engine, Grafik, Audio und Anatomie-Maske in einer Datei
img/og-cover.png  – Social-Preview 1200x630 (og:image / twitter:image)
tools/og.html     – Cover-Seite, von der der Screenshot gemacht wird
tools/og.mjs      – baut tools/og.html aus dem Lungen-Layout von index.html
                    und rendert daraus img/og-cover.png (Headless-Chrome)
tools/layout-check.mjs – misst Bühne, Karten und Startknopf in echten
                    Gerätebreiten (320–1256 px, hoch + quer)
tools/touch-check.mjs  – prüft, ob Touch-Regeln greifen (Buttons, TIPPEN-Hinweis)
tools/smoke-check.mjs  – 4000 Frames im Browser durchspielen, meldet JS-Fehler
```

Cover bei Bedarf neu erzeugen, Prüfungen laufen lassen:

```powershell
node tools\og.mjs
node tools\smoke-check.mjs
node tools\layout-check.mjs        # Standard-Viewport-Check
node tools\layout-check.mjs touch  # mit Touch-Emulation
node tools\touch-check.mjs
```

Die Prüfläufe legen kurzlebige `_probe*.html`- und `_check_*.png`-Dateien im
Projektordner an; sie stehen in `.gitignore` und müssen nicht mit ins Repo.

## Veröffentlichen

Der Spielordner läuft über **GitHub Pages**:
<https://lichtbaendiger.github.io/lungout/>
(Settings → Pages → Source: Branch `main` / Ordner `/ (root)`).

Ausgeliefert werden `index.html` und `img/` – der Ordner `tools/` ist nur die
Bauhilfe für das Vorschaubild und wird nicht gebraucht.

Die Meta-Tags (`og:url`, `og:image`, `twitter:image`, `canonical`) zeigen auf die
Pages-Adresse. Beim Umzug auf eine eigene Domain (z. B. `lungout.de`) diese vier
Zeilen im Kopf von `index.html` austauschen.

Nach dem ersten Teilen in Facebook das Vorschaubild im
[Sharing Debugger](https://developers.facebook.com/tools/debug/) mit „Alles neu
abrufen" neu einlesen lassen.
