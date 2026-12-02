// Sonderfälle: kalter Morgen, Frost, warmer Schauer, Gewitter → test/out/fall-*.svg
import { makeScreen } from '../src/index.js';
import { berlinParts, addDays } from '../src/time.js';
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
const hh = n => String(n).padStart(2, '0');
const t = berlinParts().ymd;
function fx({ temp, code, uv = 1, rain = [] }) {       // temp/code: Werte für 6..22 Uhr
  const H = { time: [], temperature_2m: [], apparent_temperature: [], weather_code: [], wind_speed_10m: [], precipitation: [], precipitation_probability: [], uv_index: [] };
  const M = { time: [], precipitation: [], snowfall: [] };
  const rate = x => rain.reduce((m, [a, b, v]) => x >= a && x < b ? Math.max(m, v) : m, 0);
  for (const d of [t, addDays(t, 1)]) for (let h = 0; h < 24; h++) {
    const k = Math.min(16, Math.max(0, h - 6));
    H.time.push(`${d}T${hh(h)}:00`); H.temperature_2m.push(temp[k]); H.apparent_temperature.push(temp[k]);
    H.weather_code.push(code[k]); H.wind_speed_10m.push(10); H.precipitation.push(rate(h - 0.5));
    H.precipitation_probability.push(rate(h) > 0 ? 80 : 5); H.uv_index.push(typeof uv === 'number' ? uv : uv[k]);
    for (let q = 1; q <= 4; q++) { const e = h * 60 + q * 15; if (e >= 1440) continue;
      M.time.push(`${d}T${hh(Math.floor(e / 60))}:${hh(e % 60)}`); M.precipitation.push(+(rate((e - 7.5) / 60) / 4).toFixed(2)); M.snowfall.push(0); }
  }
  return { d2: { hourly: H, minutely_15: M }, std: { hourly: H } };
}
const C = (n, v) => Array(17).fill(v);
const cases = {
  'zwiebel':  [fx({ temp: [5,5,6,8,11,14,17,19,20,20,19,17,15,13,12,11,10], code: C(0, 1) }), '07:00'],
  'schauer':  [fx({ temp: [21,22,23,24,25,26,27,27,26,25,24,23,22,21,21,20,20], code: [1,1,1,1,1,1,1,80,80,1,1,1,1,1,1,1,1], uv: 5, rain: [[13.5, 14.75, 1.2]] }), '07:00'],
  'schauer-jetzt': [fx({ temp: [21,22,23,24,25,26,27,27,26,25,24,23,22,21,21,20,20], code: [1,1,1,1,1,1,1,80,80,1,1,1,1,1,1,1,1], uv: 5, rain: [[13.5, 14.75, 1.2]] }), '13:00'],
  'gewitter-jetzt': [fx({ temp: [21,22,23,24,25,26,27,27,26,25,24,23,22,21,21,20,20], code: [1,1,1,1,1,1,1,95,95,1,1,1,1,1,1,1,1], uv: 5, rain: [[13.5, 14.75, 12]] }), '13:00'],
  'frost':    [fx({ temp: [-2,-1,1,3,6,9,11,12,12,11,10,8,6,4,3,2,1], code: C(0, 1) }), '07:00'],
};
for (const [n, [f, now]] of Object.entries(cases)) {
  const r = await makeScreen(new URLSearchParams('plz=10245&now=' + now), {}, { fetchForecast: async () => f, fetchRadar: async () => [] });
  writeFileSync(new URL(`./out/fall-${n}.svg`, import.meta.url), r.svg);
  writeFileSync(new URL(`./out/fall-${n}-half.svg`, import.meta.url), r.svg_half);
}
console.log('ok');
