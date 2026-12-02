// Test ohne Internet für das Wetter: Open-Meteo wird durch Testdaten ersetzt.
// Die PLZ wird echt über Nominatim aufgelöst (Netzwerk nötig).
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeScreen } from '../src/index.js';
import { openMeteoFixture } from './fixture.mjs';
import { berlinParts, addDays } from '../src/time.js';

const today = berlinParts().ymd;
const fx = openMeteoFixture([today, addDays(today, 1)]);
const deps = { fetchForecast: async () => fx, fetchRadar: async () => [] };
mkdirSync(new URL('./out/', import.meta.url), { recursive: true });

const cases = [
  ['0700', 'plz=10245&now=07:00'],
  ['1200', 'plz=10245&now=12:00'],
  ['1500', 'plz=10245&now=15:00'],
  ['1700', 'plz=10245&now=17:00'],
  ['2000', 'plz=10245&now=20:00'],
  ['latlon', 'll=52.5130,13.4540&now=07:30'],
  ['badplz', 'plz=1024&now=07:00'],
];
let fail = 0;
for (const [name, qs] of cases) {
  try {
    const r = await makeScreen(new URLSearchParams(qs), {}, deps);
    writeFileSync(new URL(`./out/${name}.svg`, import.meta.url), r.svg);
    writeFileSync(new URL(`./out/${name}-half.svg`, import.meta.url), r.svg_half);
    const kb = (Buffer.byteLength(JSON.stringify(r)) / 1024).toFixed(1);
    console.log(`ok   ${name.padEnd(7)} ${r.place || '(Fehlerbild)'} · ${r.date} · aktualisiert ${r.updated} · ${kb} KB`);
  } catch (e) { fail++; console.log(`FAIL ${name}: ${e.stack}`); }
}
process.exit(fail ? 1 : 0);
