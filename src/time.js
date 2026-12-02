// Uhrzeit und Datum in Europe/Berlin, unabhängig davon, wo der Worker läuft.
const FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function berlinParts(date = new Date()) {
  const p = Object.fromEntries(FMT.formatToParts(date).map(x => [x.type, x.value]));
  return { ymd: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, minute: +p.minute };
}

export function addDays(ymd, n) {
  const d = new Date(ymd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const LABEL = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const dateLabel = ymd => LABEL.format(new Date(ymd + 'T12:00:00Z'));
export const hhmm = (h, m) => String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
const WD = new Intl.DateTimeFormat('de-DE', { weekday: 'long', timeZone: 'UTC' });
export const dateShort = ymd => `${WD.format(new Date(ymd + 'T12:00:00Z'))}, ${+ymd.slice(8, 10)}.${+ymd.slice(5, 7)}.`;
