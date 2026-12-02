// Holt die Vorhersage von Open-Meteo und baut daraus einen "Tag" für logic.js.
import { H0, Q } from './logic.js';
import { berlinParts } from './time.js';

const BASE = 'https://api.open-meteo.com/v1/forecast';
const HOURLY = 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation';

export function urls(lat, lon) {
  const common = `latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&timezone=Europe%2FBerlin&forecast_days=2`;
  return {
    // DWD ICON-D2: 2 km Raster, Niederschlag alle 15 Minuten
    d2: `${BASE}?${common}&models=icon_d2&minutely_15=precipitation,snowfall&hourly=${HOURLY}`,
    // Standardmodell: Regenwahrscheinlichkeit, UV und Ersatzwerte, falls ICON-D2 Lücken hat
    std: `${BASE}?${common}&hourly=${HOURLY},precipitation_probability,uv_index`,
  };
}

async function getJson(url, init) {
  const r = await fetch(url, init);
  if (!r.ok) throw new Error(`${url.split('?')[0]} antwortet mit ${r.status}`);
  return r.json();
}

export async function fetchForecast(lat, lon) {
  const u = urls(lat, lon);
  const [d2, std] = await Promise.all([getJson(u.d2), getJson(u.std)]);
  return { d2, std };
}

const index = arr => new Map((arr || []).map((t, i) => [t, i]));
const hh = h => String(h).padStart(2, '0');
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// Baut die Stunden- und Viertelstundenwerte für ymd (YYYY-MM-DD, Ortszeit Berlin).
export function buildDay({ d2, std }, ymd, radar) {
  const hD2 = index(d2.hourly?.time), hStd = index(std.hourly?.time), mD2 = index(d2.minutely_15?.time);
  const pick = (key, t) => {
    const a = hD2.has(t) ? num(d2.hourly[key]?.[hD2.get(t)]) : null;
    if (a !== null) return a;
    return hStd.has(t) ? num(std.hourly[key]?.[hStd.get(t)]) : null;
  };
  const day = { temp: [], feels: [], pop: [], code: [], wind: [], uv: [], rain: new Array(Q).fill(0), snow: new Array(Q).fill(false) };
  for (let h = H0; h <= 22; h++) {
    const t = `${ymd}T${hh(h)}:00`;
    const temp = pick('temperature_2m', t);
    if (temp === null) throw new Error(`Keine Vorhersage für ${t}`);
    day.temp.push(Math.round(temp));
    day.feels.push(Math.round(pick('apparent_temperature', t) ?? temp));
    day.code.push(pick('weather_code', t) ?? 3);
    day.wind.push(Math.round(pick('wind_speed_10m', t) ?? 0));
    day.pop.push(hStd.has(t) ? num(std.hourly.precipitation_probability?.[hStd.get(t)]) ?? 0 : 0);
    day.uv.push(Math.round(hStd.has(t) ? num(std.hourly.uv_index?.[hStd.get(t)]) ?? 0 : 0));
  }
  for (let i = 0; i < Q; i++) {
    // Open-Meteo: 15-Minuten-Wert = Summe der vorangegangenen 15 Minuten, also Zeitstempel am Ende der Viertelstunde
    const endMin = (H0 * 60) + (i + 1) * 15;
    const t = `${ymd}T${hh(Math.floor(endMin / 60))}:${hh(endMin % 60)}`;
    let mm = mD2.has(t) ? num(d2.minutely_15.precipitation?.[mD2.get(t)]) : null;
    let rate;
    if (mm !== null) rate = mm * 4;
    else {
      // Ersatz: Stundenwert (Summe der vorangegangenen Stunde) gleichmäßig verteilt
      const hourEnd = Math.floor((H0 * 60 + i * 15) / 60) + 1;
      rate = pick('precipitation', `${ymd}T${hh(hourEnd)}:00`) ?? 0;
    }
    day.rain[i] = Math.round(rate * 10) / 10;
    const sn = mD2.has(t) ? num(d2.minutely_15.snowfall?.[mD2.get(t)]) : null;
    const code = day.code[Math.floor(i / 4)];
    day.snow[i] = (sn !== null ? sn > 0 : false) || (code >= 71 && code <= 77) || code === 85 || code === 86;
  }
  if (radar) applyRadar(day, ymd, radar);
  return day;
}

// ---------- Regenradar (DWD über Bright Sky): 1 km, alle 5 Minuten, bis 2 Stunden voraus ----------
export async function fetchRadar(lat, lon, now = new Date()) {
  // Ohne Zeitangabe liefert Bright Sky nur ±1 Stunde. So: 30 Minuten zurück bis 2 Stunden voraus.
  const iso = d => d.toISOString().slice(0, 16);
  const from = iso(new Date(now.getTime() - 30 * 60e3)), to = iso(new Date(now.getTime() + 120 * 60e3));
  const url = `https://api.brightsky.dev/radar?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}&distance=0&format=plain&date=${from}&last_date=${to}`;
  const data = await getJson(url, { headers: { 'Accept-Encoding': 'gzip' } });
  return (data.radar || []).map(f => ({ ts: f.timestamp, v: f.precipitation_5?.[0]?.[0] ?? 0 }));
}

function applyRadar(day, ymd, frames) {
  const acc = new Map();
  for (const f of frames) {
    const p = berlinParts(new Date(f.ts));
    if (p.ymd !== ymd) continue;
    const q = Math.floor(((p.hour - H0) * 60 + p.minute) / 15);
    if (q < 0 || q >= Q) continue;
    const a = acc.get(q) || [];
    a.push(f.v * 0.01 * 12);           // 0,01 mm pro 5 Minuten → mm/h
    acc.set(q, a);
  }
  for (const [q, vals] of acc) {
    if (vals.length < 2) continue;      // halbe Viertelstunden nicht überschreiben
    day.rain[q] = Math.round(vals.reduce((x, y) => x + y, 0) / vals.length * 10) / 10;
  }
}
