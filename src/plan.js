// Tagesplan: normal anziehen für den Tag, für den kühlen Morgen etwas drüber mitnehmen.
//
//  • Grundschicht (was die Kinder anhaben) = Durchschnitt der gefühlten Temperatur
//    im Kern des Tages (11–17 Uhr bzw. ab dem Losgehen), NICHT die Spitze.
//  • Beine und Schuhe richten sich nach dem kältesten Moment (Leggings zieht man unterwegs nicht aus).
//  • Ist es beim Losgehen eine oder zwei Stufen kälter: Pulli und/oder Jacke „bis … Uhr“.
//  • Später dazu: Sonnenhut, Nachcremen, Regensachen, wärmere Schicht für den Abend („ab … Uhr“).
import { H0, fmtT, outfitFor, slotData } from './logic.js';

const THR = { pulli: 17, jacke: 11, winterjacke: 3 };        // bis zu dieser gefühlten Temperatur braucht man das Teil
const SAFE = 2;                                               // Puffer, bevor etwas ausgezogen wird
export const rank = f => f <= 3 ? 3 : f <= 11 ? 2 : f <= 17 ? 1 : 0;
const RANK_TOP = ['tshirt', 'pulli', 'jacke', 'winterjacke'];

export function planDay(day, periods, dep) {
  const F = h => day.feels[Math.min(Math.max(Math.round(h), H0), H0 + day.feels.length - 1) - H0];
  // Kern des Tages
  let cf = Math.max(dep, 11), ct = 17;
  if (dep >= 16) { cf = dep; ct = 20; }
  if (ct - cf < 1) cf = ct - 1;
  const core = slotData(day, { key: 'tag', from: cf, to: ct });
  const whole = slotData(day, { key: 'tag', from: dep, to: Math.max(ct, dep + 1) });
  const baseF = core.feelsAvg;
  const depF = Math.min(F(dep), F(dep + 1));
  const minF = Math.min(...Array.from({ length: Math.ceil(ct) - Math.floor(dep) + 1 }, (_, i) => F(Math.floor(dep) + i)));

  // Grundschicht, trocken gerechnet
  const o = outfitFor({ ...core, feels: baseF, rainMax: 0, rainSum: 0, pop: 0, snow: false, storm: false, uv: 0 });
  const baseRank = rank(baseF), depRank = rank(depF);
  o.legs = minF >= 20 ? 'kurz' : 'hose';
  o.feet = minF >= 22 ? 'sandalen' : depF <= 3 ? 'winterstiefel' : 'schuhe';
  o.pants = o.top === 'tshirt' && minF < 15;                 // kühler Morgen: lange Hose statt Rock/Kleid
  o.head = null;

  const items = [];
  const add = (kind, label) => { if (!items.some(i => i.kind === kind)) items.push({ kind, label }); };
  const offAt = kind => { for (let h = Math.floor(dep) + 1; h < ct; h++) if (F(h) > THR[kind] + SAFE) return h; return null; };
  const bis = kind => { const h = offAt(kind); return h ? `bis ${h} Uhr` : 'morgens'; };

  // Regen: jetzt (beim Losgehen) → Regensachen an; später → einpacken
  const wet = periods.filter(r => (r.max >= 0.3 || r.storm || r.snow) && r.to > dep && r.from < 20);
  const now = wet.find(r => r.from <= dep + 1.5);
  const warmShower = r => !r.storm && !r.snow && r.max < 2.5 && baseF >= 20;
  let hood = false;
  if (now && !warmShower(now)) {
    if (now.snow) { o.legs = 'schneehose'; o.feet = 'winterstiefel'; }
    else {
      if (baseRank < 3) o.top = 'regenjacke';
      o.head = 'kapuze'; hood = true;
      if (baseF < 20) o.feet = 'gummistiefel';
      if (baseF < 18 && (now.sum >= 1 || now.max >= 1)) o.legs = 'matschhose';
    }
  }

  // Morgens drüber: jede Stufe zwischen Grundschicht und Losgehen
  if (depRank > baseRank) {
    if (baseRank === 0) add('pulli', bis('pulli'));
    if (depRank >= 2 && o.top !== 'regenjacke') add(depRank === 3 ? 'winterjacke' : 'jacke', bis(depRank === 3 ? 'winterjacke' : 'jacke'));
    if (depF <= 7 && baseF > 7) add('muetze', (() => { for (let h = Math.floor(dep) + 1; h < ct; h++) if (F(h) > 9) return `bis ${h} Uhr`; return 'morgens'; })());
  }

  // Regen später
  const later = wet.find(r => r !== now);
  const abT = h => { const t = fmtT(h); return t.endsWith(':00') ? `ab ${+t.slice(0, 2)} Uhr` : `ab ${t.replace(/^0/, '')}`; };
  if (!now && later) {
    const when = abT(Math.max(later.from, dep));
    add('regenjacke', when);
    if (!warmShower(later) && baseF < 20 && (later.max >= 1 || later.storm)) add('gummistiefel', when);
  } else if (now && warmShower(now)) add('regenjacke', abT(Math.max(now.from, dep)));

  // Sonne: Hut auf, wenn schon beim Losgehen UV ≥ 3, sonst einpacken
  const uvH = (() => { for (let h = Math.floor(dep); h < ct; h++) if (day.uv[h - H0] >= 3) return h; return null; })();
  o.cream = uvH !== null && uvH < 17;
  if (uvH !== null) {
    if (uvH <= dep + 0.5 && !hood) o.head = 'kappe';
    else if (!hood) add('kappe', `ab ${uvH} Uhr`);
    const hi = (() => { for (let h = Math.floor(dep); h < ct; h++) if (day.uv[h - H0] >= 6) return h; return null; })();
    if (hi !== null) add('nachcremen', `ab ${hi} Uhr`);
  }
  if (depF <= 3) { o.scarf = true; o.gloves = true; }

  // Abends kälter als die Grundschicht → wärmere Schicht einpacken
  for (let h = Math.max(Math.floor(dep) + 1, 15); h <= 20; h++) {
    const r = rank(F(h));
    if (r > baseRank && F(h) < baseF - 3) { add(RANK_TOP[r], `ab ${h} Uhr`); break; }
  }

  return {
    outfit: o,
    items: items.slice(0, 3),
    slot: { ...core, key: 'jetzt', temp: Math.round(core.tempAvg), icon: whole.icon, from: cf, to: ct, outfit: o },
    dep, depF, baseF,
  };
}
