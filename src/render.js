// Zeichnet den TRMNL-Screen (800 × 480, nur Schwarz/Weiß) als SVG.
import { H0, Q, fmtT, rainClass, feelWord, windWord, uvWord } from './logic.js';
import { kid } from './kids.js';

const B = '#000', W = '#fff';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function tube(x1,y1,x2,y2,w,fill){
  const l = (c,sw) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
  return fill === B ? l(B,w) : l(B,w+5) + l(fill,w);
}

// Sonnenhut: breite Krempe, runder Kopf, helles Hutband
const SUNHAT = `<ellipse cx="50" cy="16" rx="24" ry="5" fill="${B}"/><path d="M37,16 Q37,3 50,3 Q63,3 63,16 Z" fill="${B}"/><path d="M37.5,13 Q50,15.5 62.5,13" fill="none" stroke="${W}" stroke-width="2.5"/>`;

function figure(o, only){
  const show = k => !only || only === k;
  const full = !only;
  const topFill = {tshirt:W, pulli:W, jacke:B, winterjacke:B, regenjacke:'url(#hatch)'}[o.top] || W;
  const legFill = {hose:B, kurz:B, matschhose:'url(#chk)', schneehose:'url(#chk)'}[o.legs] || B;
  let g = '';
  // Haare hinter dem Kopf: große Schwester lange Haare, kleine Schwester Zöpfe
  if (show('head') && o.girl === 'gross') g += `<path d="M33,22 Q32,3 50,4 Q68,3 67,22 Q68,32 70,36 Q62,39 58,33 L42,33 Q38,39 30,36 Q32,32 33,22 Z" fill="${B}" stroke="${W}" stroke-width="2"/>`;
  if (show('head') && o.girl === 'klein') {
    g += `<ellipse cx="29" cy="30" rx="5.5" ry="9" transform="rotate(30 29 30)" fill="${B}"/><ellipse cx="71" cy="30" rx="5.5" ry="9" transform="rotate(-30 71 30)" fill="${B}"/>`;
    g += `<circle cx="33.5" cy="21" r="3.2" fill="${W}" stroke="${B}" stroke-width="2"/><circle cx="66.5" cy="21" r="3.2" fill="${W}" stroke="${B}" stroke-width="2"/>`;
  }
  // Kapuze hinter dem Kopf
  if (show('head') && o.head === 'kapuze') g += `<circle cx="50" cy="22" r="20" fill="${topFill === B ? B : 'url(#hatch)'}" stroke="${B}" stroke-width="3"/>`;
  // Beine
  if (o.dress) {
    g += `<line x1="42" y1="100" x2="41" y2="131" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/><line x1="58" y1="100" x2="59" y2="131" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (show('legs') && o.legs && !o.dress){
    const hips = `<path d="M31,86 L69,86 L68,100 L32,100 Z" fill="${legFill}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`;
    if (o.legs === 'kurz'){
      g += `<line x1="41" y1="104" x2="40" y2="131" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/><line x1="59" y1="104" x2="60" y2="131" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/>`;
      g += hips + tube(41,96,41,106,14,legFill) + tube(59,96,59,106,14,legFill);
    } else {
      g += hips + tube(41,96,40,128,13,legFill) + tube(59,96,60,128,13,legFill);
    }
  }
  if (show('top') && o.top){
    // Arme
    if (o.top === 'tshirt'){
      g += `<line x1="29" y1="58" x2="22" y2="80" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/><line x1="71" y1="58" x2="78" y2="80" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/>`;
      g += tube(35,44,29,57,11,topFill) + tube(65,44,71,57,11,topFill);
    } else {
      g += tube(35,44,22,79,10,topFill) + tube(65,44,78,79,10,topFill);
    }
    // Oberkörper (bei Kleid: ausgestellter Rock bis übers Knie)
    if (o.dress) g += `<path d="M36,38 L64,38 L67,62 L78,104 L22,104 L33,62 Z" fill="${W}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/><line x1="33" y1="62" x2="67" y2="62" stroke="${B}" stroke-width="2.5"/>` + [30,42,54,66].map(x => `<circle cx="${x+2}" cy="86" r="2.2" fill="${B}"/>`).join('');
    else g += `<path d="M33,40 Q33,37 37,37 L63,37 Q67,37 67,40 L69,90 L31,90 Z" fill="${topFill}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/>`;
    if (o.top === 'tshirt' && !o.dress) g += `<path d="M44,37 L50,44 L56,37" fill="none" stroke="${B}" stroke-width="2.5"/>`;
    if (o.top === 'pulli') g += `<path d="M42,37 Q50,44 58,37" fill="none" stroke="${B}" stroke-width="2.5"/><line x1="32" y1="84" x2="68" y2="84" stroke="${B}" stroke-width="2"/>`;
    if (o.top === 'jacke') g += `<line x1="50" y1="39" x2="50" y2="88" stroke="${W}" stroke-width="2.5"/><rect x="36" y="66" width="8" height="6" fill="${W}"/><rect x="56" y="66" width="8" height="6" fill="${W}"/>`;
    if (o.top === 'winterjacke') g += [52,66,80].map(y=>`<line x1="34" y1="${y}" x2="66" y2="${y}" stroke="${W}" stroke-width="2"/>`).join('') + `<line x1="50" y1="39" x2="50" y2="88" stroke="${W}" stroke-width="2.5"/>`;
    if (o.top === 'regenjacke') g += `<rect x="47.5" y="38" width="5" height="51" fill="${W}" stroke="${B}" stroke-width="1.5"/>`;
    if (full && topFill === B && legFill === B) g += `<line x1="32" y1="90.5" x2="68" y2="90.5" stroke="${W}" stroke-width="2"/>`;
  }
  // Matsch-/Schneehose mit Latz
  if ((o.legs === 'matschhose' || o.legs === 'schneehose') && ((full && (o.top === 'pulli' || o.top === 'tshirt')) || only === 'legs')){
    g += `<rect x="37" y="60" width="26" height="30" fill="url(#chk)" stroke="${B}" stroke-width="2.5"/><line x1="39" y1="61" x2="36" y2="39" stroke="${B}" stroke-width="3"/><line x1="61" y1="61" x2="64" y2="39" stroke="${B}" stroke-width="3"/>`;
  }
  // Schal
  if (full && o.scarf) g += `<rect x="36" y="33" width="28" height="8" rx="4" fill="url(#chk)" stroke="${B}" stroke-width="2.5"/><rect x="54" y="38" width="8" height="20" rx="2" fill="url(#chk)" stroke="${B}" stroke-width="2.5"/>`;
  // Nur Kopfbedeckung (für "Nimm mit")
  if (only === 'hat') {
    if (o.head === 'muetze') g += `<path d="M35.5,19 A14.5,14.5 0 0 1 64.5,19 Z" fill="${B}"/><rect x="34" y="16" width="32" height="6" rx="2" fill="${B}"/><line x1="36" y1="15.5" x2="64" y2="15.5" stroke="${W}" stroke-width="2"/><circle cx="50" cy="5.5" r="4.5" fill="${B}"/>`;
    if (o.head === 'kappe') g += SUNHAT;
    return g;
  }
  // Kopf
  if (show('head')){
    g += `<circle cx="50" cy="22" r="14" fill="${W}" stroke="${B}" stroke-width="3"/><circle cx="45" cy="22" r="1.9" fill="${B}"/><circle cx="55" cy="22" r="1.9" fill="${B}"/><path d="M44.5,27 Q50,31.5 55.5,27" fill="none" stroke="${B}" stroke-width="2.2" stroke-linecap="round"/>`;
    if (o.girl && o.head !== 'muetze' && o.head !== 'kappe') g += `<path d="M36.5,19 Q37,8 50,8 Q63,8 63.5,19 Q57,14 50,15.5 Q43,14 36.5,19 Z" fill="${B}"/>`;
    if (o.head === 'muetze') g += `<path d="M35.5,19 A14.5,14.5 0 0 1 64.5,19 Z" fill="${B}"/><line x1="36" y1="15.5" x2="64" y2="15.5" stroke="${W}" stroke-width="2"/><circle cx="50" cy="5.5" r="4.5" fill="${B}"/>`;
    if (o.head === 'kappe') g += SUNHAT;
  }
  // Hände
  if (full){
    const hand = o.gloves ? B : W;
    g += `<circle cx="21" cy="83" r="5.5" fill="${hand}" stroke="${B}" stroke-width="3"/><circle cx="79" cy="83" r="5.5" fill="${hand}" stroke="${B}" stroke-width="3"/>`;
  }
  // Füße
  if (show('feet')){
    if (o.feet === 'schuhe') g += `<rect x="28" y="127" width="16" height="9" rx="4" fill="${B}"/><rect x="56" y="127" width="16" height="9" rx="4" fill="${B}"/>`;
    if (o.feet === 'sandalen') g += `<rect x="29" y="130" width="15" height="6" rx="3" fill="${W}" stroke="${B}" stroke-width="2.5"/><rect x="56" y="130" width="15" height="6" rx="3" fill="${W}" stroke="${B}" stroke-width="2.5"/><line x1="33" y1="130" x2="41" y2="130" stroke="${B}" stroke-width="3"/><line x1="59" y1="130" x2="67" y2="130" stroke="${B}" stroke-width="3"/>`;
    if (o.feet === 'gummistiefel' || o.feet === 'winterstiefel'){
      g += `<rect x="33" y="110" width="14" height="22" rx="2" fill="${B}"/><rect x="27" y="126" width="20" height="10" rx="3.5" fill="${B}"/>`;
      g += `<rect x="53" y="110" width="14" height="22" rx="2" fill="${B}"/><rect x="53" y="126" width="20" height="10" rx="3.5" fill="${B}"/>`;
      if (o.feet === 'winterstiefel') g += `<rect x="31.5" y="108" width="17" height="6" rx="2" fill="${W}" stroke="${B}" stroke-width="2"/><rect x="51.5" y="108" width="17" height="6" rx="2" fill="${W}" stroke="${B}" stroke-width="2"/>`;
      else g += `<line x1="37" y1="114" x2="37" y2="124" stroke="${W}" stroke-width="2"/><line x1="57" y1="114" x2="57" y2="124" stroke="${W}" stroke-width="2"/>`;
    }
  }
  // Sonnencreme: ursprüngliche Flasche (etwas breiter), der Punkt ist eine Sonne, ganz innerhalb der Flasche
  if (show('cream') && o.cream) g += `<rect x="79.5" y="40" width="23" height="27" rx="4" fill="${W}" stroke="${B}" stroke-width="2.5"/><rect x="85" y="34" width="12" height="6" fill="${B}"/><circle cx="91" cy="53" r="3.2" fill="${B}"/><line x1="96.4" y1="53.0" x2="98.4" y2="53.0" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="94.8" y1="56.8" x2="96.2" y2="58.2" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="91.0" y1="58.4" x2="91.0" y2="60.4" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="87.2" y1="56.8" x2="85.8" y2="58.2" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="85.6" y1="53.0" x2="83.6" y2="53.0" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="87.2" y1="49.2" x2="85.8" y2="47.8" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="91.0" y1="47.6" x2="91.0" y2="45.6" stroke="${B}" stroke-width="2" stroke-linecap="round"/><line x1="94.8" y1="49.2" x2="96.2" y2="47.8" stroke="${B}" stroke-width="2" stroke-linecap="round"/>`;
  return g;
}


const PART_BOX = { top:[14,34,86,92], legs:[28,36,72,134], feet:[25,106,75,138], head:[28,0,74,44], hat:[25,1,75,22], cream:[76,33,106,69] };
const ITEM = {
  regenjacke:{o:{top:'regenjacke'}, part:'top', word:'Regenjacke'},
  jacke:{o:{top:'jacke'}, part:'top', word:'Jacke'},
  winterjacke:{o:{top:'winterjacke'}, part:'top', word:'Winterjacke'},
  pulli:{o:{top:'pulli'}, part:'top', word:'Pullover'},
  gummistiefel:{o:{feet:'gummistiefel'}, part:'feet', word:'Gummistiefel'},
  matschhose:{o:{legs:'matschhose'}, part:'legs', word:'Matschhose'},
  kappe:{o:{head:'kappe'}, part:'hat', word:'Sonnenhut'},
  muetze:{o:{head:'muetze'}, part:'hat', word:'Mütze'},
  sonnencreme:{o:{cream:true}, part:'cream', word:'Sonnencreme'},
  nachcremen:{o:{cream:true}, part:'cream', word:'Nachcremen'},
  drunterT:{o:{top:'tshirt'}, part:'top', word:'T-Shirt drunter'},
  drunterP:{o:{top:'pulli'}, part:'top', word:'Pulli drunter'},
};
function itemIcon(kind, cx, cy, size){
  const it = ITEM[kind], [x0,y0,x1,y1] = PART_BOX[it.part];
  const sc = size / Math.max(x1-x0, y1-y0);
  const tx = cx - (x0 + (x1-x0)/2)*sc, ty = cy - (y0 + (y1-y0)/2)*sc;
  return `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) scale(${sc.toFixed(3)})">${figure(it.o, it.part)}</g>`;
}

const CLOUD = 'M16,42 H42 A9,9 0 0 0 42,24 A12,12 0 0 0 19,21 A11,11 0 0 0 16,42 Z';
function sun(cx,cy,r){
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${W}" stroke="${B}" stroke-width="3.5"/>`;
  for (let k=0;k<8;k++){ const a = k*Math.PI/4, r1 = r+5, r2 = r+10;
    s += `<line x1="${(cx+Math.cos(a)*r1).toFixed(1)}" y1="${(cy+Math.sin(a)*r1).toFixed(1)}" x2="${(cx+Math.cos(a)*r2).toFixed(1)}" y2="${(cy+Math.sin(a)*r2).toFixed(1)}" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/>`; }
  return s;
}
function cloud(dx,dy){ return `<path d="${CLOUD}" transform="translate(${dx},${dy})" fill="${W}" stroke="${B}" stroke-width="3.5" stroke-linejoin="round"/>`; }
function drops(n){ const xs = n===1?[28]:n===2?[22,34]:[18,28,38]; return xs.map(x=>`<line x1="${x+2}" y1="44" x2="${x-2}" y2="53" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/>`).join(''); }
function wIcon(k){
  // Niederschlag sitzt IN der Wolke, damit die Temperatur immer gleich darüber liegen kann
  const drop = (x, y) => `<line x1="${x+1.2}" y1="${y}" x2="${x-1.2}" y2="${y+6}" stroke="${B}" stroke-width="2.6" stroke-linecap="round"/>`;
  const flake = (x, y) => `<g stroke="${B}" stroke-width="2.2" stroke-linecap="round"><line x1="${x-3.5}" y1="${y}" x2="${x+3.5}" y2="${y}"/><line x1="${x-1.8}" y1="${y-3}" x2="${x+1.8}" y2="${y+3}"/><line x1="${x+1.8}" y1="${y-3}" x2="${x-1.8}" y2="${y+3}"/></g>`;
  switch(k){
    case 'sonne': return sun(28,28,11);
    case 'teils': return sun(20,20,8) + cloud(6,8);
    case 'wolke': return cloud(0,0);
    case 'nebel': return cloud(0,0) + [26,32].map(y=>`<line x1="20" y1="${y}" x2="40" y2="${y}" stroke="${B}" stroke-width="2.5" stroke-linecap="round"/>`).join('');
    case 'niesel': return cloud(0,0) + [23,30,37].map(x=>`<circle cx="${x}" cy="29" r="1.8" fill="${B}"/>`).join('');
    case 'regen1': return cloud(0,0) + drop(25,25) + drop(33,25);
    case 'regen2': return cloud(0,0) + drop(22,25) + drop(29.5,25) + drop(37,25);
    case 'schnee': return cloud(0,0) + flake(23,29) + flake(30.5,27) + flake(38,29);
    case 'gewitter': return cloud(0,0) + `<path d="M31,21 L25,30 L29,30 L27,36 L35,27 L31,27 L33,21 Z" fill="${B}"/>`;
  }
  return '';
}


// Wetterbild (Körper, Niederschlag, Zahl) mit Ursprung links oben = (0,0)
function weatherArt(sl){
  const L = 0, top = 0;
  let s = '';
  const body = { sonne: 'sonne', teils: 'teils' }[sl.icon] || 'wolke';
  const BODY = { sonne: { g: sun(28,28,11), box: [5.3,5.3,50.7,50.7], w: 130 },
                 teils: { g: sun(20,20,8) + cloud(6,8), box: [0.3,0.3,53.8,51.8], w: 150 },
                 wolke: { g: cloud(0,0), box: [3.2,11.8,52.8,43.8], w: 172 } }[body];
  const [bx0, by0, bx1, by1] = BODY.box, bs = BODY.w / (bx1 - bx0), bh = (by1 - by0) * bs;
  s += `<g transform="translate(${(L - bx0*bs).toFixed(1)},${(top - by0*bs).toFixed(1)}) scale(${bs.toFixed(3)})">${BODY.g}</g>`;
  const tFont = String(sl.temp).length >= 3 ? 80 : 96;
  const tBase = top + bh * 0.8 + tFont * 0.72;             // Ziffern liegen auf dem unteren Rand des Symbols
  // Niederschlag hängt direkt unter der Wolke und liegt HINTER der Zahl
  const my = top + bh + 2, mx = L + 14;
  const drop = x => `<line x1="${x + 8}" y1="${my}" x2="${x - 3}" y2="${my + 46}" stroke="${B}" stroke-width="5.5" stroke-linecap="round"/>`;
  const flake = (x, y) => { const r = 9; return [0, 60, 120].map(a => { const d = a*Math.PI/180; return `<line x1="${(x-Math.cos(d)*r).toFixed(1)}" y1="${(y-Math.sin(d)*r).toFixed(1)}" x2="${(x+Math.cos(d)*r).toFixed(1)}" y2="${(y+Math.sin(d)*r).toFixed(1)}" stroke="${B}" stroke-width="4" stroke-linecap="round"/>`; }).join(''); };
  const MARKS = {
    niesel: [0, 30, 60, 90, 120].map((d, i) => `<circle cx="${mx + 6 + d}" cy="${my + 12 + (i % 2) * 24}" r="4.5" fill="${B}"/>`).join(''),
    regen1: [20, 70, 120].map(d => drop(mx + d)).join(''),
    regen2: [4, 36, 68, 100, 132].map(d => drop(mx + d)).join(''),
    schnee: [[10, 14], [50, 36], [90, 14], [130, 36]].map(([d, y]) => flake(mx + d, my + y)).join(''),
    gewitter: `<path d="M${mx + 114},${my - 4} L${mx + 90},${my + 32} L${mx + 108},${my + 32} L${mx + 96},${my + 62} L${mx + 138},${my + 18} L${mx + 118},${my + 18} L${mx + 128},${my - 4} Z" fill="${B}" stroke="${W}" stroke-width="2"/>`,
    nebel: [4, 18].map(d => `<line x1="${mx}" y1="${my + d}" x2="${mx + 140}" y2="${my + d}" stroke="${B}" stroke-width="5" stroke-linecap="round"/>`).join(''),
  };
  const marks = MARKS[sl.icon] || '';
  s += marks;
  const tAttr = `x="${L - 4}" y="${tBase.toFixed(1)}" font-size="${tFont}" font-weight="700" letter-spacing="-3"`;
  s += `<text ${tAttr} fill="${W}" stroke="${W}" stroke-width="10" stroke-linejoin="round">${sl.temp}°</text><text ${tAttr} fill="${B}">${sl.temp}°</text>`;
  const WORD = { sonne: 'sonnig', teils: 'teils sonnig', wolke: 'bewölkt', nebel: 'neblig', niesel: 'Nieselregen', regen1: 'regnerisch', regen2: 'viel Regen', schnee: 'Schnee', gewitter: 'Gewitter' };
  return { g: s, textBottom: tBase, marksBottom: marks ? my + 58 : 0, wordY: Math.max(tBase + 34, marks ? my + 74 : 0), word: WORD[sl.icon] || '' };
}

function alertList(sl){
  const fw = feelWord(sl.feelsAvg - sl.tempAvg), ww = windWord(sl.wind), uw = uvWord(sl.uv);
  const a = [];
  if (fw !== 'gleich') a.push(`gefühlt ${fw}`);
  if (ww === 'stark' || ww === 'Sturm') a.push(ww === 'Sturm' ? 'Sturm' : 'Wind stark');
  if (uw === 'hoch' || uw === 'sehr hoch') a.push(`UV ${uw}`);
  return a;
}
function pill(a, x, y, size){
  const w = a.length * size * 0.553 + size;
  return `<rect x="${x}" y="${(y - size*1.24).toFixed(1)}" width="${w.toFixed(1)}" height="${(size*1.7).toFixed(1)}" rx="5" fill="${B}"/><text x="${(x + w/2).toFixed(1)}" y="${y}" font-size="${size}" font-weight="700" fill="${W}" text-anchor="middle">${esc(a)}</text>`;
}

// Regen-Überschrift + Leiste 6–20 Uhr + Tagesabschnitte
function rainChart(day, periods, slots, opts, g){
  const { CX, CW, headY, headSize, CT, CH, twoRows, BASE } = g;
  let s = '';
  const nowH = opts.tomorrow ? 0 : opts.nowH;
  const noun = r => r.storm ? 'Gewitter' : r.snow ? 'Schnee' : 'Regen';
  const cls = r => r.storm ? '' : ` · ${rainClass(r.max)}`;
  const relevant = periods.filter(r => r.max >= 0.3 || r.snow);
  const shown = relevant.filter(r => r.to > nowH);
  let head = relevant.length ? 'Kein Regen mehr' : 'Kein Regen';
  if (shown.length){
    const r = shown[0];
    head = r.from <= nowH ? `${noun(r)} bis ${fmtT(r.to)}${cls(r)}` : `${noun(r)} ${fmtT(r.from)}–${fmtT(r.to)}${cls(r)}`;
  }
  s += `<text x="${CX}" y="${headY}" font-size="${headSize}" font-weight="700">${esc(head)}</text>`;
  const CB = CT + CH, MAXV = 14, H1 = 20;   // Achse 6–20 Uhr
  const xh = h => CX + (h - H0) * CW / (H1 - H0);
  const yv = v => CB - Math.sqrt(Math.min(v,MAXV)/MAXV)*CH;
  // Zeitraum, für den die Figur angezogen ist (3 Stunden ab dem Losgehen): gepunktet hinterlegt
  if (!opts.tomorrow && opts.nowSlot && opts.nowSlot.from < H1){
    const f1 = xh(opts.nowSlot.from), f2 = xh(Math.min(H1, opts.nowSlot.to));
    s += `<rect x="${f1.toFixed(1)}" y="${CT}" width="${(f2 - f1).toFixed(1)}" height="${CH}" fill="url(#past)"/>`;
    s += `<line x1="${f1.toFixed(1)}" y1="${CT}" x2="${f1.toFixed(1)}" y2="${CB}" stroke="${B}" stroke-width="2"/><line x1="${f2.toFixed(1)}" y1="${CT}" x2="${f2.toFixed(1)}" y2="${CB}" stroke="${B}" stroke-width="2"/>`;
  }
  const QN = (H1 - H0) * 4;
  for (let i=0;i<QN;i++){
    const v = day.rain[i]; if (v < 0.1) continue;
    const y = yv(v), x = CX + i*CW/QN;
    s += `<rect x="${(x-0.5).toFixed(1)}" y="${(y-1.5).toFixed(1)}" width="${(CW/QN+1).toFixed(2)}" height="${(CB-y+1.5).toFixed(1)}" fill="${W}"/>`;
    s += `<rect x="${(x+0.5).toFixed(1)}" y="${y.toFixed(1)}" width="${(CW/QN-1).toFixed(2)}" height="${(CB-y).toFixed(1)}" fill="${day.snow[i]?'url(#chk)':B}" stroke="${day.snow[i]?B:'none'}" stroke-width="0.8"/>`;
  }
  s += `<line x1="${CX}" y1="${CB}" x2="${CX+CW}" y2="${CB}" stroke="${B}" stroke-width="2.5"/>`;
  [6, 10, 15, 20].forEach(h => s += `<line x1="${xh(h)}" y1="${CB}" x2="${xh(h)}" y2="${CB + 8}" stroke="${B}" stroke-width="2"/>`);
  slots.forEach(d => {
    const cx = (xh(d.from) + xh(d.to)) / 2;
    if (twoRows){
      s += `<text x="${cx.toFixed(1)}" y="${CB + 26}" font-size="18" font-weight="700" text-anchor="middle">${d.temp}°</text>`;
      s += `<text x="${cx.toFixed(1)}" y="${BASE}" font-size="15" font-weight="700" text-anchor="middle">${d.key}</text>`;
    } else {
      s += `<text x="${cx.toFixed(1)}" y="${BASE}" font-size="15" font-weight="700" text-anchor="middle">${d.key} ${d.temp}°</text>`;
    }
  });
  return s;
}

// Kleines Tagesabschnitt-Symbol: Wolke oben, Niederschlag deutlich darunter
function smallIcon(k){
  if (k === 'sonne' || k === 'teils') return wIcon(k);
  const c = cloud(0, -9);
  const drop = x => `<line x1="${x + 2.5}" y1="37" x2="${x - 1.5}" y2="47" stroke="${B}" stroke-width="3.5" stroke-linecap="round"/>`;
  const flake = x => `<g stroke="${B}" stroke-width="2.6" stroke-linecap="round"><line x1="${x-4.5}" y1="43" x2="${x+4.5}" y2="43"/><line x1="${x-2.3}" y1="39" x2="${x+2.3}" y2="47"/><line x1="${x+2.3}" y1="39" x2="${x-2.3}" y2="47"/></g>`;
  switch(k){
    case 'niesel': return c + [20, 30, 40].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 46 : 40}" r="2.4" fill="${B}"/>`).join('');
    case 'regen1': return c + drop(24) + drop(36);
    case 'regen2': return c + drop(18) + drop(29) + drop(40);
    case 'schnee': return c + flake(20) + flake(36);
    case 'gewitter': return c + `<path d="M32,34 L24,44 L29,44 L26,52 L37,40 L32,40 L35,34 Z" fill="${B}"/>`;
    case 'nebel': return c + [39, 45].map(y => `<line x1="16" y1="${y}" x2="42" y2="${y}" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`).join('');
  }
  return c;
}

// Kleines Wetterbild wie das große: Zahl liegt unten auf der Wolke, Niederschlag dahinter
function smallArt(d){
  const body = { sonne: 'sonne', teils: 'teils' }[d.icon] || 'wolke';
  const BODY = { sonne: { g: sun(28,28,11), box: [5.3,5.3,50.7,50.7], w: 44 },
                 teils: { g: sun(20,20,8) + cloud(6,8), box: [0.3,0.3,53.8,51.8], w: 56 },
                 wolke: { g: cloud(0,0), box: [3.2,11.8,52.8,43.8], w: 62 } }[body];
  const [bx0, by0, bx1, by1] = BODY.box, bs = BODY.w / (bx1 - bx0), bh = (by1 - by0) * bs;
  let s = `<g transform="translate(${(-bx0*bs).toFixed(1)},${(-by0*bs).toFixed(1)}) scale(${bs.toFixed(3)})">${BODY.g}</g>`;
  // Niederschlag wie beim großen Bild: hängt unter der Wolke und liegt HINTER der Zahl
  const f = 62 / 172, my = bh + 1, mx = 14 * f;
  const drop = x => `<line x1="${(x + 8*f).toFixed(1)}" y1="${my.toFixed(1)}" x2="${(x - 3*f).toFixed(1)}" y2="${(my + 46*f).toFixed(1)}" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`;
  const flake = (x, y) => [0, 60, 120].map(a => { const r = 4.2, q = a*Math.PI/180; return `<line x1="${(x-Math.cos(q)*r).toFixed(1)}" y1="${(y-Math.sin(q)*r).toFixed(1)}" x2="${(x+Math.cos(q)*r).toFixed(1)}" y2="${(y+Math.sin(q)*r).toFixed(1)}" stroke="${B}" stroke-width="2.4" stroke-linecap="round"/>`; }).join('');
  const P = (x, y) => `${(mx + x*f).toFixed(1)},${(my + y*f).toFixed(1)}`;
  s += ({
    niesel: [0, 30, 60, 90, 120].map((d, i) => `<circle cx="${(mx + (6 + d)*f).toFixed(1)}" cy="${(my + (12 + (i % 2) * 24)*f).toFixed(1)}" r="2.2" fill="${B}"/>`).join(''),
    regen1: [20, 70, 120].map(d => drop(mx + d*f)).join(''),
    regen2: [4, 36, 68, 100, 132].map(d => drop(mx + d*f)).join(''),
    schnee: [[10, 14], [50, 36], [90, 14], [130, 36]].map(([d, y]) => flake(mx + d*f, my + y*f)).join(''),
    gewitter: `<path d="M${P(114,-4)} L${P(90,32)} L${P(108,32)} L${P(96,62)} L${P(138,18)} L${P(118,18)} L${P(128,-4)} Z" fill="${B}" stroke="${W}" stroke-width="1"/>`,
    nebel: [4, 18].map(d => `<line x1="${mx.toFixed(1)}" y1="${(my + d*f + 2).toFixed(1)}" x2="${(mx + 140*f).toFixed(1)}" y2="${(my + d*f + 2).toFixed(1)}" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`).join(''),
  })[d.icon] || '';
  const tb = bh * 0.8 + 30 * 0.72;
  const t = `x="-2" y="${tb.toFixed(1)}" font-size="30" font-weight="700" letter-spacing="-1"`;
  s += `<text ${t} fill="${W}" stroke="${W}" stroke-width="6" stroke-linejoin="round">${d.temp}°</text><text ${t} fill="${B}">${d.temp}°</text>`;
  return s;
}

function body(day, periods, slots, opts){
  const { tomorrow } = opts;
  const sl = opts.nowSlot;
  let s = '';

  // Raster: Rand 24 px (x 24 … 776), Oberkante y 68, gemeinsame Grundlinie unten y 456.
  // ---------- Links: was ziehe ich an? ----------
  const TOP = 68, BASE = 456, L = 24;
  if (tomorrow) s += `<rect x="${L}" y="${TOP - 2}" width="128" height="32" rx="6" fill="${B}"/><text x="${L + 64}" y="${TOP + 21}" font-size="19" font-weight="700" fill="${W}" text-anchor="middle">Für morgen</text>`;
  const top = tomorrow ? TOP + 46 : TOP;
  const wa = weatherArt(sl);
  const WK = 0.85;                                          // Wetter 15 % kleiner
  s += `<g transform="translate(${L},${top}) scale(${WK})">${wa.g}</g>`;
  const wordY = top + wa.wordY * WK - 4;
  s += `<text x="${L}" y="${wordY.toFixed(1)}" font-size="22" font-weight="700">${esc(wa.word)}</text>`;
  // Nur Auffälliges, sonst nichts
  alertList(sl).slice(0, 2).forEach((a, j) => s += pill(a, L, wordY + 42 + j * 36, 17));
  // Ort unten links, auf der gemeinsamen Grundlinie
  s += `<g transform="translate(${L},${BASE - 19})"><path d="M7,20 C7,20 0.5,11.5 0.5,7 A6.5,6.5 0 0 1 13.5,7 C13.5,11.5 7,20 7,20 Z" fill="${B}"/><circle cx="7" cy="7" r="2.6" fill="${W}"/></g>`;
  s += `<text x="${L + 20}" y="${BASE}" font-size="16" font-weight="700">${esc(opts.placeName || opts.place || '')}</text>`;
  // Zwei Mädchen, deutlich hintereinander: die Große hinten, die Kleine vorne rechts davor
  const FB = (BASE - TOP) / 136 * 0.97, FK = FB * 0.68;
  const txB = 282 - 50 * FB, tyB = BASE - 136 * FB;          // Mitte der Großen bei x 282
  const txK = 352 - 50 * FK, tyK = BASE - 136 * FK;          // Mitte der Kleinen bei x 352
  const bigArms = { l: [[35, 44], [18, 62], [30, 78]], r: [[65, 44], [76, 80]] };
  const kidArms = { l: [[35, 44], [22, 79]], r: [[65, 44], [80, 26], [86, 10]] };
  s += `<g transform="translate(${txB.toFixed(1)},${tyB.toFixed(1)}) scale(${FB.toFixed(3)})">${kid(sl.outfit, 'gross', bigArms)}</g>`;
  s += `<g filter="url(#halo)" transform="translate(${txK.toFixed(1)},${tyK.toFixed(1)}) scale(${FK.toFixed(3)})">${kid(sl.outfit, 'klein', kidArms)}</g>`;
  // Sonnencreme bei den Kindern = vor dem Losgehen eincremen (wenn heute bis 17 Uhr UV ab 3 kommt)
  const creamNow = sl.outfit.cream;
  if (creamNow) {
    s += `<g transform="translate(${392 - 82 * 2},${TOP - 30 * 2}) scale(2)">${figure({ cream: true }, 'cream')}</g>`;
  }
  s += `<line x1="458" y1="${TOP - 4}" x2="458" y2="${BASE}" stroke="${B}" stroke-width="2"/>`;

  // ---------- Rechts oben: Nimm mit — jede Kachel mit Uhrzeit (bis … = morgens drüber, ab … = später) ----------
  const items = opts.items || [];
  s += `<text x="478" y="${TOP + 16}" font-size="22" font-weight="700">Nimm mit</text>`;
  const tile = 92, gap = 11, y0 = 104;
  items.slice(0, 3).forEach((it, k) => {
    const cx = 478 + tile/2 + k*(tile + gap);
    s += `<rect x="${(cx - tile/2).toFixed(1)}" y="${y0}" width="${tile}" height="${tile}" rx="12" fill="${W}" stroke="${B}" stroke-width="2.5"/>`;
    s += itemIcon(it.kind, cx, y0 + tile/2, tile - 18);
    if (it.label) s += `<text x="${cx.toFixed(1)}" y="${y0 + tile + 24}" font-size="17" font-weight="700" text-anchor="middle">${esc(it.label)}</text>`;
  });

  // ---------- Rechts unten (Eltern): Regen und Tagesverlauf auf einer Zeitachse ----------
  s += rainChart(day, periods, slots, opts, { CX: 478, CW: 298, headY: 306, headSize: 18, CT: 332, CH: 82, twoRows: true, BASE });
  return s;
}


const DEFS = `<defs><filter id="halo" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="past" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${W}"/><rect width="2" height="2" fill="${B}"/></pattern><pattern id="chk" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="${W}"/><rect width="2" height="2" fill="${B}"/><rect x="2" y="2" width="2" height="2" fill="${B}"/></pattern>` +
  `<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${W}"/><rect width="2.6" height="6" fill="${B}"/></pattern></defs>`;

function frame(title, right, inner){
  return `<svg viewBox="0 0 800 480" width="800" height="480" xmlns="http://www.w3.org/2000/svg" font-family="'Atkinson Hyperlegible', 'Helvetica Neue', Arial, sans-serif">` +
    DEFS + `<rect width="800" height="480" fill="${W}"/>` +
    `<rect width="800" height="44" fill="${B}"/><text x="24" y="31" fill="${W}" font-size="24" font-weight="700">${esc(title)}</text>` +
    `<text x="776" y="28" fill="${W}" font-size="16" font-weight="700" text-anchor="end">${esc(right)}</text>` + inner + `</svg>`;
}

// day: siehe logic.js · opts: { nowSlot, later, tomorrow, nowH, dateLabel, updated, place }
export function renderScreen(day, periods, slots, opts){
  const [h, m] = opts.updated.split(':').map(Number), nx = h*60 + m + (opts.refreshMin || 30);
  const next = `${String(Math.floor(nx/60) % 24).padStart(2,'0')}:${String(nx % 60).padStart(2,'0')}`;
  return frame(opts.dateLabel, `Stand ${opts.updated} Uhr`, body(day, periods, slots, opts));
}

// ---------- Halbe Spalte (TRMNL-Mashup „1 links, 1 rechts“): 400 × 480 ----------
// Links: Wetter jetzt, darunter morgens/mittags/abends als kleine Symbole. Rechts: die Mädchen.
function bodyHalf(day, periods, slots, opts){
  const { tomorrow } = opts;
  const sl = opts.nowSlot;
  const L = 16, R = 384, TOP = 54, BASE = 464;
  let s = '';
  let top = TOP;
  if (tomorrow){
    s += `<rect x="${L}" y="${TOP - 2}" width="112" height="28" rx="6" fill="${B}"/><text x="${L + 56}" y="${TOP + 17}" font-size="17" font-weight="700" fill="${W}" text-anchor="middle">Für morgen</text>`;
    top += 38;
  }
  const k = 0.68, wa = weatherArt(sl);   // 15 % kleiner als zuvor
  s += `<g transform="translate(${L},${top}) scale(${k})">${wa.g}</g>`;
  const wordY = top + wa.wordY * k - 4;
  s += `<text x="${L}" y="${wordY.toFixed(1)}" font-size="19" font-weight="700">${esc(wa.word)}</text>`;
  // Drei kleine Wetterbilder untereinander, genauso gebaut wie das große (Zahl liegt auf der Wolke)
  slots.forEach((d, j) => {
    const y = wordY + 20 + j * 66;
    s += `<g transform="translate(${L},${y.toFixed(1)})">${smallArt(d)}</g>`;
  });
  // Die beiden Mädchen, so groß wie möglich, auf der Grundlinie
  // Nimm mit oben rechts: bis zu 3 kleine Kacheln mit Uhrzeit
  const items = (opts.items || []).slice(0, 3);
  items.forEach((it, j) => {
    const size = 62, x = R - items.length * size - (items.length - 1) * 10 + j * (size + 10);
    s += `<rect x="${x}" y="${TOP - 4}" width="${size}" height="${size}" rx="10" fill="${W}" stroke="${B}" stroke-width="2.5"/>` + itemIcon(it.kind, x + size / 2, TOP - 4 + size / 2, size - 14);
    if (it.label) s += `<text x="${x + size / 2}" y="${TOP + size + 13}" font-size="13" font-weight="700" text-anchor="middle">${esc(it.label)}</text>`;
  });
  const FB = items.length ? 2.45 : 2.85, FK = FB * 0.68;
  const cB = 378 - 47 * FB, cK = cB + 22.6 * FB;
  const txB = cB - 50 * FB, tyB = BASE - 136 * FB;
  const txK = cK - 50 * FK, tyK = BASE - 136 * FK;
  const bigArms = { l: [[35, 44], [18, 62], [30, 78]], r: [[65, 44], [76, 80]] };
  const kidArms = { l: [[35, 44], [22, 79]], r: [[65, 44], [80, 26], [86, 10]] };
  s += `<g transform="translate(${txB.toFixed(1)},${tyB.toFixed(1)}) scale(${FB.toFixed(3)})">${kid(sl.outfit, 'gross', bigArms)}</g>`;
  s += `<g filter="url(#halo)" transform="translate(${txK.toFixed(1)},${tyK.toFixed(1)}) scale(${FK.toFixed(3)})">${kid(sl.outfit, 'klein', kidArms)}</g>`;
  const creamNow = sl.outfit.cream;
  if (creamNow) s += items.length
    ? `<g transform="translate(${R - 103 * 1.3 + 2},${TOP + 92 - 33 * 1.3}) scale(1.3)">${figure({ cream: true }, 'cream')}</g>`
    : `<g transform="translate(${R - 103 * 1.6 + 4},${TOP + 4 - 33 * 1.6}) scale(1.6)">${figure({ cream: true }, 'cream')}</g>`;
  return s;
}

export function renderHalf(day, periods, slots, opts){
  return `<svg viewBox="0 0 400 480" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" font-family="'Atkinson Hyperlegible', 'Helvetica Neue', Arial, sans-serif">` +
    DEFS + `<rect width="400" height="480" fill="${W}"/>` +
    `<rect width="400" height="40" fill="${B}"/><text x="16" y="28" fill="${W}" font-size="20" font-weight="700">${esc(opts.dateShort)}</text>` +
    `<text x="384" y="27" fill="${W}" font-size="15" font-weight="700" text-anchor="end">Stand ${esc(opts.updated)} Uhr</text>` +
    bodyHalf(day, periods, slots, opts) + `</svg>`;
}

export function errorHalf(title, message, hint){
  return `<svg viewBox="0 0 400 480" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" font-family="'Atkinson Hyperlegible', 'Helvetica Neue', Arial, sans-serif"><rect width="400" height="480" fill="${W}"/>` +
    `<rect width="400" height="40" fill="${B}"/><text x="16" y="28" fill="${W}" font-size="20" font-weight="700">${esc(title)}</text>` +
    `<text x="200" y="230" font-size="22" font-weight="700" text-anchor="middle">${esc(message)}</text><text x="200" y="262" font-size="15" text-anchor="middle">${esc(hint || '')}</text></svg>`;
}

export function errorScreen(title, message, hint){
  const inner = `<text x="400" y="230" font-size="34" font-weight="700" text-anchor="middle">${esc(message)}</text>` +
    `<text x="400" y="275" font-size="18" text-anchor="middle">${esc(hint || '')}</text>`;
  return frame(title, 'Anziehwetter', inner);
}
