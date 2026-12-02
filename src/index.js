// Anziehwetter: Cloudflare Worker für ein TRMNL Private Plugin.
//   GET /            → JSON { svg, updated, place, date } für die TRMNL-Strategie "Polling"
//   GET /screen.svg  → nur das Bild (Plan B für das Markup, und zum Anschauen)
//   GET /preview     → Vorschau im Browser
//   &layout=half     → halbe Spalte 400 × 480 (für das Mashup mit Kalender), bei svg und preview
// Läuft als Cloudflare Worker (wrangler.toml) oder auf Vercel (api/screen.js + vercel.json).
// Parameter: plz=10245 · ll=52.50,13.46 (hat Vorrang) · refresh=60 (Minuten, Standard 30) · now=07:30 (nur zum Testen)
import { buildSlots, rainPeriods, screenMode } from './logic.js';
import { planDay } from './plan.js';
import { renderScreen, errorScreen, renderHalf, errorHalf } from './render.js';
import { fetchForecast, fetchRadar, buildDay } from './weather.js';
import { resolveLocation } from './geo.js';
import { berlinParts, addDays, dateLabel, dateShort, hhmm } from './time.js';

export async function makeScreen(params, env = {}, deps = {}) {
  const clock = berlinParts(deps.now || new Date());
  const override = /^(\d{1,2}):(\d{2})$/.exec(params.get('now') || '');
  if (override) { clock.hour = +override[1]; clock.minute = +override[2]; }
  const updated = hhmm(clock.hour, clock.minute);

  const loc = await resolveLocation(params, env);
  if (loc.error) return { svg: errorScreen(dateLabel(clock.ymd), loc.error, loc.hint), svg_half: errorHalf(dateShort(clock.ymd), loc.error, loc.hint), updated, place: '', date: clock.ymd };

  const refreshMin = +(params.get('refresh') || env.REFRESH_MIN || 30);   // Aktualisierungsintervall des Displays
  const mode = screenMode(clock.hour, clock.minute, refreshMin);
  const ymd = mode.tomorrow ? addDays(clock.ymd, 1) : clock.ymd;
  const [forecast, radar] = await Promise.all([
    (deps.fetchForecast || fetchForecast)(loc.lat, loc.lon),
    mode.tomorrow || env.RADAR === 'off' ? null : (deps.fetchRadar || fetchRadar)(loc.lat, loc.lon, deps.now || new Date()).catch(() => null),
  ]);
  const day = buildDay(forecast, ymd, radar);
  const periods = rainPeriods(day);
  const slots = buildSlots(day);
  const plan = planDay(day, periods, mode.from);
  // Kleine Tageswerte: morgens der tiefste Wert, mittags Durchschnitt, abends (fallend) der kältere Wert
  if (slots[0]) slots[0].temp = slots[0].tempMin;
  const opts = {
    nowSlot: plan.slot, items: plan.items, tomorrow: mode.tomorrow, nowH: clock.hour + clock.minute / 60,
    dateLabel: dateLabel(ymd), dateShort: dateShort(ymd), updated, refreshMin, place: loc.label, placeName: loc.name || loc.label,
  };
  const svg = renderScreen(day, periods, slots, opts);
  const svg_half = renderHalf(day, periods, slots, opts);
  return { svg, svg_half, updated, place: loc.label, date: ymd };
}

const PREVIEW = (svg, half) => `<!doctype html><html lang="de"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="300">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Anziehwetter">
<meta name="theme-color" content="#000000">
<title>Was zieh ich an?</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap">
<style>
  html, body { margin: 0; height: 100%; background: #2a2c2e; }
  body { display: grid; place-items: center; padding: 12px; box-sizing: border-box; }
  .screen { width: 100%; max-width: ${half ? 400 : 800}px; aspect-ratio: ${half ? '400 / 480' : '800 / 480'}; background: #fff; border-radius: 6px; overflow: hidden; }
  .screen svg { display: block; width: 100%; height: 100%; }
</style>
<div class="screen">${svg}</div>`;

export default {
  async fetch(request, env = {}, ctx = { waitUntil() {} }) {
    const url = new URL(request.url);
    if (url.pathname === '/favicon.ico') return new Response(null, { status: 204 });
    const lastKey = `last:${url.searchParams.get('plz') || ''}:${url.searchParams.get('ll') || ''}`;
    let data;
    try {
      data = await makeScreen(url.searchParams, env);
      if (env.GEO && data.place) ctx.waitUntil(env.GEO.put(lastKey, JSON.stringify(data), { expirationTtl: 60 * 60 * 24 * 2 }));
    } catch (err) {
      console.error(err);
      const last = env.GEO ? await env.GEO.get(lastKey, 'json') : null;
      data = last || { svg: errorScreen('Anziehwetter', 'Wetterdaten gerade nicht erreichbar', 'Neuer Versuch beim nächsten Aufwachen.'), svg_half: errorHalf('Anziehwetter', 'Wetter nicht erreichbar', 'Neuer Versuch beim nächsten Aufwachen.'), updated: '', place: '' };
    }
    const view = url.searchParams.get('format') || (url.pathname.endsWith('/screen.svg') ? 'svg' : url.pathname.endsWith('/preview') ? 'preview' : 'json');
    const half = url.searchParams.get('layout') === 'half';
    const pic = half ? data.svg_half : data.svg;
    if (view === 'svg') return new Response(pic, { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'no-store' } });
    if (view === 'preview') return new Response(PREVIEW(pic, half), { headers: { 'content-type': 'text/html; charset=utf-8' } });
    return Response.json(data, { headers: { 'cache-control': 'no-store' } });
  },
};
