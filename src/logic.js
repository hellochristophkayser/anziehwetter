// Anziehwetter: Regeln für Kleidung, "Nimm mit" und Regenphasen.
// Ein "Tag" (day) enthält Stundenwerte 6–22 Uhr (17 Werte) und Viertelstunden 6:00–22:00 (64 Werte):
//   day.temp, day.feels, day.pop, day.code, day.wind, day.uv  → Länge 17
//   day.rain (mm/h je Viertelstunde), day.snow (true/false)     → Länge 64

export const H0 = 6;           // erste Stunde
export const Q = 64;           // Viertelstunden 6:00–22:00
export const SLOTS = [
  { key: 'morgens', from: 6,  to: 10 },
  { key: 'mittags', from: 10, to: 15 },
  { key: 'abends',  from: 15, to: 20 },
];

export const fmtT = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
export const rainClass = v => v >= 10 ? 'stark' : v >= 2.5 ? 'mäßig' : v >= 0.5 ? 'leicht' : 'Niesel';
// Gefühlte Temperatur im Vergleich zur echten (Mittel im Zeitfenster)
export const feelWord = d => d <= -2 ? 'kälter' : d >= 2 ? 'wärmer' : 'gleich';
// Wind nach Beaufort: bis Bft 3 schwach, Bft 4–5 mittel, Bft 6–7 stark, ab Bft 8 Sturm (km/h)
export const windWord = k => k >= 62 ? 'Sturm' : k >= 39 ? 'stark' : k >= 20 ? 'mittel' : 'schwach';
// UV-Index nach WHO-Stufen
export const uvWord = u => u >= 8 ? 'sehr hoch' : u >= 6 ? 'hoch' : u >= 3 ? 'mittel' : 'niedrig';

export function worstIcon(codes) {
  const rank = c => c >= 95 ? 6 : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 5 : (c >= 61 && c <= 67) || (c >= 80 && c <= 82) ? 4 : c >= 51 && c <= 57 ? 3 : c === 45 || c === 48 ? 2 : c === 3 ? 1.5 : c === 2 ? 1 : 0;
  let c = codes[0]; for (const x of codes) if (rank(x) > rank(c)) c = x;
  if (c >= 95) return 'gewitter';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'schnee';
  if (c === 63 || c === 65 || c === 81 || c === 82) return 'regen2';
  if (c === 61 || c === 80 || c === 66 || c === 67) return 'regen1';
  if (c >= 51 && c <= 57) return 'niesel';
  if (c === 45 || c === 48) return 'nebel';
  if (c === 3) return 'wolke';
  if (c === 2 || c === 1) return 'teils';
  return 'sonne';
}

export function rainPeriods(day) {
  const out = []; let cur = null, gap = 0;
  for (let i = 0; i < Q; i++) {
    if (day.rain[i] >= 0.1) {
      if (!cur) cur = { s: i, e: i, max: 0, sum: 0, snow: false };
      cur.e = i; cur.max = Math.max(cur.max, day.rain[i]); cur.sum += day.rain[i] / 4; cur.snow = cur.snow || day.snow[i]; gap = 0;
    } else if (cur) { gap++; if (gap > 2) { out.push(cur); cur = null; gap = 0; } }
  }
  if (cur) out.push(cur);
  return out.map(r => {
    const p = { ...r, from: H0 + r.s / 4, to: H0 + (r.e + 1) / 4, storm: false };
    for (let h = Math.floor(p.from); h < Math.ceil(p.to); h++) if (day.code[h - H0] >= 95) p.storm = true;
    return p;
  });
}

export function slotData(day, s) {
  // Zeiträume dürfen auf Viertelstunden beginnen/enden (z. B. 14:15–17:15)
  const hi = []; for (let h = Math.floor(s.from); h < Math.ceil(s.to); h++) hi.push(h - H0);
  const qi = []; for (let i = Math.round((s.from - H0) * 4); i < Math.round((s.to - H0) * 4); i++) qi.push(i);
  const avg = a => hi.reduce((x, i) => x + a[i], 0) / hi.length;
  const tempAvg = avg(day.temp), feelsAvg = avg(day.feels);
  // Für "wie kalt wird es?" zählt auch der Wert am Ende des Zeitraums (z. B. 20 Uhr)
  const end = Math.ceil(s.to) - H0, he = end < day.temp.length && !hi.includes(end) ? [...hi, end] : hi;
  const tempMin = Math.min(...he.map(i => day.temp[i]));
  // Wird es im Zeitraum kühler, zeigen wir den kälteren Wert statt des Durchschnitts
  const falling = day.temp[he.at(-1)] < day.temp[he[0]] - 1;
  return {
    ...s,
    temp: Math.round(falling ? tempMin : tempAvg), tempAvg, feelsAvg, falling,
    tempMin,
    tempMax: Math.max(...hi.map(i => day.temp[i])),
    feelsMax: Math.max(...hi.map(i => day.feels[i])),
    feels: Math.min(...he.map(i => day.feels[i])),
    rainMax: Math.max(...qi.map(i => day.rain[i])),
    rainSum: qi.reduce((x, i) => x + day.rain[i] / 4, 0),
    snow: qi.some(i => day.snow[i] && day.rain[i] > 0),
    pop: Math.max(...hi.map(i => day.pop[i])),
    uv: Math.max(...hi.map(i => day.uv[i])),
    wind: Math.max(...hi.map(i => day.wind[i])),
    icon: worstIcon(hi.map(i => day.code[i])),
    storm: hi.some(i => day.code[i] >= 95),
  };
}

export function outfitFor(d) {
  const f = d.feels;
  const wet = !d.snow && (d.rainMax >= 0.3 || d.pop >= 60);
  const o = { head: null, top: null, legs: null, feet: null, scarf: false, gloves: false, cream: false };
  o.top  = f <= 3 ? 'winterjacke' : f <= 11 ? 'jacke' : f <= 17 ? 'pulli' : 'tshirt';
  o.legs = f >= 22 ? 'kurz' : 'hose';
  o.feet = f >= 22 ? 'sandalen' : f <= 3 ? 'winterstiefel' : 'schuhe';
  if (f <= 7) o.head = 'muetze'; else if (d.uv >= 3) o.head = 'kappe';
  if (f <= 3) { o.scarf = true; o.gloves = true; }
  if (d.uv >= 3) o.cream = true;
  // Warmer, leichter Schauer (ab 20 °C gefühlt, unter 2,5 mm/h, kein Gewitter): kurze Sachen bleiben, Regenjacke kommt in den Rucksack
  if (wet && f >= 20 && d.rainMax < 2.5 && !d.storm) { o.rainPack = true; return o; }
  if (wet) {
    if (f > 3) o.top = 'regenjacke';
    if (!o.head) o.head = 'kapuze';
    if (f < 20) o.feet = 'gummistiefel';
    if (f < 18 && (d.rainSum >= 1 || d.rainMax >= 1)) o.legs = 'matschhose';
  }
  if (d.snow) { o.legs = 'schneehose'; o.feet = 'winterstiefel'; }
  return o;
}

export function buildSlots(day) {
  return SLOTS.map(s => buildWindow(day, s.from, s.to, s.key));
}

// Beliebiges Zeitfenster [from, to) in vollen Stunden, mit Kleidung
export function buildWindow(day, from, to, key) {
  const d = slotData(day, { key, from, to });
  return { ...d, outfit: outfitFor(d) };
}

// Alles nach dem Jetzt-Fenster bis 20 Uhr, aufgeteilt nach morgens/mittags/abends
export function laterWindows(day, from) {
  return SLOTS.map(s => ({ ...s, from: Math.max(s.from, from) }))
    .filter(s => s.from < s.to)
    .map(s => buildWindow(day, s.from, s.to, s.key));
}

const cap = s => s[0].toUpperCase() + s.slice(1);

export function packList(day, periods, nowSlot, later) {
  const now = nowSlot.outfit;
  const items = [], notes = [], why = [];
  const add = (kind, reason) => { if (!items.some(i => i.kind === kind)) items.push({ kind, reason }); };
  const laterFrom = later.length ? later[0].from : 24;
  // Regen
  if (later.some(s => s.outfit.top === 'regenjacke' || s.outfit.feet === 'gummistiefel' || s.outfit.head === 'kapuze')) {
    const p = periods.find(r => r.to > laterFrom && (r.max >= 0.3 || r.storm));
    const reason = p && p.storm ? 'gewitter' : 'regen';
    if (later.some(s => s.outfit.top === 'regenjacke') && now.top !== 'regenjacke' && now.top !== 'winterjacke') add('regenjacke', reason);
    if (later.some(s => s.outfit.feet === 'gummistiefel') && now.feet !== 'gummistiefel') add('gummistiefel', reason);
    if (later.some(s => s.outfit.legs === 'matschhose') && now.legs !== 'matschhose') add('matschhose', reason);
    if (items.length) why.push(p ? `${p.storm ? 'Gewitter' : 'Regen'} ab ${fmtT(Math.max(p.from, laterFrom))}` : 'Regen möglich');
  }
  // Sonne
  // Sonne: eingecremt wird morgens (siehe creamNow), eingepackt nur zum Nachcremen bei hohem UV
  if (later.some(s => s.outfit.cream)) {
    const hatLater = later.some(s => s.outfit.head === 'kappe') && now.head !== 'kappe';
    const uvHigh = later.some(s => s.uv >= 6);
    if (hatLater) add('kappe', 'sonne');
    if (uvHigh) add('nachcremen', 'sonne');
    if (hatLater || uvHigh) { const h = day.uv.findIndex((u, i) => u >= (uvHigh ? 6 : 3) && H0 + i >= laterFrom); if (h >= 0) why.push(`${uvHigh ? 'UV hoch' : 'Sonne'} ab ${H0 + h} Uhr`); }
  }
  // Warmer Schauer jetzt oder später: Regenjacke einpacken
  const showerLater = later.find(s => s.outfit.rainPack) ;
  if (now.rainPack || (showerLater && now.top !== 'regenjacke')) {
    const p = periods.find(r => r.to > nowSlot.from && r.max >= 0.1);
    add('regenjacke', 'regen');
    why.push(p ? `Schauer ab ${fmtT(Math.max(p.from, nowSlot.from))}` : 'Schauer möglich');
  }
  // Zwiebelprinzip: Jacke jetzt, später warm → leichte Schicht drunter
  const warmest = later.reduce((m, s) => (!m || s.feelsMax > m.feelsMax ? s : m), null);
  const outer = ['jacke', 'winterjacke', 'regenjacke'].includes(now.top);
  if (outer && warmest && warmest.feelsMax >= 12 && warmest.feelsMax - nowSlot.feels >= 6) {
    const inner = warmest.feelsMax >= 18 ? 'tshirt' : 'pulli';
    add(inner === 'tshirt' ? 'drunterT' : 'drunterP', 'warm');
    // Uhrzeit der wärmsten Stunde nennen, nicht den Tagesabschnitt (abends wird es meist schon kühler)
    let ph = Math.floor(warmest.from); for (let h = ph; h < Math.ceil(warmest.to); h++) if (day.temp[h - H0] > day.temp[ph - H0]) ph = h;
    why.push(`Um ${ph} Uhr ${day.temp[ph - H0]}° · Jacke aus`);
  }
  // Mütze nur für den kalten Morgen
  if (now.head === 'muetze' && warmest && warmest.feelsMax > 9) notes.push(`${cap(warmest.key)} Mütze in den Rucksack`);
  // Kälter oder wärmer (nach gefühlter Temperatur)
  const coldRank = f => f <= 3 ? 3 : f <= 11 ? 2 : f <= 17 ? 1 : 0;
  const nowRank = coldRank(nowSlot.feels);
  const colder = later.find(s => coldRank(s.feels) > nowRank);
  const warmer = later.find(s => coldRank(s.feels) < nowRank);
  // Deutlicher Temperatursturz (ab 5 Grad) auch innerhalb einer Stufe: eine Schicht mehr
  const drop = later.find(s => s.feels <= nowSlot.feels - 5);
  const cold = colder || drop;
  if (cold) {
    const byRank = { 1: 'pulli', 2: 'jacke', 3: 'winterjacke' }[coldRank(cold.feels)];
    const oneMore = { tshirt: 'pulli', pulli: 'jacke', jacke: 'winterjacke' }[now.top];
    const kind = colder ? byRank : oneMore;
    const covered = items.some(i => i.kind === 'regenjacke') && kind !== 'winterjacke';
    if (kind && !covered) add(kind, 'kalt');
    if (cold.outfit.head === 'muetze' && now.head !== 'muetze') add('muetze', 'kalt');
    const text = `${cap(cold.key)} nur ${cold.tempMin}°`;
    if (items.some(i => i.reason === 'kalt')) why.push(text); else notes.push(`${cap(cold.key)} kälter`);
  } else if (warmer && nowRank >= 2) {
    const lighter = { 0: 'ein T-Shirt', 1: 'ein Pullover' }[coldRank(warmer.feels)];
    notes.push(lighter ? `${cap(warmer.key)} reicht ${lighter}` : `${cap(warmer.key)} wärmer`);
  }
  return { items: items.slice(0, 3), why, notes };
}

// Welches Zeitfenster zeigt die Figur? Die nächsten 3 Stunden (6–20 Uhr).
// Ab 19 Uhr: der nächste Morgen (6–10 Uhr).
// Welcher Zeitraum wird angezeigt? Der Screen plant voraus: Er hängt bis zur nächsten
// Aktualisierung am Display, und zwischen Lesen und Losgehen vergeht auch noch Zeit.
// Beginn = jetzt + Vorlauf (halbes Aktualisierungsintervall + 30 min), auf die nächste
// Viertelstunde gerundet, dann 3 Stunden. Frühestens 6 Uhr, spätestens 17–20 Uhr. Beginnt er erst ab 19 Uhr: morgen früh
// (bei 30 min Takt ab 18:15, bei 60 min Takt ab 18:00).
export function screenMode(hour, minute = 0, refreshMin = 30) {
  const lead = Math.round(refreshMin / 2) + 30;
  const start = Math.ceil((hour * 60 + minute + lead) / 15) / 4;
  // Losgehen erst ab 19 Uhr → der Tag ist gelaufen, dann schon für morgen früh planen
  if (hour >= 19 || start >= 19) return { from: 7.5, to: 10.5, tomorrow: true };   // morgen: Losgehen ca. 7:30
  const from = Math.min(Math.max(start, 6), 17);
  return { from, to: Math.min(20, from + 3), tomorrow: false };
}
