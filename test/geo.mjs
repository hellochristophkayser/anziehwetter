// PLZ-Suche: jede Quelle einzeln (Netzwerk nötig)
import { resolveLocation } from '../src/geo.js';
for (const plz of ['10245', '10437', '80331', '00000']) {
  const r = await resolveLocation(new URLSearchParams('plz=' + plz), {});
  console.log(plz, r.error ? `→ ${r.error}: ${r.hint}` : `→ ${r.lat.toFixed(4)}, ${r.lon.toFixed(4)} (${r.label})`);
}
