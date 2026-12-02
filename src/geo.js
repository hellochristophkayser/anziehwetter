// Ort bestimmen: genauer Punkt (lat_lon) hat Vorrang, sonst PLZ.
// PLZ-Suche mit mehreren Diensten, weil kostenlose Geocoder bei vielen Anfragen blockieren (HTTP 429).
// Reihenfolge: eingebaute Liste → Speicher/KV → Nominatim → Photon → Zippopotam.
const KNOWN = {
  '10245': { lat: 52.5006, lon: 13.4648, name: 'Friedrichshain' },   // Friedrichshain, Mitte des PLZ-Gebiets (OpenStreetMap)
};
const memory = new Map();
// Im Browser keine eigenen Header (sonst CORS-Preflight, und den User-Agent setzt der Browser selbst)
const UA = typeof document === 'undefined' ? { 'User-Agent': 'anziehwetter-trmnl/1.0 (private TRMNL plugin)', 'Accept-Language': 'de' } : {};

export function parseLatLon(v) {
  if (!v) return null;
  const a = String(v).split(/[,;\s]+/).filter(Boolean).map(Number);
  if (a.length !== 2 || !a.every(Number.isFinite) || Math.abs(a[0]) > 90 || Math.abs(a[1]) > 180) return null;
  return { lat: a[0], lon: a[1] };
}

async function json(url, headers) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${new URL(url).host} antwortet mit ${r.status}`);
  return r.json();
}

const SOURCES = [
  async plz => { const h = (await json(`https://nominatim.openstreetmap.org/search?postalcode=${plz}&country=de&format=json&limit=1&accept-language=de`, UA))[0];
    return h && { lat: +h.lat, lon: +h.lon, name: (h.display_name || '').split(',')[1]?.trim() }; },
  async plz => { const f = (await json(`https://photon.komoot.io/api/?q=${plz}%20Deutschland&limit=5&lang=de`, UA)).features || [];
    const h = f.find(x => x.properties?.name === plz) || f.find(x => x.properties?.postcode === plz && x.properties?.countrycode === 'DE');
    return h && { lat: h.geometry.coordinates[1], lon: h.geometry.coordinates[0], name: h.properties.district || h.properties.city }; },
  async plz => { const r = await fetch(`https://api.zippopotam.us/de/${plz}`, { headers: UA });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`api.zippopotam.us antwortet mit ${r.status}`);
    const p = (await r.json()).places?.[0];
    return p && { lat: +p.latitude, lon: +p.longitude, name: p['place name'] }; },
];

export async function resolveLocation(params, env) {
  const ll = parseLatLon(params.get('ll'));
  if (ll) return { ...ll, label: 'Eigener Ort', name: 'Eigener Ort' };

  const plz = (params.get('plz') || env.DEFAULT_PLZ || '10245').trim();
  if (!/^\d{5}$/.test(plz)) return { error: 'PLZ prüfen', hint: `„${plz}“ ist keine 5-stellige Postleitzahl.` };
  const label = `PLZ ${plz}`;
  if (KNOWN[plz]) return { ...KNOWN[plz], label };

  const key = `plz:${plz}`;
  if (memory.has(key)) return memory.get(key);
  const cached = env.GEO ? await env.GEO.get(key, 'json') : null;
  if (cached) { memory.set(key, cached); return cached; }

  let notFound = 0;
  for (const source of SOURCES) {
    try {
      const hit = await source(plz);
      if (hit && Number.isFinite(hit.lat) && Number.isFinite(hit.lon)) {
        const loc = { ...hit, label };
        memory.set(key, loc);
        if (env.GEO) await env.GEO.put(key, JSON.stringify(loc), { expirationTtl: 60 * 60 * 24 * 30 });
        return loc;
      }
      notFound++;
    } catch (e) { console.warn(`PLZ-Suche: ${e.message}`); }
  }
  if (notFound === SOURCES.length) return { error: 'PLZ prüfen', hint: `Zur PLZ ${plz} wurde kein Ort gefunden.` };
  return { error: 'Ort gerade nicht auffindbar', hint: 'Tipp: in den Einstellungen „Genauer Ort“ setzen.' };
}
