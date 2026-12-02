// Zwei Mädchen mit eigener Haltung und eigener Kleidung (lokale Einheiten, Figur ca. 100 × 138)
const B = '#000', W = '#fff';
const ln = (x1, y1, x2, y2, c, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const pl = (pts, c, w) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Ärmel als Schlauch mit Kontur; fill = Stofffarbe oder Muster
function sleeve(pts, fill, w = 10) {
  return fill === B ? pl(pts, B, w) : pl(pts, B, w + 5) + pl(pts, fill, w);
}
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Kategorie aus der Kleidung ableiten
export function style(o) {
  if (o.top === 'regenjacke') return 'regen';
  if (o.top === 'winterjacke') return 'winter';
  if (o.top === 'jacke') return 'jacke';
  if (o.top === 'pulli') return 'pulli';
  return 'warm';
}

// who: 'gross' | 'klein' · arms: { l: [[x,y]…], r: [[x,y]…] } Punkte von der Schulter zur Hand
export function kid(o, who, arms) {
  const st = style(o), big = who === 'gross';
  let g = '';
  const hands = [arms.l.at(-1), arms.r.at(-1)];

  // ---- Haare hinten ----
    // Große: zwei blonde Zöpfe, seitlich abstehend, mit schwarzen Haargummis
  if (big) g += `<path d="M34,18 Q22,20 18,34 Q24,30 30,30 Z" fill="${W}" stroke="${B}" stroke-width="2.4" stroke-linejoin="round"/><path d="M66,18 Q78,20 82,34 Q76,30 70,30 Z" fill="${W}" stroke="${B}" stroke-width="2.4" stroke-linejoin="round"/><rect x="28" y="24" width="5" height="5" rx="1" fill="${B}"/><rect x="67" y="24" width="5" height="5" rx="1" fill="${B}"/>`;
  // Kleine: dunkler Bob bis zum Kinn, eng am Kopf
  else g += `<path d="M30,36 Q29,18 38,10 Q50,2 62,10 Q71,18 70,36 Q65,40 59,37 L41,37 Q35,40 30,36 Z" fill="${B}"/>`;

  // ---- Kapuze ----
  if (st === 'regen') g += `<circle cx="50" cy="22" r="20" fill="url(#hatch)" stroke="${B}" stroke-width="3"/>`;

  // ---- Beine / Unterteil ----
  const legs = (fill, to = 128) => {
    const a = [[41, 96], [40, to]], b = [[59, 96], [60, to]];
    return (fill === B ? '' : pl(a, B, 18) + pl(b, B, 18)) + pl(a, fill, 13) + pl(b, fill, 13);
  };
  // Beine richten sich nach der Hose aus den Regeln (Große: nie Matschhose)
  if (o.legs === 'kurz' || (st === 'warm' && o.legs !== 'hose')) {
    g += ln(42, 100, 41, 131, B, 3.5) + ln(58, 100, 59, 131, B, 3.5);            // nackte Beine
  } else if (!big && o.legs === 'matschhose') {
    g += legs('url(#chk)') + `<path d="M31,86 L69,86 L68,100 L32,100 Z" fill="url(#chk)" stroke="${B}" stroke-width="3"/>`;
  } else if (!big && o.legs === 'schneehose') {
    g += legs(W) + `<path d="M31,86 L69,86 L68,100 L32,100 Z" fill="${W}" stroke="${B}" stroke-width="3"/>` + [104, 114].map(y => ln(33, y, 47, y, B, 2) + ln(53, y, 67, y, B, 2)).join('');
  } else {
    if (o.pants && big) g += legs(W) + `<path d="M31,86 L69,86 L68,100 L32,100 Z" fill="${W}" stroke="${B}" stroke-width="3"/>` + ln(41, 100, 40.5, 124, B, 1.4) + ln(59, 100, 59.5, 124, B, 1.4);   // helle Jeans
    else g += legs(B) + ln(36, 100, 35, 126, W, 1.6) + ln(64, 100, 65, 126, W, 1.6);   // Leggings mit Seitenstreifen
  }

  // ---- Arme hinter dem Oberkörper ----
  const arm = (pts, kind) => {
    if (kind === 'kurz') { const e = lerp(pts[0], pts[1], 0.35); return pl(pts, B, 3.5) + sleeve([pts[0], e], W, 11); }
    if (kind === 'puff') return pl(pts, B, 3.5) + `<circle cx="${pts[0][0]}" cy="${pts[0][1] + 2}" r="7" fill="${W}" stroke="${B}" stroke-width="2.5"/>`;
    return sleeve(pts, kind);
  };
  const sleeveKind = {
    warm: big ? 'kurz' : 'puff',
    pulli: W, jacke: big ? B : W, regen: 'url(#hatch)', winter: big ? B : W,
  }[st];
  g += arm(arms.l, sleeveKind) + arm(arms.r, sleeveKind);

  // ---- Oberkörper ----
  const torso = (fill, bottom = 90, flare = 0) =>
    `<path d="M33,40 Q33,37 37,37 L63,37 Q67,37 67,40 L${69 + flare},${bottom} L${31 - flare},${bottom} Z" fill="${fill}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`;
  if (st === 'warm' && o.pants) {
    // T-Shirt mit langer Hose (kühler Morgen)
    g += torso(W, 90) + `<path d="M44,37 L50,43 L56,37" fill="none" stroke="${B}" stroke-width="2.5"/>`;
    g += big ? `<path d="M50,70 C43,62 40,56 45,53 C48,51 50,54 50,56 C50,54 52,51 55,53 C60,56 57,62 50,70 Z" fill="${B}"/>`
             : [[42, 56], [56, 60], [46, 72], [58, 78], [40, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${B}"/>`).join('');
  } else if (st === 'warm' && big) {
    // T-Shirt mit Herz + schwarzer Faltenrock
    g += `<path d="M33,86 L67,86 L75,108 L25,108 Z" fill="${B}"/>` + [34, 42, 50, 58, 66].map(x => ln(x, 90, x + (x - 50) * 0.25, 106, W, 1.4)).join('');
    g += torso(W, 88);
    g += `<path d="M50,70 C43,62 40,56 45,53 C48,51 50,54 50,56 C50,54 52,51 55,53 C60,56 57,62 50,70 Z" fill="${B}"/>`;   // Herz
  } else if (st === 'warm') {
    // Kleid mit Rüschensaum und Punkten
    g += `<path d="M36,38 L64,38 L67,60 L78,100 L22,100 Z" fill="${W}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`;
    g += `<path d="M22,100 Q26,106 30,100 Q34,106 38,100 Q42,106 46,100 Q50,106 54,100 Q58,106 62,100 Q66,106 70,100 Q74,106 78,100" fill="none" stroke="${B}" stroke-width="2.5"/>`;
    g += ln(34, 60, 66, 60, B, 2.5) + [[40, 74], [52, 70], [60, 82], [34, 88], [48, 88], [66, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${B}"/>`).join('');
  } else if (st === 'pulli') {
    g += torso(W);
    if (big) g += [48, 58, 68, 78].map(y => ln(33, y, 67.5, y, B, 4)).join('');      // Ringelpulli
    else g += `<path d="M50,72 C43,64 40,58 45,55 C48,53 50,56 50,58 C50,56 52,53 55,55 C60,58 57,64 50,72 Z" fill="${B}"/>`; // Herz
    g += `<path d="M42,37 Q50,44 58,37" fill="none" stroke="${B}" stroke-width="2.5"/>`;
  } else if (st === 'jacke') {
    if (big) g += torso(B) + ln(50, 40, 50, 88, W, 2.5) + `<path d="M40,37 L50,46 L60,37" fill="none" stroke="${W}" stroke-width="3"/>` + ln(32, 86, 68, 86, W, 2.5);   // Bomberjacke
    else g += torso(W, 94) + [52, 66, 80].map(y => ln(33, y, 67, y, B, 2)).join('') + ln(50, 40, 50, 92, B, 2.5);                                               // Steppjacke weiß
  } else if (st === 'regen') {
    g += torso('url(#hatch)', big ? 104 : 90, big ? 3 : 0) + `<rect x="47.5" y="38" width="5" height="${big ? 64 : 50}" fill="${W}" stroke="${B}" stroke-width="1.5"/>`;
    if (big) g += `<circle cx="42" cy="60" r="2.5" fill="${W}" stroke="${B}" stroke-width="1.5"/><circle cx="58" cy="60" r="2.5" fill="${W}" stroke="${B}" stroke-width="1.5"/>`;
  } else if (st === 'winter') {
    if (big) g += torso(B, 112, 4) + [52, 66, 80, 94].map(y => ln(31, y, 69, y, W, 2)).join('') + ln(50, 40, 50, 110, W, 2.5);   // langer Daunenmantel
    else g += torso(W, 94) + [52, 66, 80].map(y => ln(33, y, 67, y, B, 2)).join('') + ln(50, 40, 50, 92, B, 2.5);
  }
  if (st === 'winter') g += `<rect x="36" y="33" width="28" height="8" rx="4" fill="url(#chk)" stroke="${B}" stroke-width="2.5"/>` + `<rect x="${big ? 56 : 38}" y="38" width="7" height="18" rx="2" fill="url(#chk)" stroke="${B}" stroke-width="2.5"/>`;

  // ---- Kopf ----
  g += `<circle cx="50" cy="22" r="14" fill="${W}" stroke="${B}" stroke-width="3"/><circle cx="45" cy="22" r="1.9" fill="${B}"/><circle cx="55" cy="22" r="1.9" fill="${B}"/><path d="M44.5,27 Q50,31.5 55.5,27" fill="none" stroke="${B}" stroke-width="2.2" stroke-linecap="round"/>`;
  const hat = o.head === 'muetze' || st === 'winter' ? 'muetze' : (o.head === 'kappe' && st !== 'regen') ? 'sonne' : null;   // unter der Kapuze kein Sonnenhut
  if (!hat && st !== 'regen') g += big
    // Seitenscheitel, hell mit Kontur
    ? `<path d="M35.5,21 Q34,6 50,6 Q66,6 65,19 Q58,11 45,13 Q39,15 35.5,21 Z" fill="${W}" stroke="${B}" stroke-width="2.4" stroke-linejoin="round"/><path d="M45,7 Q47,10 45,13" fill="none" stroke="${B}" stroke-width="1.6"/>`
    // ohne Pony: Mittelscheitel, Haarspange
    : `<path d="M35.5,22 Q34.5,6 50,6 Q65.5,6 64.5,22 Q62,11 50,10.5 Q38,11 35.5,22 Z" fill="${B}"/><rect x="52" y="7.5" width="12" height="4" rx="2" fill="${W}" stroke="${B}" stroke-width="1.6" transform="rotate(-20 58 9.5)"/>`;
  if (hat === 'muetze') g += big
    ? `<path d="M35.5,19 A14.5,14.5 0 0 1 64.5,19 Z" fill="${B}"/><rect x="34" y="15" width="32" height="6" rx="2" fill="${B}"/>` + [38, 44, 50, 56, 62].map(x => ln(x, 15.5, x, 20.5, W, 1.4)).join('') + `<circle cx="50" cy="4.5" r="5" fill="${B}"/>`
    : `<path d="M35.5,20 A14.5,14.5 0 0 1 64.5,20 Z" fill="${W}" stroke="${B}" stroke-width="2.5"/><path d="M36,20 L34,30 L39,26 Z M64,20 L66,30 L61,26 Z" fill="${W}" stroke="${B}" stroke-width="2"/><circle cx="50" cy="5" r="4" fill="${W}" stroke="${B}" stroke-width="2.5"/>`;
  if (hat === 'sonne') g += big
    ? `<ellipse cx="50" cy="16" rx="24" ry="5" fill="${B}"/><path d="M37,16 Q37,3 50,3 Q63,3 63,16 Z" fill="${B}"/><path d="M37.5,13 Q50,15.5 62.5,13" fill="none" stroke="${W}" stroke-width="2.5"/>`
    : `<ellipse cx="50" cy="15" rx="21" ry="4.5" fill="${W}" stroke="${B}" stroke-width="2.5"/><path d="M38,15 Q38,4 50,4 Q62,4 62,15 Z" fill="${W}" stroke="${B}" stroke-width="2.5"/>` + [[44, 8], [52, 7], [57, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${B}"/>`).join('');

  // ---- Hände ----
  const glove = st === 'winter';
  hands.forEach(([x, y]) => g += `<circle cx="${x}" cy="${y}" r="5.5" fill="${glove ? B : W}" stroke="${B}" stroke-width="3"/>`);

  // ---- Füße ----
  const foot = (x, mirror) => {
    const f = o.feet;
    if (f === 'sandalen' && !big) return `<rect x="${x - 8}" y="130" width="16" height="6" rx="3" fill="${W}" stroke="${B}" stroke-width="2.5"/>` + ln(x - 4, 130, x + 4, 130, B, 3);
    if (f === 'gummistiefel' || f === 'winterstiefel') return `<rect x="${x - 7}" y="110" width="14" height="22" rx="2" fill="${B}"/><rect x="${x - 7 - (mirror ? 4 : 0)}" y="126" width="18" height="10" rx="3.5" fill="${B}"/>` + (f === 'winterstiefel' ? `<rect x="${x - 8.5}" y="108" width="17" height="6" rx="2" fill="${W}" stroke="${B}" stroke-width="2"/>` : ln(x - 3, 114, x - 3, 124, W, 2));
    // Sneaker: schwarz mit weißer Sohle
    const x0 = mirror ? x - 11 : x - 7, w = 18;
    return `<rect x="${x0}" y="125" width="${w}" height="11" rx="4" fill="${B}"/>` + ln(x0 + 2, 133.5, x0 + w - 2, 133.5, W, 1.8);
  };
  g += foot(40, true) + foot(60, false);
  return g;
}
