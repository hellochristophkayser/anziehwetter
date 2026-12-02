// Prüft die Kälte-Regeln mit einem künstlichen Tag.
import { buildWindow, laterWindows, rainPeriods, packList, screenMode } from '../src/logic.js';
const flat = (a, b, c) => [...Array(4).fill(a), ...Array(8).fill(b), ...Array(5).fill(c)];  // 6–9, 10–17, 18–22
const mk = (m, mi, ab) => ({ temp: flat(m, mi, ab), feels: flat(m, mi, ab), pop: Array(17).fill(0), code: Array(17).fill(1),
  wind: Array(17).fill(10), uv: Array(17).fill(1), rain: Array(64).fill(0), snow: Array(64).fill(false) });
for (const [name, d] of [['Pulli → Jacke (Stufe)', mk(15, 16, 9)], ['17° → 12° (Sturz in Stufe)', mk(17, 18, 12)], ['T-Shirt → 15° abends', mk(23, 25, 15)], ['gleichbleibend', mk(14, 15, 14)]]) {
  for (const hour of [7, 15]) {
  const m = screenMode(hour), r = packList(d, rainPeriods(d), buildWindow(d, m.from, m.to, 'jetzt'), laterWindows(d, m.to));
  console.log(name.padEnd(28), String(hour).padStart(2) + ' Uhr →', r.items.map(i => i.kind).join(', ') || '–', '|', r.why.join(' · ') || '', r.notes.join(' · '));
  }
}
