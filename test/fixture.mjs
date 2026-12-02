// Erzeugt Testdaten im Antwortformat von Open-Meteo (Herbsttag mit Regen am Nachmittag).
const hh = n => String(n).padStart(2, '0');
const S = {
  temp:  [9,9,9,10,12,13,14,15,16,15,14,13,13,12,12,11,11],
  feels: [7,7,8,9,12,13,14,15,15,13,12,11,10,10,9,9,8],
  pop:   [5,5,5,5,10,15,20,30,45,80,90,70,35,45,50,20,10],
  code:  [3,3,2,2,2,1,1,2,3,61,63,61,3,51,51,3,3],
  wind:  [12,12,14,15,18,20,22,24,26,28,25,20,16,14,12,10,10],
  uv:    [0,0,0,1,1,2,2,2,1,1,0,0,0,0,0,0,0],
  segs:  [{ from: 15.25, to: 17.5, at: 16.2, peak: 4.2 }, { from: 19.5, to: 20.25, at: 19.9, peak: 0.4 }],
};
function rateAt(t) {
  let v = 0;
  for (const s of S.segs) if (t >= s.from && t <= s.to) {
    const half = t < s.at ? s.at - s.from : s.to - s.at;
    v = Math.max(v, s.peak * Math.max(0.2, 1 - Math.abs(t - s.at) / half));
  }
  return v;
}
export function openMeteoFixture(days) {
  const hourly = { time: [], temperature_2m: [], apparent_temperature: [], weather_code: [], wind_speed_10m: [], precipitation: [], precipitation_probability: [], uv_index: [] };
  const m15 = { time: [], precipitation: [], snowfall: [] };
  for (const ymd of days) for (let h = 0; h < 24; h++) {
    const i = Math.min(16, Math.max(0, h - 6));
    hourly.time.push(`${ymd}T${hh(h)}:00`);
    hourly.temperature_2m.push(S.temp[i] + 0.3); hourly.apparent_temperature.push(S.feels[i] - 0.2);
    hourly.weather_code.push(S.code[i]); hourly.wind_speed_10m.push(S.wind[i] + 0.4);
    hourly.precipitation.push(rateAt(h - 0.5)); hourly.precipitation_probability.push(S.pop[i]); hourly.uv_index.push(S.uv[i] + 0.2);
    for (let q = 1; q <= 4; q++) {
      const endMin = h * 60 + q * 15;
      if (endMin >= 24 * 60) continue;
      m15.time.push(`${ymd}T${hh(Math.floor(endMin / 60))}:${hh(endMin % 60)}`);
      m15.precipitation.push(Math.round(rateAt((endMin - 7.5) / 60) / 4 * 100) / 100);
      m15.snowfall.push(0);
    }
  }
  return { d2: { hourly, minutely_15: m15 }, std: { hourly } };
}
