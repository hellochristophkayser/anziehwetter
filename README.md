# Anziehwetter – „Was zieh ich an?“ für TRMNL

**Live im Browser:** [christophkayser.de/public/anziehwetter](https://christophkayser.de/public/anziehwetter/?plz=10245), die Postleitzahl steht im Link (`?plz=`). Lizenz: MIT.

Ein TRMNL-Screen für Kinder: Eine große Figur zeigt, was sie **jetzt anziehen**. Daneben steht, was sie für später **mitnehmen** sollen. Darunter steht für die Eltern, wann es regnet und wie stark.

- Wetter: DWD-Modell ICON-D2 (2 km, Regen alle 15 Minuten) über Open-Meteo
- Regenradar: DWD-Radar über Bright Sky (1 km, alle 5 Minuten, ersetzt für die nächsten 2 Stunden die Modellwerte)
- Ort: PLZ (Standard 10245) über OpenStreetMap oder ein genauer Punkt auf der Karte
- **Normal anziehen für den Tag, für den Morgen etwas mitnehmen.** Die Mädchen tragen die Grundschicht für den Kern des Tages (11–17 Uhr bzw. ab dem Losgehen): Durchschnitt der gefühlten Temperatur, nicht die Spitze. Beine und Schuhe richten sich nach dem kältesten Moment (bei kühlem Morgen lange Hose statt Rock/Kleid). Ist es beim Losgehen kälter, zeigt „Nimm mit“ Pulli und/oder Jacke mit „bis … Uhr“ (2° Puffer). Später Dazukommendes (Sonnenhut, Nachcremen, Regensachen, wärmere Schicht am Abend) steht mit „ab … Uhr“. Regnet es schon beim Losgehen, tragen sie die Regensachen.
- Losgehen = Aktualisierung + halbes Intervall + 30 min (bei 60 min Takt `&refresh=60` an die Polling-URL). Ab ca. 18 Uhr: „Für morgen“ mit Losgehen 7:30.
- Für die Eltern: Regenzeiten, Regenleiste von 6 bis 22 Uhr und die Temperatur morgens, mittags und abends

Keine API-Keys nötig. Läuft kostenlos auf Vercel (Hobby) oder Cloudflare Workers.

---

## 1. Online stellen

Zwei Wege, derselbe Code. Wer schon Vercel hat, nimmt **A**.

### A. Vercel (ca. 5 Minuten)

Du brauchst: dein Vercel-Konto und [Node.js](https://nodejs.org) ab Version 20.

```bash
cd anziehwetter
npx vercel            # Fragen beantworten: neues Projekt, Name "anziehwetter", Einstellungen übernehmen
npx vercel --prod     # veröffentlicht die Produktionsversion
```

Am Ende steht deine Adresse, z. B. `https://anziehwetter.vercel.app`.
Alternativ: Ordner in ein GitHub-Repo legen und im Vercel-Dashboard importieren (Framework: „Other“, kein Build-Befehl).

Wichtig: In TRMNL die **Produktionsadresse** eintragen (ohne Zufallszeichen im Namen). Vorschau-Adressen sind bei Vercel oft passwortgeschützt, dann bekommt TRMNL nur eine Login-Seite.

Optional unter *Project → Settings → Environment Variables*: `DEFAULT_PLZ` (Standard 10245) und `RADAR=off`.

### B. Cloudflare Workers (ca. 15 Minuten)

Du brauchst: ein kostenloses Konto bei [Cloudflare](https://dash.cloudflare.com/sign-up).

```bash
cd anziehwetter
npm install
npx wrangler login                       # öffnet den Browser, bei Cloudflare anmelden
npx wrangler kv namespace create GEO     # gibt eine id aus
```

Die ausgegebene `id` in `wrangler.toml` bei `HIER_KV_ID_EINTRAGEN` eintragen, dann `npx wrangler deploy`. Deine Adresse ist dann z. B. `https://anziehwetter.DEIN-NAME.workers.dev`. Cloudflare merkt sich zusätzlich den letzten guten Screen, falls Open-Meteo einmal ausfällt.

### Prüfen im Browser

`DEINE-ADRESSE` durch die Adresse von oben ersetzen:

| Adresse | Zeigt |
|---|---|
| `DEINE-ADRESSE/preview?plz=10245` | Screen für jetzt |
| `DEINE-ADRESSE/preview?plz=10245&now=07:00` | wie um 7 Uhr |
| `DEINE-ADRESSE/preview?plz=10245&now=20:00` | Abend-Screen „Für morgen“ |
| `DEINE-ADRESSE/preview?plz=10245&layout=half` | halbe Spalte (Mashup mit Kalender) |
| `DEINE-ADRESSE/?plz=10245` | die Daten, die TRMNL abholt |

## 2. Plugin in TRMNL anlegen (ca. 10 Minuten)

1. Im TRMNL-Dashboard: **Plugins → Private Plugin → Neu**.
2. **Name:** `Was zieh ich an?`
3. **Strategie:** `Polling`
4. **Polling-URL:** Inhalt von `trmnl/polling-url.txt`, `DEINE-ADRESSE` ersetzen, z. B.:
   `https://anziehwetter.vercel.app/?plz={{ plz }}&ll={{ lat_lon }}`
5. **Formularfelder (Custom Fields):** Inhalt von `trmnl/form-fields.yml` einfügen. Danach erscheinen in den Plugin-Einstellungen „Postleitzahl“ (vorbelegt mit 10245) und „Genauer Ort“.
6. Speichern, dann **Edit Markup → Full**: Inhalt von `trmnl/markup-full.html` einfügen. Das ist eine Zeile ohne externe Stylesheets. Der Screen nutzt die Standardschrift von TRMNL (Arial o. ä.).
7. **Force Refresh** und Vorschau prüfen. Falls die Option angeboten wird: Rand entfernen („Remove bleed margin“).
8. Plugin in die **Playlist** aufnehmen, Aktualisierung alle **30 Minuten**. Nachts Schlafmodus, z. B. 21–6 Uhr. Dann zeigt das Display die ganze Nacht die Kleidung für morgen früh.

**Falls TRMNL das SVG als Text anzeigt:** Stattdessen `trmnl/markup-planB-bild.html` als Markup nehmen (auch dort `DEINE-ADRESSE` ersetzen).

### Halbe Spalte neben dem Kalender (Mashup)

Die Abfrage liefert zwei Bilder: `svg` (Vollbild 800 × 480) und `svg_half` (halbe Spalte 400 × 480). TRMNL nimmt automatisch das passende.

1. Im Plugin **Edit Markup → Half Vertical**: Inhalt von `trmnl/markup-half-vertical.html` einfügen und speichern.
2. **Mashups → Neu**, Layout **„1 links, 1 rechts“** (zwei Spalten), links „Was zieh ich an?“, rechts dein Kalender-Plugin.
3. Das Mashup statt des Einzel-Plugins in die Playlist nehmen (oder beide).

In der halben Spalte gibt es kein „Nimm mit“ und keine Regenleiste: Wetter jetzt, darunter morgens, mittags und abends als kleine Symbole, rechts die Mädchen.

**Falls TRMNL das SVG als Text anzeigt:** `trmnl/markup-planB-half.html` nehmen.

## 3. Anpassen

Alle Regeln stehen in `src/logic.js`:

| Gefühlt | Oben | Unten | Füße | Extra |
|---|---|---|---|---|
| ≤ 3 °C | Winterjacke | lange Hose | Winterstiefel | Mütze, Schal, Handschuhe |
| 4–7 °C | Jacke | lange Hose | Schuhe | Mütze |
| 8–11 °C | Jacke | lange Hose | Schuhe | – |
| 12–17 °C | Pullover | lange Hose | Schuhe | – |
| 18–21 °C | T-Shirt | lange Hose | Schuhe | – |
| ≥ 22 °C | T-Shirt | kurze Hose | Sandalen | – |

- **Regen** (ab 0,3 mm/h oder 60 % Wahrscheinlichkeit): Regenjacke, Kapuze, Gummistiefel. Ab 1 mm und unter 18 °C: Matschhose.
- **Schnee:** Schneehose und Winterstiefel. **UV ab 3:** Kappe und Sonnencreme.
- Wer schnell friert: in `outfitFor()` die Schwellen um 2 Grad erhöhen.
- **Zwiebelprinzip:** Morgens Jacke, später mindestens 6° wärmer → Kachel „T-Shirt drunter“ bzw. „Pulli drunter“ mit „Mittags 20° · Jacke aus“.
- **Warmer Schauer** (ab 20 °C gefühlt, unter 2,5 mm/h, kein Gewitter): kurze Sachen bleiben, Regenjacke kommt in „Nimm mit“.
- **Sonnencreme:** Kommt heute bis 17 Uhr UV ab 3, steht sie bei den Kindern mit „eincremen“ (vor dem Losgehen). In „Nimm mit“ nur zum Nachcremen bei UV ab 6.
- **Zwei Mädchen:** Die Große (8) bekommt nie Matschhose, die Kleine (4) schon. Zeichnungen in `src/kids.js`.

Nach Änderungen: `npm test`, dann `npx vercel --prod` bzw. `npx wrangler deploy`.

Weitere Einstellungen in `wrangler.toml`: `DEFAULT_PLZ`, `RADAR = "off"` schaltet das Regenradar ab.

## 4. Wenn etwas nicht stimmt

| Screen zeigt | Ursache |
|---|---|
| „PLZ prüfen“ | PLZ in den Plugin-Einstellungen falsch oder unbekannt |
| „Wetterdaten gerade nicht erreichbar“ | Open-Meteo antwortet nicht. Der Worker zeigt dann den letzten guten Stand, sonst diese Meldung. |
| Alte Uhrzeit bei „aktualisiert“ | Das Display ist nicht aufgewacht: Akku oder WLAN prüfen |

Logs ansehen: Vercel-Dashboard → Logs, oder bei Cloudflare `npx wrangler tail`.

## 5. Testen ohne Wetterabruf

```bash
npm test
```

Rendert sechs Fälle (7, 12, 17, 20 Uhr, genauer Ort, falsche PLZ) mit Testdaten nach `test/out/*.svg`. Für die PLZ braucht der Test Internet.

## Aufbau

```
src/index.js    Routen /, /screen.svg, /preview (Cloudflare-Einstieg)
api/screen.js   Vercel-Einstieg (Edge Function), vercel.json leitet /, /screen.svg, /preview dorthin
src/weather.js  Open-Meteo (ICON-D2 + Standardmodell) und Regenradar (Bright Sky)
src/geo.js      PLZ → Koordinaten (Nominatim), 30 Tage Cache
src/logic.js    Kleidung, „Nimm mit“, Regenphasen, Tageszeit
src/render.js   Zeichnet den Screen als SVG (800 × 480, Schwarz/Weiß)
trmnl/          Markup, Formularfelder, Polling-URL
```

## Datenquellen und Lizenzen

- Wetter: [Open-Meteo](https://open-meteo.com), Daten des Deutschen Wetterdienstes, CC BY 4.0. Kostenlos für private Nutzung.
- Radar: [Bright Sky](https://brightsky.dev), Daten des Deutschen Wetterdienstes.
- Ort: © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende (ODbL), über Nominatim. Höchstens eine Anfrage pro Sekunde, deshalb der Cache.

Für ein Display zu Hause reicht diese Liste als Quellenangabe. Wer den Screen veröffentlicht, sollte die Quellen auf dem Screen nennen.
