'use strict';
/* Foil und Stadt. Aufbau:
   1 Hilfen  2 Zustand  3 Datenadapter (live, Cache, Demo)  4 Go-Score  5 Grafiken  6 Ansichten  7 Blätter  8 Karte  9 Navigation. Vor 9 setzt build.py reise.js ein (Fotos, Reise, Auswahl zu zweit, Meer, 3D-Flug, Wind, Reisepass) */

/* ================= 1 Hilfen ================= */
const DB = JSON.parse(document.getElementById('data').textContent);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const has = v => v != null && !Number.isNaN(v);
const n0 = v => has(v) ? String(Math.round(v)) : '–';
const n1 = v => has(v) ? v.toFixed(1).replace('.', ',') : '–';
const DIRS = ['N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const dir = d => has(d) ? DIRS[Math.round(((d % 360) + 360) % 360 / 22.5) % 16] : '–';
const dist = (a, b, c, d) => { const p = Math.PI / 180, h = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const kmT = k => k < 1 ? `${Math.max(50, Math.round(k * 20) * 50)} m` : `${k < 10 ? n1(k).replace(',0', '') : n0(k)} km`;
const dt = d => new Date(d + 'T12:00:00');
/* Datumstexte einmal bilden und merken: toLocaleDateString ist in Schleifen teuer */
const datum = o => { let f; const m = new Map(); return d => { let t = m.get(d); f ||= new Intl.DateTimeFormat('de-DE', o); if (!t) m.set(d, t = f.format(dt(d))); return t; }; };
const dLong = datum({ weekday: 'long' }), dKurz = datum({ weekday: 'short' }), dShort = d => dKurz(d).replace('.', ''), dNum = datum({ day: 'numeric', month: 'numeric' });

/* ================= Taktgeber: hält den Haupt-Thread frei =================
   pause()     gibt dem Browser kurz die Kontrolle zurück (Eingaben und Bilder gehen vor)
   danach(fn)  erst die Rückmeldung zeichnen, dann die schwere Arbeit. Bei schnellen Klicks läuft nur die letzte
   jeBild(fn)  höchstens ein Aufruf je Bild, für Regler, Suche und andere schnelle Ereignisse
   teile(L,n)  baut n Abschnitte sofort, den Rest stückweise. rest() baut sofort alles zu Ende (für Sprungziele) */
const pause = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
const sicher = (fn, ...a) => { try { const r = fn(...a); r?.catch?.(fehler); return r; } catch (e) { fehler(e); } };
function fehler(e) { console.error(e); const m = document.getElementById('main'); if (m && !m.firstElementChild) m.innerHTML = '<div class="pg"><h1>Das hat nicht geklappt</h1><p class="sub">Ladet die Seite neu oder wählt unten einen anderen Bereich.</p></div>'; }
let dranNr = 0;
function danach(fn, immer) { const n = immer ? 0 : ++dranNr; let da = false; const los = () => { if (da) return; da = true; clearTimeout(k); if (!n || n === dranNr) sicher(fn); }, k = setTimeout(los, 120); requestAnimationFrame(() => setTimeout(los)); } // Zeitgeber, falls der Browser gerade keine Bilder zeichnet
const jeBild = fn => { let q = 0, a; return (...x) => { a = x; q ||= requestAnimationFrame(() => { q = 0; sicher(fn, ...a); }); }; };
let bau = null;
function teile(L, n = 2) { bau = { L: L.slice(n), i: 0 }; return L.slice(0, n).join('') + (L.length > n ? '<div class="bau" hidden></div>' : ''); }
function rest() { const b = bau, o = document.querySelector('.bau'); bau = null; if (b && o) { o.insertAdjacentHTML('beforebegin', b.L.slice(b.i).join('')); o.remove(); } }
async function bauen() { const b = bau, o = document.querySelector('.bau'); if (!b || !o) return; while (b.i < b.L.length) { await pause(); if (bau !== b || !o.isConnected) return; const t = performance.now(); do o.insertAdjacentHTML('beforebegin', b.L[b.i++]); while (b.i < b.L.length && performance.now() - t < 6); } o.remove(); bau = null; }
const durT = m => m < 60 ? `${m} Minuten` : m === 60 ? 'eine Stunde' : m === 90 ? 'eineinhalb Stunden' : m % 60 === 0 ? `${m / 60} Stunden` : m % 60 === 30 ? `${n1(m / 60)} Stunden` : `${Math.floor(m / 60)} Std. ${m % 60} Min.`;
const short = n => n.replace(/\s*\(.*?\)/g, '').replace(/ mit Freewing Morocco| als Wellenspot/, '');
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const I = (p, f) => `<svg viewBox="0 0 24 24" fill="${f || 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  heute: I('<circle cx="12" cy="9" r="4"/><path d="M12 1.5v1.5M4.7 4.2l1 1M19.3 4.2l-1 1M2.5 17c2.4-2 4.7-2 6.3 0s4 2 6.3 0 4-2 6.4 0M2.5 21.5c2.4-2 4.7-2 6.3 0s4 2 6.3 0 4-2 6.4 0"/>'),
  spots: I('<path d="M2 18c4 0 5-3 6.5-7S13 4 16.5 5.5 19 11 15.5 10.5M2 21.5h20M12 18h10"/>'),
  stadt: I('<path d="M3 21.5V10l5-3v14.5M8 21.5h8M16 21.5V3l5 3v15.5M11 11h2M11 15h2M2 21.5h20"/>'),
  karte: I('<path d="m2.5 6 6-3 7 3 6-3v15l-6 3-7-3-6 3ZM8.5 3v15M15.5 6v15"/>'),
  plan: I('<path d="M6 3h12v18.5l-6-4.5-6 4.5Z"/>'),
  heart: I('<path d="M12 20.5S3.5 15.5 3.5 9.3A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.2-8.5 11.2Z"/>'),
  x: I('<path d="m5 5 14 14M19 5 5 19"/>'), find: I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 6 6"/>'),
  sun: I('<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"/>'),
  moon: I('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>'), auto: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor"/>'),
  prev: I('<path d="m14.5 5-7 7 7 7"/>'), next: I('<path d="m9.5 5 7 7-7 7"/>'),
  filter: I('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  reise: I('<path d="M2.5 17V7.500a2 2 0 0 1 2-2H14a3 3 0 0 1 2.600 1.500L19 11l1.500.6a1.600 1.600 0 0 1 1 1.500V17h-2.300M15 17H9M5 17H2.500M6.500 5.500 5.500 3h8"/><circle cx="7" cy="17.500" r="2"/><circle cx="17" cy="17.500" r="2"/><path d="M13 11h6"/>'),
  flug: I('<path d="M2 18.500 8.500 8l4 6 2.500-3.500 7 8Z"/><path d="M12 5.500c2.500-2.700 5-3 8.500-2.500"/><path d="m18.500 1.500 2.500 1.500-1.800 2.300"/>'),
  wahl: I('<rect x="3" y="6" width="11" height="15" rx="2" transform="rotate(-8 8.500 13.500)"/><path d="m11.500 3.200 6.800 1.300a2 2 0 0 1 1.600 2.300l-2 11.400"/><path d="M8.800 16.200s-3-1.700-3.300-4a1.700 1.700 0 0 1 3-1.200 1.700 1.700 0 0 1 3.200.3c.300 2.300-2.900 4.900-2.900 4.900Z"/>'),
  meer: I('<path d="M2 8.500c3-3 5-3 8 0s5 3 8 0c1.500-1.500 2.700-2 4-2M2 14c3-3 5-3 8 0s5 3 8 0c1.500-1.500 2.700-2 4-2M2 19.500c3-3 5-3 8 0s5 3 8 0c1.500-1.500 2.700-2 4-2"/>'),
  pass: I('<rect x="4.500" y="2.500" width="15" height="19" rx="2"/><circle cx="12" cy="10" r="4"/><path d="M8 10h8M12 6c-2 2.500-2 5.500 0 8 2-2.500 2-5.500 0-8M8.500 18h7"/>'),
  bild: I('<rect x="2.500" y="4.500" width="19" height="15" rx="2"/><circle cx="8" cy="9.800" r="1.700"/><path d="m3 17.500 5.500-4.500 3.500 3 4-4.500 5 5"/>'),
  pin: I('<path d="M12 21.500S5 14.800 5 9.500a7 7 0 0 1 14 0c0 5.300-7 12-7 12Z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  ton: I('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500ZM15.500 9a4.500 4.500 0 0 1 0 6M18.300 6.200a8.500 8.500 0 0 1 0 11.600"/>'),
  zelt: I('<path d="M12 4 2.500 20h19ZM12 4l-1.200-2M12 4l1.200-2M12 11.500 8 20h8Z"/>'), buch: I('<path d="M12 6.500C9.500 4.500 6 4 2.500 4.500v14c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2v-14C18 4 14.500 4.500 12 6.500ZM12 6.500v14"/>'), haken: I('<path d="m4.500 12.500 5 5 10-11"/>'),
  play: I('<path d="M7 4.500 19.500 12 7 19.500Z"/>'), pause: I('<path d="M8.500 5v14M15.500 5v14"/>'), wind: I('<path d="M2.500 9H14a3 3 0 1 0-3-3M2.500 13.500H19a3 3 0 1 1-3 3M2.500 18H10"/>'),
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V4M5.5 10 12 3.5l6.5 6.5"/></svg>',
};
/* Symbol in einem Knopf austauschen: altes blendet aus, neues ein (nicht bei reduzierter Bewegung) */
function tausch(b, neu) {
  const alt = $('svg:not(.raus)', b); if (alt && alt.outerHTML.replace(' class="rein"', '') === neu) return;
  if (!alt || matchMedia('(prefers-reduced-motion:reduce)').matches) { b.innerHTML = neu; return; }
  $$('.raus', b).forEach(x => x.remove()); alt.setAttribute('class', 'raus'); b.insertAdjacentHTML('beforeend', neu); b.lastElementChild.setAttribute('class', 'rein'); setTimeout(() => alt.remove(), 200);
}
const arrow = (d, t) => has(d) ? `<span style="display:inline-grid;transform:rotate(${Math.round(d + 180)}deg)" title="${esc(t || '')}">${IC.up}</span>` : '';

/* ================= 2 Zustand ================= */
const SPORT = {
  all: { n: 'Alle Sportarten' }, foil: { n: 'Surf-Foil', i: 'Prone-Foil und Foil Assist' }, wave: { n: 'Wellenreiten' }, wing: { n: 'Wingfoil' }, kite: { n: 'Kitesurfen' },
  learn: { n: 'Einsteiger', i: 'Wing oder Kite lernen' }, pump: { n: 'Pumpfoil', soft: 1 }, snork: { n: 'Schnorcheln', soft: 1 },
};
const KID = ['Eher ohne Kleinkind', 'Mit Kleinkind machbar', 'Gut mit Kleinkind'];
const CATS = { a: 'Aktivitäten', k: 'Mit kleinen Kindern', g: 'Architektur und Verstecktes', n: 'Natur und Wandern', f: 'Essen und Märkte', s: 'Sonnenuntergang', w: 'Viertel und Kultur', r: 'Bei Regen oder Flaute' };
const LVL = { e: 'Einsteiger', m: 'Mittel', x: 'Erfahrene' };
const REG = Object.fromEntries(DB.regions.map(r => [r.id, r])), SPOT = Object.fromEntries(DB.spots.map(s => [s.id, s])), POI = Object.fromEntries(DB.pois.map(p => [p.id, p])),
  ROUTE = Object.fromEntries(DB.routes.map(r => [r.id, r])), STAGE = Object.fromEntries(DB.stages.map(s => [s.n, s]));
const spotsOf = r => DB.spots.filter(s => s.reg === r), poisOf = r => DB.pois.filter(p => p.reg === r);
const country = st => st <= 4 ? 'MA' : st <= 6 ? 'ES' : st <= 11 ? 'PT' : st <= 14 ? 'ES' : st === 15 ? 'FR' : 'ES';
const saved = store.get('fs-app', {});
const S = { tab: 'reise', reg: REG[saved.reg] ? saved.reg : 'ma-s', sport: SPORT[saved.sport] ? saved.sport : 'all', h: 0, days: saved.days || 3, theme: saved.theme || 'auto',
  good: false, lvl: '', rel: '', near: '', km: 50, sort: 'score', me: null, cat: '', hub: '', off: false, ver: false, plan: store.get('fs-plan', []), base: (saved.base ?? store.get('foilmap-gh', {}).base) === 'sat' ? 'sat' : 'osm', mf: 'all', mgood: false, mkid: false, md: 0, lay: { spot: true, act: true, poi: true, mkt: true, stage: true, wind: true, nacht: true, fahr: true, natur: true, schoen: true, ...(saved.lay || {}) } };
const keep = () => store.set('fs-app', { reg: S.reg, sport: S.sport, days: S.days, theme: S.theme, lay: S.layAlt || S.lay, base: S.base });
const say = t => { $('#live').textContent = t; };
let toastT; const toast = t => { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.append(e); say(t); clearTimeout(toastT); toastT = setTimeout(() => e.remove(), 2600); };

/* ================= 3 Datenadapter =================
   Jeder Adapter liefert dasselbe Format: { at, src, off, t:[lokale Stunden], sun:{Tag:[auf,unter]}, p:{ id:{w,g,d,T,c,sh,sp,sd,wh,sst,sl} } }
   Eine andere Quelle anbinden: neuen Adapter mit load(points) schreiben und in ADAPTERS eintragen. */
const FC = 'wind_speed_10m,wind_gusts_10m,wind_direction_10m,temperature_2m,weather_code';
const MA = 'swell_wave_height,swell_wave_period,swell_wave_direction,wave_height,sea_surface_temperature,sea_level_height_msl';
const ADAPTERS = {
  openMeteo: {
    async load(points) {
      const out = { at: Date.now(), src: 'live', off: 0, t: [], sun: {}, p: {} }, CH = 40;
      const list = j => Array.isArray(j) ? j : [j];
      const get = async u => { const c = new AbortController(), k = setTimeout(() => c.abort(), 20000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) { const b = await r.json().catch(() => ({})), e = new Error(b.reason || 'HTTP ' + r.status); e.limit = r.status === 429 || /limit/i.test(b.reason || ''); throw e; } return await r.json(); } finally { clearTimeout(k); } };
      for (let i = 0; i < points.length; i += CH) {
        const P = points.slice(i, i + CH), q = `latitude=${P.map(p => p.la.toFixed(3))}&longitude=${P.map(p => p.lo.toFixed(3))}&timezone=auto&forecast_days=7`, sea = P.some(p => p.sea);
        // Wind und Meer kommen von zwei Schnittstellen. Fällt eine aus, bleibt die andere nutzbar (out.part sagt, was fehlt).
        const [fr, mr] = await Promise.allSettled([get(`https://api.open-meteo.com/v1/forecast?${q}&hourly=${FC}&daily=sunrise,sunset&wind_speed_unit=kn`),
          sea ? get(`https://marine-api.open-meteo.com/v1/marine?${q}&hourly=${MA}&cell_selection=sea`) : null]);
        const fo = fr.status === 'fulfilled', mo = sea && mr.status === 'fulfilled'; if (!fo && !mo) throw fr.reason;
        if (!fo) { out.part = 'wind'; out.limit = !!fr.reason.limit; } else if (sea && !mo) { out.part = out.part || 'sea'; out.limit = !!mr.reason.limit; }
        const fl = fo ? list(fr.value) : [], ml = mo ? list(mr.value) : [], lead = fl[0] || ml[0];
        if (!out.t.length) { out.t = lead.hourly.time; out.off = lead.utc_offset_seconds || 0; }
        if (fl[0] && !Object.keys(out.sun).length) fl[0].daily?.time?.forEach((d, j) => { out.sun[d] = [fl[0].daily.sunrise[j].slice(11, 16), fl[0].daily.sunset[j].slice(11, 16)]; });
        for (let j = 0; j < P.length; j++) {
          if (j % 6 === 5) await pause(); const p = P[j];
          const a = fl[j]?.hourly || {}, b = ml[j]?.hourly || {}, ia = new Map((a.time || []).map((t, k) => [t, k])), ib = new Map((b.time || []).map((t, k) => [t, k]));
          const pick = (o, ix, key, dg) => out.t.map(t => { const v = o[key]?.[ix.get(t)]; return has(v) ? +v.toFixed(dg) : null; });
          out.p[p.id] = { w: pick(a, ia, 'wind_speed_10m', 0), g: pick(a, ia, 'wind_gusts_10m', 0), d: pick(a, ia, 'wind_direction_10m', 0), T: pick(a, ia, 'temperature_2m', 0), c: pick(a, ia, 'weather_code', 0),
            sh: pick(b, ib, 'swell_wave_height', 1), sp: pick(b, ib, 'swell_wave_period', 0), sd: pick(b, ib, 'swell_wave_direction', 0), wh: pick(b, ib, 'wave_height', 1), sst: pick(b, ib, 'sea_surface_temperature', 1), sl: pick(b, ib, 'sea_level_height_msl', 2) };
        }
      }
      return out;
    },
  },
  /* Beispielwerte für den Betrieb ohne Netz. Fest berechnet, keine Vorhersage; die App zeigt dazu immer einen Hinweis. */
  demo: {
    async load(points) {
      const now = new Date(), off = -now.getTimezoneOffset() * 60, base = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())), t = [], sun = {};
      for (let h = 0; h < 168; h++) { const s = new Date(+base + h * 36e5).toISOString(); t.push(s.slice(0, 16)); if (h % 24 === 0) sun[s.slice(0, 10)] = ['07:10', '20:30']; }
      const p = {};
      points.forEach((q, k) => {
        const r = n => { const x = Math.sin(k * 91.7 + n * 47.3) * 1e4; return x - Math.floor(x); }, H = t.map((_, h) => h), day = h => Math.floor(h / 24), hh = h => h % 24;
        const w = H.map(h => 5 + 15 * Math.exp(-(((hh(h) - 15.5) / 4.2) ** 2)) * (.55 + .8 * r(day(h))) + 2 * r(h % 7));
        const o = has(q.or) ? q.or : 300;
        p[q.id] = { w: w.map(Math.round), g: w.map(v => Math.round(v * 1.32)), d: H.map(h => Math.round((o + (hh(h) < 11 ? 150 : 55) + 14 * r(day(h) + 3) + 360) % 360)), T: H.map(h => Math.round(19 + 5 * Math.sin((hh(h) - 9) / 24 * 6.283))), c: H.map(h => r(day(h) + 9) > .8 ? 61 : r(day(h) + 5) > .5 ? 2 : 0),
          sh: H.map(h => q.sea ? +(.7 + .6 * r(1) + .35 * Math.sin(h / 26 + k)).toFixed(1) : null), sp: H.map(h => q.sea ? Math.round(9 + 2 * Math.sin(h / 31 + k)) : null), sd: H.map(() => q.sea ? Math.round((o + 20) % 360) : null),
          wh: H.map((h, i) => q.sea ? +(1 + .4 * Math.sin(h / 26 + k) + w[i] / 60).toFixed(1) : null), sst: H.map(() => q.sea ? +(17 + 2 * r(2)).toFixed(1) : null), sl: H.map(h => q.sea ? +(1.05 * Math.sin((h + k * .06) / 12.42 * 6.283) * (1 + .15 * Math.sin(h / 80))).toFixed(2) : null) };
      });
      return { at: Date.now(), src: 'demo', off, t, sun, p };
    },
  },
};
const WX = {}; // Region -> Daten
const pointsOf = r => REG[r].hubs ? REG[r].hubs.map((h, i) => ({ id: 'h' + i, la: h[1], lo: h[2] })) : spotsOf(r).filter(s => !s.no).map(s => ({ id: s.id, la: s.la, lo: s.lo, or: s.or, sea: true }));
const busy = {};
async function loadRegion(r, force) {
  if (!force && WX[r] && WX[r].src === 'live' && Date.now() - WX[r].at < 36e5) return WX[r];
  if (busy[r]) return busy[r];
  return busy[r] = (async () => { try {
    const key = 'fs-wx-' + r, c = store.get(key, null), today = new Date().toISOString().slice(0, 10), usable = c && c.t?.length && c.t[c.t.length - 1].slice(0, 10) > today;
    try {
      if (!force && c && Date.now() - c.at < 36e5) WX[r] = { ...c, src: 'live' };
      else {
        const n = await ADAPTERS.openMeteo.load(pointsOf(r));
        // Unvollständige Antwort: ein vollständiger Stand von heute ist nützlicher
        if (n.part && usable && !c.part && Date.now() - c.at < 864e5) WX[r] = { ...c, src: 'cache', limit: n.limit, held: 1 };
        else WX[r] = n;
        if (!n.part) { const w = WX[r]; (window.requestIdleCallback || setTimeout)(() => { if (!store.set(key, w)) { DB.regions.forEach(x => { try { localStorage.removeItem('fs-wx-' + x.id); } catch (e) { } }); store.set(key, w); } }); } } // Speichern ist synchron, deshalb erst im Leerlauf
    } catch (e) {
      WX[r] = usable ? { ...c, src: 'cache', limit: e.limit } : { ...(await ADAPTERS.demo.load(pointsOf(r))), err: e.message, limit: e.limit };
    }
    memo.clear(); vorrechnen(r); return trim(WX[r]);
  } finally { delete busy[r]; } })(); // auch nach einem Fehler wieder frei
}
/* Wertungen im Hintergrund vorrechnen, je Spot ein kurzes Stück. Danach liest die Oberfläche nur noch aus dem Speicher */
async function vorrechnen(r) { await pause(); const W = WX[r]; for (const s of spotsOf(r)) for (const x of sportsOf(s)) { await pause(); if (WX[r] !== W) return; for (let i = 0; i < W.t.length; i++) score(W, s, x, i); } }
/* Vergangene Tage abschneiden, damit der erste Tag immer heute ist */
function trim(W) { const k = W.t.indexOf(new Date(Date.now() + W.off * 1000).toISOString().slice(0, 10) + 'T00:00'); if (k > 0) { W.t = W.t.slice(k); Object.values(W.p).forEach(p => Object.keys(p).forEach(q => { p[q] = p[q].slice(k); })); } return W; }
const cur = () => WX[S.reg];
/* Tag -> [erste, letzte Stunde]. Einmal je Datensatz, statt für jeden Spot und Tag alle 168 Stunden zu durchsuchen */
const TAGE = new WeakMap();
const tage = W => { let m = TAGE.get(W.t); if (!m) { m = new Map(); W.t.forEach((t, i) => { const d = t.slice(0, 10), x = m.get(d); x ? x[1] = i : m.set(d, [i, i]); }); TAGE.set(W.t, m); } return m; };
const nowIdx = W => { const s = new Date(Date.now() + W.off * 1000).toISOString().slice(0, 13) + ':00', i = W.t.indexOf(s); return i < 0 ? 0 : i; };
const dayOf = (W, i) => W.t[i].slice(0, 10), daysOf = W => [...tage(W).keys()], hourOf = (W, i) => +W.t[i].slice(11, 13);
const dayName = (W, d) => { const D = daysOf(W), k = D.indexOf(d); return k === 0 ? 'heute' : k === 1 ? 'morgen' : dLong(d); };

/* ================= 4 Go-Score (Modellannahme) ================= */
const trap = (v, a, b, c, d) => !has(v) ? null : v <= a || v >= d ? 0 : v < b ? (v - a) / (b - a) : v > c ? (d - v) / (d - c) : 1;
const angle = (w, o) => !has(w) || !has(o) ? null : Math.abs(((w - o) % 360 + 540) % 360 - 180); // 0 auflandig, 180 ablandig
const relOf = a => a == null ? '' : a >= 120 ? 'ablandig' : a <= 60 ? 'auflandig' : 'seitlich';
const TD = { a: 'alle Tiden', lm: 'Niedrig- bis Mittelwasser', mh: 'Mittel- bis Hochwasser', m: 'Mittelwasser', l: 'Niedrigwasser', h: 'Hochwasser', r: 'auflaufendes Wasser', nh: 'nicht bei Hochwasser' };
function tideAt(W, id, i) {
  const L = W.p[id]?.sl; if (!L || !has(L[i])) return null;
  const a = L.slice(Math.max(0, i - 7), i + 8).filter(has), lo = Math.min(...a), hi = Math.max(...a); if (hi - lo < .25) return { small: true, v: L[i] };
  const n = (L[i] - lo) / (hi - lo), nx = has(L[i + 1]) ? L[i + 1] : L[i], pv = has(L[i - 1]) ? L[i - 1] : L[i];
  const s = L[i] >= nx && L[i] >= pv ? 'Hochwasser' : L[i] <= nx && L[i] <= pv ? 'Niedrigwasser' : nx > L[i] ? 'steigt' : 'fällt';
  return { n, up: nx > L[i], s, v: L[i] };
}
function tideOk(td, T) {
  if (!td || td === 'a' || !T || T.small) return 1;
  const ok = { lm: T.n < .72, mh: T.n > .28, m: T.n > .18 && T.n < .82, l: T.n < .42, h: T.n > .6, r: T.up, nh: T.n < .72 }[td];
  return ok ? 1 : .5;
}
const sportsOf = s => s.no ? [] : s.sp;
const fits = (s, sp) => !s.no && (sp === 'all' ? s.sp.length > 0 : sp === 'pump' ? !!s.flat : sp === 'snork' ? !s.flat : s.sp.includes(sp));
const isDay = (W, i) => { const u = W.sun[dayOf(W, i)] || ['07:00', '20:00'], h = hourOf(W, i); return h >= +u[0].slice(0, 2) && h < +u[1].slice(0, 2) + 1; };
const memo = new Map();
function score(W, s, sp, i) {
  if (!W || !W.p[s.id] || s.no) return null;
  const k = W.at + s.id + sp + i; if (memo.has(k)) return memo.get(k);
  let r = null;
  if (sp === 'all') { for (const x of sportsOf(s)) { const v = score(W, s, x, i); if (v != null && (r == null || v > r)) r = v; } }
  else {
    const p = W.p[s.id], w = p.w[i], g = p.g[i], a = s.flat || s.shel ? null : angle(p.d[i], s.or), sh = p.sh[i], per = p.sp[i], wh = p.wh[i], gust = has(g) && w > 6 ? g / w : 1;
    const td = tideOk(sp === 'foil' && s.du?.td || s.td, tideAt(W, s.id, i));
    if (!has(w)) r = null;
    else if (sp === 'foil' && s.flat) r = trap(w, -1, 0, 9, 17); // eFoil im geschützten Wasser
    else if (sp === 'foil' || sp === 'wave') {
      if (!has(sh)) r = null; else {
        // Untergrenze aus der Quelle; geschützte Buchten ohne Angabe brauchen mindestens 1,5 m (Annahme)
        const F = sp === 'foil', L = s.sw?.[0] ?? (s.shel ? 1.5 : F ? .5 : .8), hi = s.sw?.[1] ?? (s.shel ? 4 : 2.5), H = F && L <= 1.2 ? Math.min(hi, 2.1) : hi;
        const from = s.sdr && has(p.sd[i]) && (p.sd[i] < s.sdr[0] || p.sd[i] > s.sdr[1]) ? .3 : 1;
        const swell = trap(sh, L * .5, L, Math.max(H, L + .3), Math.max(H, L + .3) * 1.45) * trap(has(per) ? per : 7, F ? 4 : 5, F ? 8 : 9, 40, 60);
        const wind = a != null && a >= 110 ? 1 - clamp((w - 15) / 11) : 1 - clamp((w - (a == null ? 10 : 8)) / 9);
        r = swell * wind * td * from;
      }
    }
    else if (sp === 'wing') r = trap(w, 10, 16, 28, 37) * (a == null ? 1 : a >= 150 ? .2 : a >= 130 ? .5 : 1) * (gust > 1.7 ? .65 : gust > 1.5 ? .85 : 1) * (has(wh) && wh > 3 && !s.flat ? .55 : 1);
    else if (sp === 'kite') r = trap(w, 10, 15, 28, 37) * (a == null ? 1 : a >= 120 ? .1 : a < 15 ? .8 : 1) * (gust > 1.7 ? .6 : gust > 1.5 ? .8 : 1);
    else if (sp === 'learn') r = trap(w, 7, 12, 19, 26) * (a == null ? 1 : a >= 110 ? .1 : 1) * (gust > 1.5 ? .6 : 1) * (has(wh) && !s.flat ? 1 - .7 * clamp((wh - .9) / .8) : 1);
    else { if (!s.flat && !has(wh)) r = null; else r = (1 - clamp((w - 7) / 8)) * (s.flat ? 1 : 1 - clamp((wh - .35) / .7)); }
    if (r != null) r = isDay(W, i) ? Math.round(100 * r) : 0;
  }
  memo.set(k, r); return r;
}
const cls = v => v == null ? 'no' : v >= 70 ? 'go' : v >= 45 ? 'ok' : 'no', word = v => v == null ? 'Keine Daten' : v >= 70 ? 'Top' : v >= 45 ? 'Geht' : 'Eher nicht';
const sig = (v, t) => `<span class="sig ${cls(v)}"><i></i>${esc(t || word(v))}</span>`;
const topSport = (W, s, i, sp = S.sport) => sp !== 'all' ? sp : sportsOf(s).map(x => [score(W, s, x, i) ?? -1, x]).sort((a, b) => b[0] - a[0])[0]?.[1];
/* Beste zusammenhängende Stunden eines Tages, mindestens zwei */
function windows(W, s, sp, d) {
  const out = []; let run = null; const push = () => { if (run && run.n >= 2) { run.avg = run.sum / run.n; run.val = run.avg * Math.min(1.15, .82 + run.n * .06); out.push(run); } run = null; };
  const [von, bis] = tage(W).get(d) || [0, -1]; for (let i = von; i <= bis; i++) { const v = score(W, s, sp, i); if (v != null && v >= 45) { run = run || { s, sp, d, a: i, n: 0, sum: 0, pk: -1 }; run.n++; run.b = i; run.sum += v; if (v > run.pk) { run.pk = v; run.pi = i; } } else push(); }
  push(); return out;
}
function best(W, r, sp, d, from = 0) { // Downwind-Strecken nie als Tagestipp: nur für sehr Erfahrene
  const all = []; const list = sp === 'all' ? null : [sp];
  spotsOf(r).filter(s => !s.dw && fits(s, sp)).forEach(s => { let b = null; (list || sportsOf(s)).forEach(x => windows(W, s, x, d).forEach(w => { if (w.b >= from && (!b || w.val > b.val)) b = w; })); if (b) all.push(b); });
  return all.sort((a, b) => b.val - a.val);
}
const span = (W, w) => `${hourOf(W, w.a)} bis ${hourOf(W, w.b) + 1} Uhr`;

/* ================= 5 Grafiken ================= */
const smooth = P => P.map((p, i) => { const f = v => v.toFixed(1); if (!i) return `M${f(p[0])} ${f(p[1])}`; const q = P[i - 1], a = P[i - 2] || q, b = P[i + 1] || p; return `C${f(q[0] + (p[0] - a[0]) / 6)} ${f(q[1] + (p[1] - a[1]) / 6)} ${f(p[0] - (b[0] - q[0]) / 6)} ${f(p[1] - (b[1] - q[1]) / 6)} ${f(p[0])} ${f(p[1])}`; }).join('');
/* Hoch- und Niedrigwasser aus Stundenwerten, Scheitel per Parabel geschätzt */
function extremes(W, id) {
  const L = W.p[id]?.sl || [], out = [];
  for (let i = 1; i < L.length - 1; i++) { const a = L[i - 1], b = L[i], c = L[i + 1]; if (![a, b, c].every(has)) continue; if ((b >= a && b > c) || (b <= a && b < c)) { const q = a - 2 * b + c, x = q ? clamp((a - c) / (2 * q), -.5, .5) : 0; out.push({ x: i + x, v: b - (a - c) * x / 4, hi: b > c }); } }
  return out;
}
const clock = (W, x) => { const m = Math.round((x % 24) * 6) * 10; return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function tideSvg(W, s, sp, d, wd, H, light) {
  const idx = W.t.map((t, i) => [t, i]).filter(([t]) => t.slice(0, 10) === d).map(([, i]) => i), i0 = idx[0], L = W.p[s.id]?.sl || [], X = i => 6 + (i - i0) / 23 * (wd - 12), top = 34, bot = H - 26;
  const v = idx.map(i => L[i]).filter(has), ok = v.length > 12 && Math.max(...v) - Math.min(...v) > .12, lo = ok ? Math.min(...v) : 0, hi = ok ? Math.max(...v) : 1, Y = q => bot - 30 - (q - lo) / (hi - lo) * (bot - 30 - top);
  const P = ok ? idx.filter(i => has(L[i])).map(i => [X(i), Y(L[i])]) : [], win = sp ? windows(W, s, sp, d) : [], u = W.sun[d];
  let g = '';
  if (u) { const a = +u[0].slice(0, 2) + u[0].slice(3) / 60, b = +u[1].slice(0, 2) + u[1].slice(3) / 60; g += `<rect x="0" y="0" width="${X(i0 + a)}" height="${bot}" fill="#000" opacity=".2"/><rect x="${X(i0 + b)}" y="0" width="${Math.max(0, wd - X(i0 + b))}" height="${bot}" fill="#000" opacity=".2"/>`; }
  if (P.length) { const c = smooth(P); g += `<path d="${c}L${P[P.length - 1][0]} ${bot}L${P[0][0]} ${bot}Z" fill="#7CC4E4" opacity=".2"/>`;
    win.forEach((w, k) => { g += `<clipPath id="c${s.id}${d}${k}"><rect x="${X(w.a - .5)}" y="0" width="${X(w.b + .5) - X(w.a - .5)}" height="${H}"/></clipPath><path d="${c}L${P[P.length - 1][0]} ${bot}L${P[0][0]} ${bot}Z" fill="#5BD0A3" opacity=".6" clip-path="url(#c${s.id}${d}${k})"/>`; });
    g += `<path d="${c}" fill="none" stroke="#7CC4E4" stroke-width="2.5" stroke-linecap="round"/>`;
    extremes(W, s.id).filter(e => e.x >= i0 - .2 && e.x <= i0 + 23.3).forEach(e => { const x = X(clamp(e.x, i0, i0 + 23)), y = Y(clamp(e.v, lo, hi)), an = x < 42 ? 'start' : x > wd - 42 ? 'end' : 'middle'; g += `<circle cx="${x}" cy="${y}" r="3.5" fill="#EAF4F8"/><text x="${an === 'start' ? 2 : an === 'end' ? wd - 2 : x}" y="${e.hi ? y - 10 : y + 19}" text-anchor="${an}" font-size="13" fill="#EAF4F8" font-weight="600">${e.hi ? 'Hoch' : 'Niedrig'} ${clock(W, e.x)}</text>`; });
  } else { win.forEach(w => { g += `<rect x="${X(w.a - .5)}" y="${bot - 34}" width="${X(w.b + .5) - X(w.a - .5)}" height="34" fill="#5BD0A3" opacity=".6"/>`; }); g += `<text x="6" y="22" font-size="13.5" fill="#A9C6D4">${v.length > 12 ? 'Hier gibt es kaum Gezeiten.' : 'Für diesen Spot liegt keine Tidenkurve vor.'}</text>`; }
  g += `<path d="M0 ${bot}H${wd}" stroke="#A9C6D4" opacity=".5"/>`;
  [0, 6, 12, 18, 23].forEach(h => { g += `<text x="${X(i0 + h)}" y="${H - 7}" font-size="13" fill="#A9C6D4" text-anchor="${h === 0 ? 'start' : h === 23 ? 'end' : 'middle'}">${h === 23 ? '23' : h} Uhr</text>`; });
  g += `<g class="curg"><path class="cur" d="M0 6V${bot}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="6" r="5" fill="#fff"/></g>`;
  return { svg: `<svg viewBox="0 0 ${wd} ${H}" height="${H}" role="img" aria-label="Tidenkurve ${esc(s.n)}, ${esc(dNum(d))}">${g}</svg>`, X, i0 };
}
/* Tidenkurve mit unsichtbarem Schieber: funktioniert mit Finger, Maus und Tastatur */
function mountTide(el, s, sp, d, start, onRead) {
  const W = cur(); if (!W || !el) return; const wd = Math.max(300, Math.round(el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2)), H = matchMedia('(min-width:860px)').matches && el.dataset.big ? 270 : 196, r = tideSvg(W, s, sp, d, wd, H);
  el.innerHTML = `<input type="range" min="0" max="23" step="1" value="${start}" aria-label="Uhrzeit am ${esc(dNum(d))} wählen">` + r.svg;
  const inp = $('input', el), g = $('.curg', el), put = h => { g.setAttribute('transform', `translate(${r.X(r.i0 + h)} 0)`); inp.setAttribute('aria-valuetext', `${h} Uhr`); onRead(r.i0 + h); };
  const zieh = jeBild(() => el.isConnected && put(+inp.value)); inp.addEventListener('input', zieh); $('svg', el).style.pointerEvents = 'none';
  inp.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = inp.getBoundingClientRect(), h = Math.round(clamp((e.clientX - b.left - 6) / (b.width - 12)) * 23); if (h !== +inp.value) { inp.value = h; zieh(); } });
  put(start);
}
function condText(W, s, i) {
  const p = W.p[s.id], a = s.flat || s.shel ? null : angle(p.d[i], s.or), T = tideAt(W, s.id, i), x = topSport(W, s, i), v = score(W, s, x, i);
  return `<b>${hourOf(W, i)} Uhr${SPORT[x] ? `, ${SPORT[x].n}: ${word(v)}` : ''}.</b> ${has(p.w[i]) ? `Wind ${n0(p.w[i])} kn (Böen ${n0(p.g[i])}) aus ${dir(p.d[i])}${a != null ? ', ' + relOf(a) : ''}.` : 'Windwerte fehlen.'}${has(p.sh[i]) && !s.flat ? ` Dünung ${n1(p.sh[i])} m, ${n0(p.sp[i])} s.` : ''}${T && !T.small && !s.flat ? ` Tide: ${T.s}.` : ''}`;
}
/* Kompass: blaue Hälfte = offenes Wasser vor dem Spot, sandfarben = Land */
function rose(s, w, wd, sd) {
  const o = s.or, arc = has(o) && !s.flat && !s.shel ? (() => { const a = (o - 90 - 90) * Math.PI / 180, b = (o + 90 - 90) * Math.PI / 180, c = r => [74 + 52 * Math.cos(r), 74 + 52 * Math.sin(r)], [x1, y1] = c(a), [x2, y2] = c(b); return `<circle cx="74" cy="74" r="52" fill="var(--sand)"/><path d="M${x1} ${y1}A52 52 0 0 1 ${x2} ${y2}Z" fill="color-mix(in srgb,var(--sea) 34%,var(--panel))"/>`; })() : '<circle cx="74" cy="74" r="52" fill="color-mix(in srgb,var(--sea) 34%,var(--panel))"/>';
  const lab = [['N', 74, 15], ['O', 138, 79], ['S', 74, 143], ['W', 10, 79]].map(([t, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--mute)">${t}</text>`).join('');
  const ar = has(wd) ? `<g transform="rotate(${wd + 180} 74 74)"><path d="M74 118V40" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="m60 52 14-20 14 20Z" fill="var(--ink)"/></g>` : '';
  const sw = has(sd) ? `<g transform="rotate(${sd + 180} 74 74)" fill="none" stroke="var(--sea-ink)" stroke-width="3" stroke-linecap="round"><path d="M62 126q6-7 12 0t12 0M62 135q6-7 12 0t12 0"/></g>` : '';
  return `<svg class="rose" viewBox="0 0 148 148" role="img" aria-label="Wind aus ${dir(wd)} mit ${n0(w)} Knoten${has(o) && !s.flat && !s.shel ? `, Spot blickt nach ${dir(o)}` : ''}${has(sd) ? `, Dünung aus ${dir(sd)}` : ''}">${arc}${sw}${ar}<circle cx="74" cy="74" r="19" fill="var(--panel)" stroke="var(--line)"/><text x="74" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink)">${n0(w)}</text>${lab}</svg>`;
}
const wmo = c => !has(c) ? '' : c === 0 ? 'Klar' : c <= 2 ? 'Heiter' : c === 3 ? 'Bedeckt' : c <= 48 ? 'Nebel' : c <= 57 ? 'Nieselregen' : c <= 67 ? 'Regen' : c <= 77 ? 'Schnee' : c <= 82 ? 'Schauer' : c <= 86 ? 'Schneeschauer' : 'Gewitter';
const wet = c => has(c) && c >= 51;

/* ================= 6 Ansichten ================= */
const M = $('#main');
const inPlan = (k, id) => S.plan.some(x => x.k === k && x.id === id);
const heart = (k, id, n) => `<button class="heart" data-heart="${k}|${esc(id)}" aria-pressed="${inPlan(k, id)}" aria-label="${esc(n)} merken">${IC.heart}</button>`;
function togglePlan(k, id, x) {
  const had = inPlan(k, id); S.plan = had ? S.plan.filter(p => !(p.k === k && p.id === id)) : [...S.plan, { k, id, ...x }]; const ok = store.set('fs-plan', S.plan);
  toast(had ? 'Aus dem Plan entfernt' : ok ? 'In „Mein Plan“ gemerkt' : 'Gemerkt, aber dieser Browser speichert nichts dauerhaft'); $$(`[data-heart="${CSS.escape(k + '|' + id)}"]`).forEach(b => b.setAttribute('aria-pressed', String(!had)));
  if (S.tab === 'plan') render();
}
const LIMIT = 'Open-Meteo hat das Tageslimit für euren Internetanschluss erreicht. Mit einer anderen Verbindung oder morgen geht es wieder.';
/* Fehlen für die gewählte Sportart Messreihen, gibt es keine Wertung statt eines falschen „Eher nicht“ */
const blind = W => W.part === 'wind' || (W.part === 'sea' && ['foil', 'wave', 'snork'].includes(S.sport));
function stateNote() {
  const W = cur(), rn = REG[S.reg].note ? `<div class="note stop state"><span>${esc(REG[S.reg].note)}</span></div>` : ''; if (!W) return rn; const at = new Date(W.at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (W.src === 'demo') return `<div class="note stop state" role="status"><div><b>Demo-Daten, keine Vorhersage.</b> ${W.limit ? LIMIT : 'Open-Meteo ist gerade nicht erreichbar.'} Die Werte sind Beispiele und nicht für Entscheidungen auf dem Wasser geeignet.<br><button class="btn" data-act="reload" style="margin-top:8px">Erneut laden</button></div></div>` + rn;
  if (W.src === 'cache') return `<div class="note state" role="status"><div><b>Gespeicherter Stand von ${dNum(new Date(W.at).toISOString().slice(0, 10))}, ${at} Uhr.</b> ${W.limit ? LIMIT : W.held ? 'Die neue Vorhersage ist unvollständig.' : 'Gerade gibt es keine Verbindung.'}</div></div>` + rn;
  if (W.part) return `<div class="note state" role="status"><div><b>${W.part === 'wind' ? 'Der Wind fehlt.' : 'Wellen und Gezeiten fehlen.'}</b> ${W.limit ? LIMIT : 'Open-Meteo liefert gerade nur einen Teil der Werte.'} ${W.part === 'wind' ? 'Dünung, Tide und Wassertemperatur sind live, eine Wertung gibt es ohne Wind nicht.' : 'Wind und Wetter sind live. Surf-Foil und Wellenreiten bekommen deshalb keine Wertung.'}<br><button class="btn" data-act="reload" style="margin-top:8px">Erneut laden</button></div></div>` + rn;
  return rn;
}
const sportChips = (soft = true) => `<div class="chips" role="group" aria-label="Sportart">${Object.entries(SPORT).filter(([k, v]) => k === 'all' || spotsOf(S.reg).some(s => fits(s, k))).filter(([, v]) => soft || !v.soft).map(([k, v]) => `<button class="chip" data-sport="${k}" aria-pressed="${S.sport === k}">${esc(v.n)}</button>`).join('')}</div>`;
const softNote = () => SPORT[S.sport].soft ? `<p class="note">${S.sport === 'snork' ? 'Nur ein Bedingungs-Check: Die App prüft, ob das Wasser ruhig ist. Geprüfte Schnorchelspots und Lizenzregeln für die Unterwasserjagd liegen nicht vor.' : 'Nur ein Bedingungs-Check für geschütztes Wasser. Ob es einen Steg für den Start gibt, ist nicht geprüft.'}</p>` : '';

function pickTip(W, d, win, skip) {
  const L = poisOf(S.reg); if (!L.length) return null; const D = daysOf(W), k = D.indexOf(d), id = win ? win.s.id : Object.keys(W.p)[0], p = W.p[id], idx = W.t.map((t, i) => i).filter(i => dayOf(W, i) === d && isDay(W, i));
  const rain = idx.filter(i => wet(p?.c[i])).length > idx.length * .35, storm = !win, wdNo = (dt(d).getDay() + 6) % 7 + 1, seed = Math.floor(+dt(d) / 864e5);
  const closed = q => { const n = dLong(d), h = q.h || ''; return new RegExp(`${n} zu|${n}s? zu`, 'i').test(h) || (q.d && !q.d.includes(wdNo)); };
  const pool = L.filter(q => !closed(q)).map(q => { const near = win ? dist(win.s.la, win.s.lo, q.la, q.lo) : 0; return { q, near, v: (rain || storm ? (q.c.includes('r') ? 60 : 0) : (win && hourOf(W, win.b) < 15 ? (q.best === 'nachmittags' || q.best === 'abends' ? 30 : 0) : (q.best === 'vormittags' || q.best === 'früh' ? 24 : q.c.includes('s') ? 16 : 0))) + (q.off ? 14 : 0) + (q.ver ? 8 : 0) - Math.min(70, near * .9) + ((seed * 7 + q.id.charCodeAt(1) * 13 + q.n.length * 5) % 17) }; }).sort((a, b) => b.v - a.v);
  const pickd = skip ? pool.find(x => x.q.hub !== skip) || pool[1] : pool[0]; if (!pickd) return null; const { q, near } = pickd;
  const why = rain ? 'Es soll regnen, und hier seid ihr im Trockenen.' : !win ? (REG[S.reg].st.length && !blind(W) ? 'Auf dem Wasser läuft wenig, also ist Zeit für die Stadt.' : '') : near <= 40 ? `${kmT(near)} Luftlinie von ${win.s.n}: ${hourOf(W, win.b) < 15 ? `erst aufs Wasser, ab ${hourOf(W, win.b) + 1} Uhr hierher.` : `vormittags hierher, ab ${hourOf(W, win.a)} Uhr aufs Wasser.`}` : '';
  return { q, why };
}
function vHeute() {
  const W = cur(), R = REG[S.reg]; if (!W) return M.innerHTML = `<div class="pg"><p class="mute" role="status">Vorhersage für ${esc(R.n)} lädt …</p></div>`;
  const D = daysOf(W), d = D[0], ni = nowIdx(W), sea = R.st.length > 0, all = sea ? best(W, S.reg, S.sport, d, ni) : [], w = all[0], p = W.p[w ? w.s.id : Object.keys(W.p)[0]], idx = W.t.map((t, i) => i).filter(i => dayOf(W, i) === d), T = idx.map(i => p.T[i]).filter(has), u = W.sun[d] || [];
  let next = null; if (sea && !w) for (const x of D.slice(1)) { const b = best(W, S.reg, S.sport, x)[0]; if (b && b.pk >= 60) { next = b; break; } }
  const tip = pickTip(W, d, w), sst = has(p.sst?.[ni]) ? p.sst[ni] : null;
  let hero;
  if (w) { const s = w.s, q = W.p[s.id], i = w.pi; hero = `<div><h1>${W.src === 'demo' ? 'Beispiel: ' : ''}${esc(SPORT[w.sp].n)} in <span class="wn">${esc(short(s.n))}</span>, heute ${span(W, w)}</h1><p class="lead">${sig(w.pk)} <span>bei ${n0(q.w[i])} kn aus ${dir(q.d[i])}${has(q.sh[i]) && !s.flat ? ` und ${n1(q.sh[i])} m Dünung` : ''}.${s.warn ? ' ' + esc(s.warn) : ''}</span></p>
    <div class="acts"><a class="btn main" href="#spot/${s.id}">Spot ansehen</a><button class="btn ${inPlan('win', winId(w)) ? 'on' : ''}" data-win="${winId(w)}">${IC.heart}Zeitfenster merken</button><a class="btn" href="#meer/${s.id}">${IC.meer}Meer ansehen</a></div></div>
    <div><div class="tide" data-big="1" id="ht"></div><p class="read" id="hr"></p></div>`; }
  else if (sea && blind(W)) { const s0 = spotsOf(S.reg).find(s => !s.dw && !s.flat && fits(s, S.sport)); hero = `<div><h1>${W.part === 'wind' ? 'Heute ohne Windvorhersage' : 'Heute ohne Wellenvorhersage'}</h1><p class="lead">${W.part === 'wind' ? 'Dünung und Tide seht ihr hier trotzdem. Schaut für den Wind vor Ort aufs Wasser.' : 'Wind und Wetter seht ihr hier trotzdem. Schaut für die Wellen vor Ort aufs Wasser.'}</p><div class="acts"><a class="btn main" href="#spots">Spots ansehen</a></div></div>${s0 ? '<div><div class="tide" data-big="1" id="ht"></div><p class="read" id="hr"></p></div>' : ''}`; }
  else if (sea) { const s0 = next ? next.s : spotsOf(S.reg).find(s => fits(s, S.sport)); hero = `<div><h1>${S.sport === 'all' ? '' : esc(SPORT[S.sport].n) + ': '}Heute kein gutes Fenster mehr</h1><p class="lead">${next ? `Besser wird es ${dayName(W, next.d)}: ${esc(SPORT[next.sp].n)} in <span class="wn">${esc(next.s.n)}</span>, ${span(W, next)}.` : 'Auch in den nächsten Tagen passt nach dem Modell wenig zusammen. Versucht eine andere Sportart oder Region.'}</p>${next ? `<div class="acts"><a class="btn main" href="#spot/${next.s.id}">Spot ansehen</a></div>` : ''}</div>${s0 ? '<div><div class="tide" data-big="1" id="ht"></div><p class="read" id="hr"></p></div>' : ''}`; }
  else hero = `<div><h1>Heute Landtag: ${esc(tip ? tip.q.n : R.n)}</h1><p class="lead">Im Landesinneren gibt es keine Spots. Dafür Lehmburgen, Märkte und Werkstätten zwischen Fès und Tafraoute.</p><div class="acts">${tip ? `<a class="btn main" href="#ort/${tip.q.id}">Ort ansehen</a>` : ''}<a class="btn" href="#inland">${IC.buch}Strecke, Geschichten, Schlafplätze</a></div></div>`;
  const pk = w && FO.spot[w.s.id] || (w && FO.st[w.s.st]) || (!sea && tip && fPoi(tip.q)) || FO.reg[S.reg];
  const tip2 = sea || !tip ? tip : pickTip(W, d, w, tip.q.hub);
  const weather = R.hubs ? R.hubs.map((h, k) => { const q = W.p['h' + k], t = idx.map(i => q.T[i]).filter(has); return `<div><b>${n0(Math.min(...t))} bis ${n0(Math.max(...t))} °C</b><span>${esc(h[0])}, ${wmo(q.c[Math.min(ni + 1, 167)])}</span></div>`; }).join('')
    : `<div><b>${T.length ? `${n0(Math.min(...T))} bis ${n0(Math.max(...T))} °C` : '–'}</b><span>${wmo(p.c[ni]) || 'Luft'}${w ? ' in ' + esc(w.s.n) : ''}</span></div><div><b>${sst != null ? n1(sst) + ' °C' : '–'}</b><span>Wasser, Modellwert</span></div>`;
  M.innerHTML = `${stateNote()}${sea ? sportChips() + softNote() : '<div style="height:14px"></div>'}<div class="hero${pk ? ' mitf' : ''}">${pk ? foto(pk, 'bg', '100vw', 2, true) : ''}${hero}</div>
  <div class="today"><div class="wline">${weather}<div><b>${u[0] ? `${u[0]} und ${u[1]}` : '–'}</b><span>Sonnenaufgang und Sonnenuntergang</span></div></div>
  ${tip2 ? `<section class="tip">${foto(fPoi(tip2.q), 'band', '(min-width:860px) 460px, 100vw', 1)}<a class="big" href="#ort/${tip2.q.id}"><h2 class="ln">${esc(tip2.q.n)}</h2></a><p class="mute">Stadttipp für heute in ${esc(tip2.q.hub)}</p><p class="why">${esc(tip2.q.why)}</p>${tip2.why ? `<p class="why"><b>${esc(tip2.why)}</b></p>` : ''}<p class="sm mute">Am besten ${esc(tip2.q.best)}, etwa ${durT(tip2.q.dur)}.${tip2.q.h ? ` Offen: ${esc(tip2.q.h)}.` : ''}</p></section>` : ''}
  ${sea ? `<section><h2>Die nächsten Tage</h2><ul class="week">${D.map(x => { const b = best(W, S.reg, S.sport, x, x === d ? ni : 0)[0]; return `<li><button data-day="${x}"><span class="d"><b>${x === d ? 'Heute' : dShort(x)}</b><small>${dNum(x)}</small></span><span class="s">${b ? `<span class="wn">${esc(b.s.n)}</span><small>${esc(SPORT[b.sp].n)}, ${span(W, b)}</small>` : `<span class="mute">${blind(W) ? 'Werte fehlen' : 'Kein gutes Fenster'}</span>`}</span>${sig(b ? b.pk : blind(W) ? null : 0)}</button></li>`; }).join('')}</ul></section>` : `<section><h2>Mikro-Route</h2><div class="routes">${DB.routes.filter(r => r.reg === S.reg).map(routeCard).join('')}</div></section>`}</div>
  ${foot()}`;
  const s0 = w ? w.s : next ? next.s : sea ? spotsOf(S.reg).find(s => blind(W) ? !s.dw && !s.flat && fits(s, S.sport) : fits(s, S.sport)) : null, dd = w ? d : next ? next.d : d;
  if (s0) pause().then(() => $('#ht') && cur() === W && mountTide($('#ht'), s0, w ? w.sp : next ? next.sp : topSport(W, s0, ni), dd, hourOf(W, w ? Math.max(w.a, Math.min(w.pi, w.b)) : next ? next.pi : ni), i => { $('#hr').innerHTML = `${w ? '' : `<span class="wn">${esc(s0.n)}</span>, ${dayName(W, dd)}. `}${condText(W, s0, i)}`; }));
}
const foot = () => `<p class="sm mute" style="padding:14px 0 30px;border-top:1px solid var(--line)">Der Go-Score ist ein Rechenmodell und ersetzt keine Einschätzung vor Ort. Wetter und Meer: ${ext('https://open-meteo.com/', 'Open-Meteo.com')} (CC BY 4.0), mit Daten von Météo-France, Copernicus, ECMWF, DWD und NOAA${cur()?.src === 'live' ? `, Stand ${new Date(cur().at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr` : ''}. <a href="#methode">Quellen und Methode</a></p>`;
const winId = w => [w.s.id, w.sp, w.d, w.a % 24, w.b % 24, w.pk].join('_');

/* ---- Spots ---- */
function strip(W) {
  const N = S.days * 24, wd = Math.max(300, $('.strip').clientWidth), L = spotsOf(S.reg).filter(s => fits(s, S.sport)), bw = wd / N; let g = '';
  for (let i = 0; i < N; i++) { let v = 0; L.forEach(s => { const x = score(W, s, S.sport, i); if (x > v) v = x; }); const h = 3 + v / 100 * 29; g += `<rect x="${(i * bw + .4).toFixed(2)}" y="${(34 - h).toFixed(1)}" width="${Math.max(1, bw - .8).toFixed(2)}" height="${h.toFixed(1)}" fill="${v >= 70 ? 'var(--go)' : v >= 45 ? 'var(--ok)' : 'var(--line)'}"/>`; }
  for (let d = 0; d < S.days; d++) g += `${d ? `<path d="M${d * 24 * bw} 0V50" stroke="var(--mute)" opacity=".45"/>` : ''}<text x="${d * 24 * bw + 5}" y="49" font-size="13" fill="var(--mute)">${d === 0 ? 'Heute' : dShort(daysOf(W)[d])}</text>`;
  $('.strip').innerHTML = `<input type="range" min="0" max="${N - 1}" value="${S.h}" aria-label="Stunde wählen"><svg viewBox="0 0 ${wd} 52" aria-hidden="true">${g}<g class="curg"><path class="cur" d="M0 -2V36" stroke="var(--ink)" stroke-width="2.5"/><circle cy="-2" r="5" fill="var(--ink)"/></g></svg>`;
  const inp = $('.strip input'); $('.strip svg').style.pointerEvents = 'none'; inp.addEventListener('input', jeBild(() => inp.isConnected && setH(+inp.value)));
}
function setH(h) {
  const W = cur(); if (!W) return; S.h = clamp(h, 0, S.days * 24 - 1); const inp = $('.strip input'); if (!inp) return; inp.value = S.h; const wd = $('.strip svg').viewBox.baseVal.width, x = (S.h + .5) * wd / (S.days * 24);
  $('.strip .curg').setAttribute('transform', `translate(${x} 0)`); const t = `${dayName(W, dayOf(W, S.h))}, ${hourOf(W, S.h)} Uhr`; $('#tl').textContent = t[0].toUpperCase() + t.slice(1); inp.setAttribute('aria-valuetext', t); spotList();
}
function spotList() {
  const W = cur(), i = S.h, el = $('#sl'); if (!el) return;
  let L = spotsOf(S.reg).filter(s => S.sport === 'all' ? s.sp.length || s.no : fits(s, S.sport)).map(s => ({ s, v: score(W, s, S.sport, i), a: s.flat || s.shel || !W.p[s.id] ? null : angle(W.p[s.id].d[i], s.or) }));
  const N = L.length; if (S.good) L = L.filter(x => x.v >= 45); if (S.lvl) L = L.filter(x => x.s.lvl === S.lvl && !x.s.no); if (S.rel) L = L.filter(x => x.a != null && relOf(x.a) === S.rel);
  const c = S.near === 'me' ? S.me : S.near ? (h => h && [h.la, h.lo])(poisOf(S.reg).find(p => p.hub === S.near)) : null; if (c) { L.forEach(x => x.k = dist(c[0], c[1], x.s.la, x.s.lo)); L = L.filter(x => x.k <= S.km); }
  L.sort((a, b) => (a.s.no ? 1 : 0) - (b.s.no ? 1 : 0) || (S.sort === 'near' && c ? a.k - b.k : S.sort === 'geo' ? b.s.la - a.s.la : (b.v ?? -1) - (a.v ?? -1)));
  el.innerHTML = L.length ? L.map(({ s, v, k }) => { const p = W.p[s.id]; if (s.no) return `<li class="sp"><div class="hd"><a class="nm wn" href="#spot/${s.id}">${esc(s.n)}</a><span class="sig stop"><i></i>${/gesperrt|verboten/i.test(s.warn + s.txt) ? 'Gesperrt' : 'Warnung'}</span></div><div class="vals" style="display:block"><span>${esc(s.warn || s.txt)}</span></div></li>`;
    const x = topSport(W, s, i), T = tideAt(W, s.id, i), a = s.flat || s.shel ? null : angle(p.d[i], s.or);
    return `<li class="sp"><div class="hd"><a class="nm wn" href="#spot/${s.id}">${esc(s.n)}</a>${sig(v, v != null && v >= 45 && S.sport === 'all' ? `${word(v)} für ${SPORT[x].n}` : word(v))}${has(k) ? `<span class="sm mute">${kmT(k)} entfernt</span>` : ''}</div>${heart('spot', s.id, s.n)}
    <div class="vals"><div>${has(p.w[i]) ? `<b>${n0(p.w[i])} kn ${arrow(p.d[i], 'Wind aus ' + dir(p.d[i]))}</b><span>${a != null ? relOf(a) : 'aus ' + dir(p.d[i])}, Böen ${n0(p.g[i])}</span>` : '<b>–</b><span>Wind fehlt</span>'}</div><div><b>${s.flat ? 'Flach' : has(p.sh[i]) ? n1(p.sh[i]) + ' m' : '–'}</b><span>${s.flat ? 'geschützt' : `Dünung, ${n0(p.sp[i])} s`}</span></div><div><b>${s.flat || !T || T.small ? (has(p.sst[i]) ? n1(p.sst[i]) + ' °C' : '–') : T.s[0].toUpperCase() + T.s.slice(1)}</b><span>${s.flat || !T || T.small ? 'Wasser' : 'Tide'}</span></div></div></li>`; }).join('')
    : `<li class="empty"><h3>Nichts gefunden</h3><p class="mute">Zu dieser Stunde passt kein Spot zu euren Filtern. Verschiebt den Zeitregler oder nehmt einen Filter heraus.</p></li>`;
  $('#cnt').textContent = `${L.length} von ${N} Spots`;
}
function vSpots() {
  const W = cur(), R = REG[S.reg]; if (!W) return M.innerHTML = '<div class="pg"><p class="mute" role="status">Vorhersage lädt …</p></div>';
  if (!R.st.length) return M.innerHTML = `<div class="pg"><h1>Kein Wasser weit und breit</h1><p class="sub">Im Landesinneren gibt es keine Spots. Wählt oben eine Küstenregion oder schaut euch die Orte an.</p><div class="acts" style="margin-top:18px"><button class="btn" data-goreg="ma-s">Zur marokkanischen Südküste</button><a class="btn" href="#stadt">Orte im Landesinneren</a></div></div>`;
  const hubs = [...new Set(poisOf(S.reg).map(p => p.hub))], hc = (k, v, t) => `<button class="chip" data-f="${k}" data-v="${v}" aria-pressed="${S[k] === v}">${t}</button>`;
  M.innerHTML = `${stateNote()}<h1 class="vh">Spots und Forecast</h1>${sportChips()}${softNote()}<p style="margin:10px 0 0"><a class="btn" href="#duenung">Lange Dünung für Foil Assist</a></p>
  <div class="time"><div class="row"><span class="lab" id="tl"></span><button class="ic" data-step="-1" aria-label="Eine Stunde zurück">${IC.prev}</button><button class="ic" data-step="1" aria-label="Eine Stunde weiter">${IC.next}</button><button class="span" data-act="span" aria-label="Zeitraum umschalten">${S.days === 3 ? '3 Tage' : '7 Tage'}</button></div><div class="strip"></div></div>
  <details class="more" ${S.good || S.lvl || S.rel || S.near ? 'open' : ''}><summary>Filter und Sortierung</summary>
   <div class="fg"><span>Bedingungen</span><div class="chips wrapc"><button class="chip" data-tog="good" aria-pressed="${S.good}">Nur „Geht“ und „Top“</button></div></div>
   <div class="fg"><span>Wind zur gewählten Stunde</span><div class="chips wrapc">${hc('rel', '', 'Egal')}${hc('rel', 'ablandig', 'Ablandig')}${hc('rel', 'seitlich', 'Seitlich')}${hc('rel', 'auflandig', 'Auflandig')}</div></div>
   <div class="fg"><span>Können <span class="mute" style="font-weight:400">(aus der Beschreibung abgeleitet)</span></span><div class="chips wrapc">${hc('lvl', '', 'Alle')}${Object.entries(LVL).map(([k, v]) => hc('lvl', k, v)).join('')}</div></div>
   <div class="fg"><span>Entfernung</span><div class="acts" style="margin-top:6px"><select class="sel" id="fn" aria-label="Entfernung von"><option value="">Überall</option><option value="me" ${S.near === 'me' ? 'selected' : ''}>Mein Standort</option>${hubs.map(h => `<option ${S.near === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select><select class="sel" id="fk" aria-label="Umkreis">${[15, 30, 50, 100].map(k => `<option value="${k}" ${S.km === k ? 'selected' : ''}>bis ${k} km</option>`).join('')}</select><select class="sel" id="fs" aria-label="Sortieren"><option value="score">Beste zuerst</option><option value="geo" ${S.sort === 'geo' ? 'selected' : ''}>Nord nach Süd</option><option value="near" ${S.sort === 'near' ? 'selected' : ''}>Nächste zuerst</option></select></div></div>
  </details><p class="sm mute" id="cnt" style="padding:12px 0 0" aria-live="polite"></p><ul class="list" id="sl"></ul>${foot()}`;
  if (S.h >= S.days * 24) S.h = 0; strip(W); setH(S.h);
  $('#fn').onchange = e => { S.near = e.target.value; if (S.near === 'me') { if (!navigator.geolocation) return toast('Dieser Browser kennt euren Standort nicht'); navigator.geolocation.getCurrentPosition(p => { S.me = [p.coords.latitude, p.coords.longitude]; spotList(); }, () => { S.near = ''; $('#fn').value = ''; toast('Standort nicht freigegeben. Wählt stattdessen eine Stadt.'); }); } else spotList(); };
  $('#fk').onchange = e => { S.km = +e.target.value; spotList(); }; $('#fs').onchange = e => { S.sort = e.target.value; spotList(); };
}

/* ---- Stadt ---- */
const routeLen = r => { let k = 0; for (let i = 1; i < r.pts.length; i++) { const a = POI[r.pts[i - 1]], b = POI[r.pts[i]]; k += dist(a.la, a.lo, b.la, b.lo); } return k * 1.3; };
const routeCard = r => `<a class="route" href="#route/${r.id}">${thumb(r.id === 'r0' ? 'bouj' : r.id === 'r6' ? 'galerias' : r.id === 'r2' ? 'skala' : fHub(r.hub), 'kopf')}<h3 class="ln">${esc(r.n)}</h3><p class="sm mute">${esc(r.intro)}</p><p class="sm"><b>${durT(r.min)}</b>, rund ${kmT(routeLen(r))} zu Fuß, ${r.pts.length} Stationen</p></a>`;
const mday = d => d && (d.length === 7 ? 'Markt täglich' : 'Markt ' + d.map(x => ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][x - 1]).join(', '));
const poiRow = p => `<li class="poi${p.act ? ' act' : ''}${fPoi(p) ? ' mitb' : ''}"><div>${thumb(fPoi(p))}<a class="nm ln" href="#ort/${p.id}">${esc(p.n)}</a><p>${esc(p.why)}</p><div class="m">${p.weg ? `<span>${esc(p.weg)}</span>` : ''}${p.ab ? `<span>Abstecher, ${p.ab} km Luftlinie</span>` : ''}<span>${p.dq ? '' : 'etwa '}${durT(p.dur)}</span>${p.act && p.pr && p.pr.length < 34 && !/erfragen/.test(p.pr) ? `<span>${esc(p.pr)}</span>` : ''}<span>am besten ${esc(p.best)}</span>${p.d ? `<span>${mday(p.d)}</span>` : ''}${p.kid && p.kid[0] === 2 ? `<span class="kd">${KID[2]}</span>` : ''}${p.off ? '<span style="color:var(--city-ink)">Abseits der Touristenströme</span>' : ''}</div></div>${heart('poi', p.id, p.n)}</li>`;
const num = (n, one, many) => n === 1 ? one : `${n} ${many}`;
const cityN = l => { const a = l.filter(p => p.act).length, o = l.length - a; return [a && num(a, 'eine Aktivität', 'Aktivitäten'), o && num(o, 'ein Ort', 'Orte')].filter(Boolean).join(', '); };
/* Kopf einer Stadt: Eindruck, Wissenswertes, Feste, Parken und Guides */
function cityHead(h, all) {
  const C = DB.cities[h] || {}, l = all.filter(p => p.hub === h), pk = DB.parking.map((x, i) => [x, 'k' + i]).filter(([x]) => x.hub === h), gd = DB.guides.map((x, i) => [x, 'g' + i]).filter(([x]) => x.hub === h);
  return `<section class="cityh">${foto(fHub(h), 'kopf', '(min-width:860px) 1056px, 100vw', 1)}<h2 class="ln">${esc(h)}</h2>${C.t ? `<p class="lead">${esc(C.t)}</p>` : ''}
  ${C.f ? C.f.map(x => `<div class="fest"><b>${esc(x[0])}</b><span>${esc(x[1])}</span><p>${esc(x[2])} ${ext(x[3], 'Quelle')}</p></div>`).join('') : ''}
  ${C.i ? `<ul class="hint">${C.i.map(x => `<li>${esc(x[0])}${x[1] ? ' ' + ext(x[1], 'Quelle') : ''}</li>`).join('')}</ul>` : ''}
  ${l.some(p => p.pk) ? `<p class="lnk"><b>Mit dem Camper:</b> <a href="#parken/${encodeURIComponent(h)}">Sichere Tagesparkplätze zu jedem Ort</a></p>` : ''}
  ${pk.length ? `<p class="lnk"><b>Parken:</b> ${pk.filter(([x]) => x.s !== 'D').map(([x, i]) => `<a href="#park/${i}">${esc(x.n)}</a> (${esc(DB.stufen[x.s][0].toLowerCase())})`).join(', ')}</p>` : ''}${gd.length ? `<p class="lnk"><b>Lokale Guides:</b> ${gd.map(([x, i]) => `<a href="#karte/${i}">${esc(x.n)}</a>`).join(', ')}</p>` : ''}
  <div class="acts" style="margin-top:14px"><a class="btn" href="#karte/h-${encodeURIComponent(h)}">${esc(h)} auf der Karte</a></div></section>`;
}
function vStadt() {
  const all = poisOf(S.reg), acts = all.filter(p => p.act).length, RT = DB.routes.filter(r => r.reg === S.reg);
  const of = h => all.filter(p => p.hub === h), rank = h => of(h).filter(p => p.act).length * 10 + of(h).length + (DB.cities[h] ? 3 : 0), hubs = [...new Set(all.map(p => p.hub))].sort((a, b) => rank(b) - rank(a) || a.localeCompare(b, 'de'));
  if (S.hub && !hubs.includes(S.hub)) S.hub = '';
  const L = all.filter(p => (!S.cat || p.c.includes(S.cat)) && (!S.hub || p.hub === S.hub) && (!S.off || p.off) && (!S.ver || p.ver)), by = hubs.map(h => [h, L.filter(p => p.hub === h)]).filter(x => x[1].length), big = hubs.filter(h => DB.cities[h]);
  const group = (h, l) => { const A = l.filter(p => p.act), O = l.filter(p => !p.act), two = A.length && O.length; return `${S.hub ? '' : `<div class="hubh"><h2 class="ln">${esc(h)}</h2><span class="mute">${cityN(l)}</span>${DB.cities[h] ? `<button class="more" data-f="hub" data-v="${esc(h)}">Mehr zur Stadt</button>` : ''}</div>`}${two || (S.hub && A.length) ? '<h3 class="grp">Unternehmen</h3>' : ''}<ul class="list">${A.map(poiRow).join('')}</ul>${two || (S.hub && O.length) ? '<h3 class="grp">Ansehen</h3>' : ''}<ul class="list">${O.map(poiRow).join('')}</ul>`; };
  M.innerHTML = `<div class="pg city"><h1>${S.reg === 'ma-i' ? 'Städte im Landesinneren' : 'Städte: ' + esc(REG[S.reg].n)}</h1><p class="sub">${all.length ? `${acts} Aktivitäten zum Mitmachen und ${all.length - acts} Orte zum Ansehen.` : ''}</p>${all.length ? `<div class="acts" style="margin-top:14px"><a class="btn" href="#wahl">${IC.wahl}Zu zweit auswählen</a>${S.reg === 'ma-i' ? `<a class="btn" href="#inland">${IC.buch}Strecke und Geschichten</a>` : ''}${S.reg === 'med' ? `<a class="btn" href="#mittelmeer">${IC.buch}Reiseführer Mittelmeer</a>` : ''}<a class="btn" href="#kinder/${S.reg}">${IC.kind}Für kleine Entdecker</a></div>` : ''}
  ${!all.length ? `<div class="empty"><h3>Hier fehlen noch Stadttipps</h3><p class="mute">Für diese Gegend sind bisher nur Spots recherchiert. Wählt oben eine andere Region.</p></div>` : `
  <div class="cities" role="group" aria-label="Stadt wählen"><button data-f="hub" data-v="" aria-pressed="${!S.hub}"><b>Alle</b><span>${num(hubs.length, 'ein Ort', 'Städte und Dörfer')}</span></button>${big.map(h => `<button data-f="hub" data-v="${esc(h)}" aria-pressed="${S.hub === h}" class="mitb">${thumb(fHub(h), 'bg')}<b class="ln">${esc(h)}</b><span>${cityN(of(h))}</span></button>`).join('')}</div>
  ${S.hub ? cityHead(S.hub, all) : ''}
  <div class="two"><aside><div class="chips" role="group" aria-label="Kategorie" style="margin-top:4px"><button class="chip" data-f="cat" data-v="" aria-pressed="${!S.cat}">Alles</button>${Object.entries(CATS).filter(([k]) => all.some(p => p.c.includes(k))).map(([k, v]) => `<button class="chip" data-f="cat" data-v="${k}" aria-pressed="${S.cat === k}">${v}</button>`).join('')}</div>
  <div class="acts" style="align-items:center"><select class="sel" id="fh" aria-label="Stadt oder Dorf"><option value="">Alle Städte und Dörfer</option>${[...hubs].sort((a, b) => a.localeCompare(b, 'de')).map(h => `<option ${S.hub === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select><button class="chip" data-tog="off" aria-pressed="${S.off}">Nur Abseitiges</button><button class="chip" data-tog="ver" aria-pressed="${S.ver}">Nur doppelt belegt</button></div></aside>
  <div>${by.length ? by.map(([h, l]) => group(h, l)).join('') : '<div class="empty"><h3>Nichts gefunden</h3><p class="mute">Nehmt einen Filter heraus, dann erscheinen wieder Orte.</p></div>'}
  ${(S.hub ? RT.filter(r => r.hub === S.hub).length : RT.length || S.reg === 'ma-i') ? `<h2 style="margin-top:34px;font-size:24px">Fertige Spaziergänge</h2><div class="routes">${RT.filter(r => !S.hub || r.hub === S.hub).map(routeCard).join('')}${S.reg === 'ma-i' && !S.hub ? `<a class="route" href="#tour">${thumb('aitben', 'kopf')}<h3 class="ln">Rundreise Fès bis Agadir</h3><p class="sm mute">17 Stationen über Atlas, Wüste und Oasen mit allen Markttagen.</p><p class="sm"><b>Rund 1.700 km</b> mit Abstechern, geschätzt</p></a>` : ''}</div>` : ''}</div></div>`}
  <p class="sm mute" style="padding:24px 0">Öffnungszeiten aus Google Maps und Preise aus den genannten Quellen, Stand 25.12.2026. Rund um Feiertage und in der Nebensaison gelten oft andere Zeiten: vorher nachsehen. <a href="#methode">Quellen und Methode</a></p></div>`;
  const on = $('.cities [aria-pressed=true]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 18;
  if ($('#fh')) $('#fh').onchange = e => { S.hub = e.target.value; render(); };
}

/* ---- Mein Plan ---- */
function vPlan() {
  const G = [['win', 'Zeitfenster'], ['spot', 'Spots'], ['poi', 'Orte'], ['route', 'Spaziergänge']], today = new Date().toISOString().slice(0, 10);
  const row = x => { if (x.k === 'win') { const [id, sp, d, a, b, pk] = x.id.split('_'), s = SPOT[id]; if (!s) return ''; const old = d < today; return `<li class="poi"><div><a class="nm wn" href="#spot/${id}">${esc(s.n)}</a><p>${esc(SPORT[sp]?.n)}, ${dLong(d)} ${dNum(d)}, ${a} bis ${+b + 1} Uhr</p><div class="m">${old ? '<span class="mute">Schon vorbei</span>' : sig(+pk) + '<span class="mute">Vorhersage beim Merken, kann sich ändern</span>'}</div></div>${heart('win', x.id, s.n)}</li>`; }
    if (x.k === 'spot') { const s = SPOT[x.id]; return s ? `<li class="poi"><div><a class="nm wn" href="#spot/${s.id}">${esc(s.n)}</a><p>${esc(REG[s.reg].n)}, ${s.sp.map(k => SPORT[k].n).join(', ')}</p></div>${heart('spot', s.id, s.n)}</li>` : ''; }
    if (x.k === 'poi') { const p = POI[x.id]; return p ? `<li class="poi${fPoi(p) ? ' mitb' : ''}"><div>${thumb(fPoi(p))}<a class="nm ln" href="#ort/${p.id}">${esc(p.n)}</a><p>${esc(p.hub)}${p.h ? ', ' + esc(p.h) : ''}</p></div>${heart('poi', p.id, p.n)}</li>` : ''; }
    const r = ROUTE[x.id]; return r ? `<li class="poi"><div><a class="nm ln" href="#route/${r.id}">${esc(r.n)}</a><p>${durT(r.min)}, ${esc(r.hub)}</p></div>${heart('route', r.id, r.n)}</li>` : ''; };
  M.innerHTML = `<div class="pg"><h1>Mein Plan</h1><p class="sub">Alles, was ihr mit dem Herz gemerkt habt. Es bleibt nur in diesem Browser gespeichert.</p>${S.plan.length ? G.map(([k, t]) => { const l = S.plan.filter(x => x.k === k); if (k === 'win') l.sort((a, b) => a.id.split('_')[2].localeCompare(b.id.split('_')[2])); return l.length ? `<div class="hubh"><h2>${t}</h2></div><ul class="list">${l.map(row).join('')}</ul>` : ''; }).join('') + '<div class="acts" style="margin:26px 0"><button class="btn" data-act="copy">Plan als Text kopieren</button><button class="btn" data-act="clear">Plan leeren</button></div>'
    : `<div class="empty"><h3>Noch nichts gemerkt</h3><p class="mute">Tippt bei einem Spot, Ort oder Zeitfenster auf das Herz, dann steht es hier.</p><div class="acts" style="margin-top:16px"><a class="btn" href="#spots">Spots ansehen</a><a class="btn" href="#stadt">Orte ansehen</a><a class="btn" href="#wahl">${IC.wahl}Zu zweit auswählen</a></div></div>`}${passHtml()}
  <section class="pass"><h2 style="font-size:24px">Für Funklöcher</h2><p class="sub mute">Alle Fotos vorab sichern, am besten im WLAN (rund 15 MB). Text, Orte und Plan sind ohnehin offline dabei, Kartenbilder nicht.</p><div class="acts" style="margin-top:12px"><button class="btn" data-act="fotos">${IC.pin.replace(/<path[\s\S]*<\/svg>/, '<path d="M12 3v12M7 10.500l5 5 5-5M4 20.500h16"/></svg>')}<span>Fotos sichern</span></button></div></section></div>`;
}
const planText = () => S.plan.map(x => { if (x.k === 'win') { const [id, sp, d, a, b] = x.id.split('_'); return `${dNum(d)} ${a}–${+b + 1} Uhr: ${SPORT[sp]?.n}, ${SPOT[id]?.n}\n${SPOT[id]?.g}`; } const o = { spot: SPOT, poi: POI, route: ROUTE }[x.k][x.id]; return o ? `${o.n}${o.hub ? ', ' + o.hub : ''}${o.g ? '\n' + o.g : ''}` : ''; }).filter(Boolean).join('\n\n');

/* ================= 7 Blätter ================= */
let lastFocus = null;
function sheet(title, sub, body, cl = 'ln', act = '') {
  if (!$('.sheet')) lastFocus = document.activeElement; aufraeumen();
  $('#over').innerHTML = `<div class="veil" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sht"><header><div><h2 id="sht" class="${cl}" tabindex="-1">${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><div style="display:flex">${act}<button class="ic" data-close aria-label="Schließen">${IC.x}</button></div></header>${body}</div>`;
  $('#sht').focus({ preventScroll: true }); // Scrollsperre: style.css, body:has(.sheet)
}
/* Ton, Zeichenschleife und 3D-Karte beenden. Ein Fehler dabei darf das Schließen nie verhindern */
function aufraeumen() { const f = offFull; offFull = null; if (f) sicher(f); }
function closeSheet(nav = true) { if (!$('.sheet')) return; try { aufraeumen(); } finally { $('#over').innerHTML = ''; } if (nav) history.replaceState(null, '', '#' + S.tab); lastFocus?.isConnected && lastFocus.focus({ preventScroll: true }); }
/* Lange Dünung: Motor nur zum Reinfahren, danach frei gleiten. Inhalte: duenung.py */
const DUB = { A: 'Foiler oder Foil-Medien nennen den Spot', B: 'Kein Foiler-Bericht gefunden' };
const duTxt = d => `<p><b>${DUB[d.b]}.</b> ${esc(d.wer.replace(/^Kein Foiler-Bericht gefunden\. ?/, ''))}</p><dl class="kv" style="margin-top:10px"><dt>Länge</dt><dd>${esc(d.len)}</dd><dt>So läuft sie</dt><dd>${esc(d.wie)}</dd><dt>Achtung</dt><dd>${esc(d.acht)}</dd></dl>`;
const duBlock = s => s.du ? `<section><h3>Lange Dünung für Foil Assist</h3>${duTxt(s.du)}<p style="margin-top:10px"><a href="#duenung">Alle Spots im Vergleich</a></p></section>` : '';
function shDuen() {
  const L = DB.spots.filter(s => s.du).sort((a, b) => a.du.r - b.du.r), teil = (h, p, l) => `<section><h3>${h}</h3><p class="mute">${p}</p>${l.map(s => `<div style="margin-top:20px"><h4 style="margin:0 0 6px"><a class="nm wn" href="#spot/${s.id}">${esc(s.n)}</a></h4>${duTxt(s.du)}</div>`).join('')}</section>`;
  sheet('Lange Dünung für Foil Assist', 'Mit Motor in die Welle, danach nur noch gleiten', `<section style="border:0"><p>Gesucht: Wellen, die früh und weich anheben und lange laufen. Verleih und Schulen spielen hier keine Rolle.</p><p style="margin-top:8px">Für keinen Spot haben wir einen öffentlichen Fahrbericht mit Foil Assist gefunden. Die Berichte stammen von Prone- und Surf-Foilern. Die Reihenfolge ist unsere Einschätzung.</p><p class="note" style="margin-top:10px">Foil Drive rät, die Welle schräg anzufahren, Weißwasser weit zu umfahren und viel Abstand zu anderen zu halten.</p></section>${teil('Von Foilern genannt', 'Fahrberichte, Foren und Foil-Medien.', L.filter(s => s.du.b === 'A' && !s.du.nie))}${teil('Lange Welle, Foilen nicht belegt', 'Vor Ort erst ansehen, dann reinfahren.', L.filter(s => s.du.b === 'B' && !s.du.nie))}${teil('Sehr lang, aber falsche Jahreszeit', 'Laufen im Winter, nicht auf unserer Reise.', L.filter(s => s.du.nie))}<section class="acts"><a class="btn main" href="#karte/du">Auf der Karte zeigen</a></section>`, 'wn');
}
const srcBlock = o => `<section><h3>Quellen</h3><p><span class="badge ${o.ver ? 'v' : 'q'}">${o.ver ? 'Mehrfach belegt' : o.src.length ? 'Nur eine Quelle' : 'Ohne Quelle'}</span> <span class="sm mute">Geprüft am ${dt(o.chk).toLocaleDateString('de-DE')}</span></p>${o.conflict ? `<p class="note" style="margin-top:10px"><span><b>Quellen widersprechen sich.</b> ${esc(o.conflict)}</span></p>` : ''}<ul class="srcs">${o.src.map(s => `<li>${s.u ? ext(s.u, s.t) : esc(s.t) + ' <span class="mute sm">(ohne Direktlink)</span>'}</li>`).join('')}</ul></section>`;
const combo = (s, k) => s.sp.some(x => x === 'wing' || x === 'kite' || x === 'learn') && !s.sp.includes('wave') ? `Vormittags hierher, nachmittags mit dem Wind nach` : `Erst morgens aufs Wasser, danach hierher:`;
function shSpot(id) {
  const s = SPOT[id]; if (!s) return closeSheet(); if (s.reg !== S.reg) { S.reg = s.reg; keep(); regUi(s.reg); render(); }
  const W = cur(), st = STAGE[s.st], R = DB.rules[country(s.st)], mon = new Date().getMonth();
  const head = `<button class="ic heart" data-heart="spot|${id}" aria-pressed="${inPlan('spot', id)}" aria-label="${esc(s.n)} merken">${IC.heart}</button>`;
  const ml = 'JFMAMJJASOND'.split(''), mrow = (t, a) => a ? `<span class="r">${t}</span>${a.map((v, i) => `<i class="c${v} ${i === mon ? 'nowm' : ''}" title="${v} von 3">${v}</i>`).join('')}` : '';
  const tm = DB.temps[st.tref], rate = s.rate, facts = `<section><h3>Der Spot</h3><p>${esc(s.txt)}</p>${s.warn && !s.no ? `<p class="note" style="margin:12px 0">${esc(s.warn)}</p>` : ''}<dl class="kv" style="margin-top:12px">
   ${s.wave ? `<dt>Länge</dt><dd>${esc(s.wave.len)}</dd><dt>Charakter</dt><dd>${esc(s.wave.char)}</dd><dt>Läuft bei</dt><dd>${esc(s.wave.runs)}</dd><dt>Andrang</dt><dd>${esc(s.wave.crowd)}</dd>` : ''}
   <dt>Untergrund</dt><dd>${s.ground ? esc(s.ground.join(', ')) + ' <span class="mute sm">(aus Beschreibung)</span>' : 'nicht belegt'}</dd><dt>Passende Tide</dt><dd>${s.td ? TD[s.td] : 'nicht belegt'}</dd>
   <dt>Blickrichtung</dt><dd>${has(s.or) ? `${dir(s.or)} (${s.or}°)${s.oru ? ', unsicher' : ''}` : 'nicht bestimmt'}</dd>${rate ? `<dt>Eignung</dt><dd>Prone ${rate[0]}, Foil Assist ${rate[1]} <span class="mute sm">(Einschätzung)</span></dd>` : ''}
   <dt>Koordinaten</dt><dd>${s.la.toFixed(4)}, ${s.lo.toFixed(4)}${s.ex ? '' : ' <span class="mute sm">(aus dem Ortsnamen geschätzt, 1–2 km)</span>'}</dd></dl>
   <div class="acts" style="margin-top:14px"><a class="btn" href="${esc(s.g)}" target="_blank" rel="noopener">In Google Maps öffnen</a><a class="btn" href="#karte/${id}">Auf der Karte zeigen</a><a class="btn" href="https://www.windy.com/${s.la.toFixed(3)}/${s.lo.toFixed(3)}?${s.la.toFixed(3)},${s.lo.toFixed(3)},11" target="_blank" rel="noopener">Windy</a></div>${s.more ? `<p class="sm" style="margin-top:10px">Weitere Stellen: ${s.more.map(m => ext(m.g, m.lab)).join(', ')}</p>` : ''}</section>`;
  const season = `<section><h3>Saison und Wassertemperatur</h3>${st.sw || st.sv ? `<div class="mat" role="img" aria-label="Saison-Score je Monat">${`<span class="r"></span>${ml.map(m => `<span>${m}</span>`).join('')}`}${mrow('Wellen', st.sw)}${mrow('Wind', st.sv)}</div><p class="sm mute" style="margin-top:8px">3 beste Zeit, 2 Übergang, 1 außerhalb. Modell nach der Saisonangabe: ${esc(st.best)}.</p>` : '<p class="mute">Keine Saisonangabe.</p>'}
   <p style="margin-top:12px">${W?.p[id] && has(W.p[id].sst[S.h]) ? `Aktuell rund <b>${n1(W.p[id].sst[nowIdx(W)])} °C</b>${W.src === 'demo' ? ' (Demo)' : ' laut Modell'}. ` : ''}${tm ? `Üblich in diesem Monat: <b>${n1(tm.t[mon])} °C</b> in ${esc(tm.n)}, dem nächsten Referenzort (${ext(tm.u, tm.b)}). Übers Jahr ${n1(Math.min(...tm.t))} bis ${n1(Math.max(...tm.t))} °C.` : 'Einen geprüften Monatswert gibt es für diese Gegend nicht.'}</p></section>`;
  const near = (s.near || []).map(([p, k]) => [POI[p], k]), city = near.length ? `<section class="city"><h3>Danach in die Stadt</h3><ul class="list">${near.slice(0, 3).map(([p, k]) => `<li class="poi"><div><a class="nm ln" href="#ort/${p.id}">${esc(p.n)}</a><p>${esc(p.hub)}, ${kmT(k)} Luftlinie. Am besten ${esc(p.best)}, etwa ${durT(p.dur)}.</p></div>${heart('poi', p.id, p.n)}</li>`).join('')}</ul></section>` : '';
  const rules = `<section><h3>Regeln in ${esc(R.n)}</h3>${s.rule ? `<p class="note" style="margin-bottom:10px">${esc(s.rule)}</p>` : ''}<ul style="margin:0;padding-left:20px">${R.p.filter(t => (!/^Tarifa/.test(t) || s.st === 5) && (!/^A Coruña/.test(t) || s.st === 14) && (!/^Bouznika/.test(t) || s.st === 4) && (!/^Dakhla/.test(t) || s.st === 1)).map(t => `<li style="margin:5px 0">${esc(t)}</li>`).join('')}</ul><p class="sm mute" style="margin-top:6px">Quelle: ${esc(R.q)}. ${R.ok ? '' : 'Nur teilweise belegt. '}Vor Ort gelten Schilder und Behörden.</p></section>`;
  if (s.no || !W || !W.p[id]) { sheet(esc(s.n), esc(st.t), `${s.no ? `<section><p class="note stop"><span><b>${/gesperrt|verboten/i.test(s.warn + s.txt) ? 'Gesperrt.' : 'Als Warnung eingetragen.'}</b> ${esc(s.warn)}</span></p></section>` : '<section><p class="mute">Vorhersage lädt …</p></section>'}${duBlock(s)}${facts}${s.no ? '' : season}${city}${rules}${srcBlock(s)}`, 'wn', s.no ? '' : head); if (!s.no) loadRegion(s.reg).then(() => location.hash === '#spot/' + id && shSpot(id)); return; }
  const D = daysOf(W); let d = dayOf(W, S.h), sp = S.sport !== 'all' && fits(s, S.sport) ? S.sport : null;
  const spl = [...s.sp, ...(s.flat ? ['pump'] : ['snork'])];
  sheet(esc(s.n), esc(st.t), `${foto(fSpot(s), 'kopf', '520px', 1)}<section style="border:0;padding-top:4px"><div class="chips" style="padding-top:0" role="group" aria-label="Sportart">${spl.map(k => `<button class="chip" data-ssp="${k}">${esc(SPORT[k].n)}</button>`).join('')}</div>${W.src === 'demo' ? '<p class="note stop" style="margin-bottom:12px"><b>Demo-Daten, keine Vorhersage.</b></p>' : ''}<div class="days" role="group" aria-label="Tag">${D.map(x => `<button data-sd="${x}">${x === D[0] ? 'Heute' : dShort(x)}<small></small></button>`).join('')}</div><div id="sum" style="margin:6px 0 12px"></div><div class="cond" id="cond"></div><div class="tide lt" id="st"></div><p class="sm mute" id="tn" style="padding-top:8px"></p></section>
   <section><h3>Stunde für Stunde</h3><div class="tbl" id="tb"></div></section>${duBlock(s)}${facts}${season}${city}${rules}${srcBlock(s)}`, 'wn', head);
  const draw = h => {
    const x = sp || (best1 => best1 ? best1.sp : topSport(W, s, S.h, 'all'))(s.sp.flatMap(k => windows(W, s, k, d)).sort((a, b) => b.val - a.val)[0]); $$('[data-ssp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ssp === x)));
    $$('[data-sd]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.sd === d)); const m = Math.max(0, ...W.t.map((t, i) => t.slice(0, 10) === b.dataset.sd ? score(W, s, x, i) ?? 0 : 0)); $('small', b).textContent = word(blind(W) ? null : m); });
    const ws = windows(W, s, x, d), w = ws.slice().sort((a, b) => b.val - a.val)[0], i0 = W.t.findIndex(t => t.slice(0, 10) === d), start = h ?? (w ? hourOf(W, w.pi) : d === D[0] ? hourOf(W, nowIdx(W)) : 13);
    $('#sum').innerHTML = w ? `<p style="font-size:18px">${sig(w.pk)} <b>für ${esc(SPORT[x].n)} ${dayName(W, d)} ${ws.map(q => span(W, q)).join(' und ')}</b></p><button class="btn ${inPlan('win', winId(w)) ? 'on' : ''}" data-win="${winId(w)}" style="margin-top:10px">${IC.heart}Zeitfenster merken</button>` : `<p style="font-size:18px">${sig(blind(W) ? null : 0)} <b>${esc(SPORT[x].n)} ${dayName(W, d)}</b></p>`;
    mountTide($('#st'), s, x, d, start, i => { const p = W.p[id], a = s.flat || s.shel ? null : angle(p.d[i], s.or), T = tideAt(W, id, i), v = score(W, s, x, i); $('#cond').innerHTML = `${rose(s, p.w[i], p.d[i], s.flat ? null : p.sd[i])}<dl class="kv"><dt>${hourOf(W, i)} Uhr</dt><dd>${sig(v)} <span class="mute sm">${v ?? '–'} von 100</span></dd><dt>Wind</dt><dd>${n0(p.w[i])} kn aus ${dir(p.d[i])}${a != null ? ', ' + relOf(a) : ''}</dd><dt>Böen</dt><dd>${n0(p.g[i])} kn</dd>${s.flat ? '' : `<dt>Dünung</dt><dd>${n1(p.sh[i])} m, ${n0(p.sp[i])} s aus ${dir(p.sd[i])}</dd><dt>Wellen</dt><dd>${n1(p.wh[i])} m</dd><dt>Tide</dt><dd>${T ? T.small ? 'kaum Gezeiten' : T.s + (s.td && s.td !== 'a' ? tideOk(s.td, T) === 1 ? ', passt' : ', passt nicht' : '') : '–'}</dd>`}</dl>`; });
    $('#tn').textContent = (s.flat || s.shel ? 'Geschütztes Wasser: Die Kurve gilt für die offene Küste davor, in der Lagune kommt die Tide später. ' : '') + 'Grün: gutes Fenster. Dunkel: Nacht. Gezeiten sind Modellwerte im 8-km-Raster und nicht zur Navigation geeignet.';
    $('#tb').innerHTML = `<table><thead><tr><th>Uhr</th><th>Score</th><th>Wind, Böen</th><th>Dünung</th><th>Tide</th><th>Luft</th></tr></thead><tbody>${W.t.map((t, i) => i).filter(i => i >= i0 && i < i0 + 24 && isDay(W, i)).map(i => { const p = W.p[id], T = tideAt(W, id, i), v = score(W, s, x, i); return `<tr><td>${hourOf(W, i)}</td><td>${sig(v, v == null ? '–' : String(v))}</td><td>${n0(p.w[i])}, ${n0(p.g[i])} kn ${dir(p.d[i])}</td><td>${has(p.sh[i]) ? `${n1(p.sh[i])} m, ${n0(p.sp[i])} s` : '–'}</td><td>${T && !T.small ? T.s : '–'}</td><td>${n0(p.T[i])} °C ${wmo(p.c[i])}</td></tr>`; }).join('')}</tbody></table>`;
  };
  draw(dayOf(W, S.h) === D[0] && S.h <= nowIdx(W) ? undefined : hourOf(W, S.h));
  $('.sheet').addEventListener('click', e => { const a = e.target.closest('[data-ssp]'), b = e.target.closest('[data-sd]'); if (a) { sp = a.dataset.ssp; draw(+$('#st input').value); } if (b) { d = b.dataset.sd; draw(); } });
}
function shPoi(id) {
  const p = POI[id]; if (!p) return closeSheet(); const nb = (p.near || []).map(([s, k]) => [SPOT[s], k]), rt = DB.routes.filter(r => r.pts.includes(id));
  sheet(esc(p.n), esc(p.hub), `${foto(fPoi(p), 'kopf', '520px', 1)}<section style="border:0;padding-top:4px" class="city"><p style="font-size:18px">${esc(p.why)}</p>${!fPoi(p) || p.kt ? `<p class="fm">${fLink(p, !fPoi(p))}</p>` : ''}${p.how ? `<h3 style="margin-top:18px">So läuft es ab</h3><p>${esc(p.how)}</p>` : ''}${p.kid ? `<p class="kidb k${p.kid[0]}"><b>${KID[p.kid[0]]}.</b> ${esc(p.kid[1])}</p>` : ''}${poiHg(p)}${p.tip ? `<p class="note" style="margin-top:14px"><span><b>Tipp vor Ort:</b> ${esc(p.tip)}</span></p>` : ''}
   <dl class="kv" style="margin-top:16px"><dt>Beste Zeit</dt><dd>${esc(p.best)} <span class="mute sm">(Einschätzung)</span></dd><dt>Dauer</dt><dd>${p.dq ? durT(p.dur) : `etwa ${durT(p.dur)} <span class="mute sm">(geschätzt)</span>`}</dd>${p.d ? `<dt>Markttag</dt><dd>${mday(p.d).replace('Markt ', '')}</dd>` : ''}${p.weg ? `<dt>Weg</dt><dd>${esc(p.weg)}</dd>` : ''}${p.et ? `<dt>Liegt an</dt><dd>${p.et.map(etIx).map(n => `<a href="#etappe/${n + 1}">Etappe ${n + 1}, ${esc(DB.strecke.et[n].von)} – ${esc(DB.strecke.et[n].nach)}</a>`).join('<br>')}${p.ab ? `<br>Abstecher: ${p.ab} km neben der Route (Luftlinie)` : ''}</dd>` : ''}${p.nat && !p.h ? '' : `<dt>Offen</dt><dd>${esc(p.h || 'keine Angabe')}</dd>`}${p.pr ? `<dt>${p.act ? 'Preis' : 'Eintritt'}</dt><dd>${esc(p.pr)}</dd>` : ''}${p.ap ? `<dt>Lage</dt><dd>ungefähr, ${p.mm || p.nat ? 'in Google Maps nach dem Namen suchen' : 'Treffpunkt beim Anbieter erfragen'}</dd>` : ''}${p.buy ? `<dt>Buchen</dt><dd>${esc(p.buy)}</dd>` : ''}${p.x ? `<dt>Sonst</dt><dd>${esc(p.x)}</dd>` : ''}${p.tel ? `<dt>Telefon</dt><dd><a href="tel:${p.tel.replace(/ /g, '')}">${esc(p.tel)}</a></dd>` : ''}${[...p.c].some(c => c !== 'a') ? `<dt>Gut für</dt><dd>${[...p.c].filter(c => c !== 'a').map(c => CATS[c]).join(', ')}</dd>` : ''}</dl>
   <div class="acts" style="margin-top:16px"><a class="btn" href="${esc(p.g)}" target="_blank" rel="noopener">In Google Maps öffnen</a><a class="btn" href="#karte/${id}">Auf der Karte zeigen</a></div>${p.ap ? '<p class="sm mute" style="margin-top:8px">Die Kartenposition ist ungefähr.</p>' : ''}</section>
   ${pkBlock(p)}
   ${nb.length ? `<section><h3>Mit einer Session verbinden</h3><ul class="list">${nb.map(([s, k]) => `<li class="poi"><div><a class="nm wn" href="#spot/${s.id}">${esc(s.n)}</a><p>${combo(s, k)} ${/nach$/.test(combo(s, k)) ? esc(s.n) + '. ' : ''}${kmT(k)} Luftlinie.${s.td && s.td !== 'a' ? ` Der Spot läuft am besten: ${TD[s.td]}.` : ''}</p></div>${heart('spot', s.id, s.n)}</li>`).join('')}</ul></section>` : ''}
   ${poiMehr(p)}
   ${rt.length ? `<section><h3>Teil eines Spaziergangs</h3>${rt.map(r => `<p><a href="#route/${r.id}">${esc(r.n)}</a></p>`).join('')}</section>` : ''}${srcBlock(p)}`, 'ln', `<button class="ic heart" data-heart="poi|${id}" aria-pressed="${inPlan('poi', id)}" aria-label="${esc(p.n)} merken">${IC.heart}</button>`);
}
function shRoute(id) {
  const r = ROUTE[id]; if (!r) return closeSheet(); const P = r.pts.map(x => POI[x]), gm = `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${P[0].la},${P[0].lo}&destination=${P[P.length - 1].la},${P[P.length - 1].lo}&waypoints=${P.slice(1, -1).map(p => p.la + ',' + p.lo).join('%7C')}`;
  sheet(esc(r.n), `${durT(r.min)}, rund ${kmT(routeLen(r))} zu Fuß`, `${foto(r.id === 'r0' ? 'bouj' : fHub(r.hub), 'kopf', '520px', 1)}<section style="border:0;padding-top:4px" class="city"><p style="font-size:18px">${esc(r.intro)}</p><ol class="stns" style="margin-top:14px">${P.map((p, i) => `<li><div><a href="#ort/${p.id}">${esc(p.n)}</a><small>${p.h ? esc(p.h) + '. ' : ''}${i < P.length - 1 ? `Danach ${kmT(dist(p.la, p.lo, P[i + 1].la, P[i + 1].lo) * 1.3)} zu Fuß.` : ''}</small></div></li>`).join('')}</ol><div class="acts" style="margin-top:14px"><a class="btn" href="${gm}" target="_blank" rel="noopener">Fußweg in Google Maps</a><a class="btn" href="#karte/${id}">Auf der Karte zeigen</a></div><p class="sm mute" style="margin-top:12px">Dauer und Entfernung sind geschätzt (Luftlinie mal 1,3). Prüft die Öffnungszeiten, bevor ihr losgeht.</p></section>`, 'ln', `<button class="ic heart" data-heart="route|${id}" aria-pressed="${inPlan('route', id)}" aria-label="${esc(r.n)} merken">${IC.heart}</button>`);
}
function shTour() {
  const T = DB.tour; sheet('Rundreise Fès bis Agadir', 'Rund 1.700 km mit Abstechern, geschätzt', `${foto('aitben', 'kopf', '520px', 1)}<section style="border:0;padding-top:4px" class="city"><p>17 Stationen durch Atlas, Wüste und Anti-Atlas. Antippen zeigt die Gegend auf der Karte.</p><div class="acts" style="margin-top:14px"><a class="btn" href="#inland">${IC.buch}Stopps, Geschichten und Schlafplätze</a></div><ol class="stns" style="margin-top:14px">${T.stops.map((x, i) => `<li><div><a href="#karte/t${i}">${esc(x[0])}</a><small>${esc(x[1])}</small></div></li>`).join('')}</ol></section>`);
}
function shMethode() {
  const v = DB.spots.filter(s => s.ver).length, q = DB.pois.filter(p => p.ver).length;
  sheet('Quellen und Methode', 'Stand 27.12.2026', `<section style="border:0;padding-top:4px"><h3>Was ist geprüft, was gerechnet?</h3><p>Mehrfach belegt sind ${v} von ${DB.spots.length} Spots und ${q} von ${DB.pois.length} Orten und Aktivitäten, also durch mindestens zwei unabhängige Quellen. Alle anderen stützen sich auf eine Quelle und sind so gekennzeichnet. Dauer, beste Tageszeit und Können sind Einschätzungen.</p><p style="margin-top:10px">Aktivitäten: Niemand hat sie vor Ort getestet. Preise und Abläufe stammen aus Anbieterseiten, Buchungsportalen, Zeitungen und Google-Rezensionen („laut Besuchern“). Der Hinweis für Kleinkinder ist eine Einschätzung.</p></section>
  <section><h3>Go-Score</h3><p>Ein Rechenmodell von 0 bis 100: ab 70 „Top“, ab 45 „Geht“. Nachtstunden zählen nicht.</p><ul style="padding-left:20px;margin:10px 0 0"><li>Surf-Foil: Dünung 0,5 bis 2 m ab 8 s, wenig oder ablandiger Wind</li><li>Geschützte Buchten zählen erst mit großer Dünung: ab dem Wert aus der Quelle, sonst ab 1,5 m (Annahme)</li><li>Wellenreiten: Größe nach dem Fenster des Spots, sonst 0,8 bis 2,5 m ab 9 s</li><li>Wingfoil: 16 bis 28 kn, nicht ablandig. Kitesurfen: 15 bis 28 kn</li><li>Einsteiger: 12 bis 19 kn, seitlich oder auflandig, Wellen unter 1 m</li><li>Pumpfoil und Schnorcheln: fast kein Wind, ruhiges Wasser</li><li>Die Tide zählt nur bei den ${DB.spots.filter(s => s.td).length} Spots, für die eine Quelle sie nennt</li></ul></section>
  <section><h3>Wetter, Wellen, Gezeiten</h3><p>${ext('https://open-meteo.com/en/docs/marine-weather-api', 'Open-Meteo')} liefert Modellwerte im Raster von rund 8 km (CC BY 4.0). Der Wasserstand bezieht sich auf den mittleren Meeresspiegel, nicht auf Seekartennull. Er eignet sich nicht zur Navigation und ist in Lagunen unzuverlässig.</p></section>
  <section><h3>Regeln je Land</h3>${Object.values(DB.rules).map(r => `<p style="margin-top:10px"><b>${esc(r.n)}</b></p><ul style="padding-left:20px;margin:4px 0">${r.p.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="sm mute">Quelle: ${esc(r.q)}${(r.u || []).map(u => ', ' + ext(u, host(u))).join('')}</p>`).join('')}</section>
  <section><h3>Fahrstrecke</h3><p>Linien, Kilometer und Fahrzeiten kommen vom Routenplaner ${ext('https://project-osrm.org', 'OSRM')} mit Daten von OpenStreetMap, abgefragt am 27. und 29.12.2026. Auf die Pkw-Zeit sind 10 Prozent für den Camper aufgeschlagen, ohne Pausen. Die Straßenlage ist eine Einschätzung aus Reiseberichten und Meldungen, kein amtlicher Stand.</p></section>
  <section><h3>Euer Standort</h3><p>Die Seite fragt erst nach eurem Standort, wenn ihr es antippt. Er wird nur auf eurem Gerät ausgewertet, nicht gesendet und nicht gespeichert. Im Browser merkt sie sich nur die Freigabe und den zuletzt erreichten Kilometer der Route. Die Kartendienste sehen wie immer, welchen Kartenausschnitt ihr ladet.</p></section>
  <section><h3>Schlafplätze und Kommentare</h3><p>Die Kurzfassungen haben wir am 27. und 29.12.2026 nach dem Lesen der neuesten Kommentare selbst geschrieben. Die Kommentare gehören Park4Night und ihren Verfassern, deshalb stehen sie nicht hier: Der Knopf öffnet die Seite des Platzes, dort sind immer die fünf neuesten zu sehen. Kein Platz wurde besucht oder angerufen.</p></section>
  <section><h3>Sicher parken und Bilder der Plätze</h3><p>Die ${DB.parking.length} Parkplätze sind nach Bewachung, Erfahrungsberichten und gemeldeten Vorfällen eingestuft. <a href="#sicher/stufen">Die vier Stufen</a>. Fotos stammen von Wikimedia Commons und zeigen meist die Umgebung. Bilder von Park4Night und Google dürfen wir nicht übernehmen, deshalb zeigt sonst ein Luftbild von Esri die Stelle.</p></section>
  <section><h3>Wassertemperatur</h3>${Object.values(DB.temps).map(t => `<p>${ext(t.u, t.n)}: ${n1(Math.min(...t.t))} bis ${n1(Math.max(...t.t))} °C übers Jahr <span class="mute sm">(${esc(t.b)})</span></p>`).join('')}</section>
  <section><h3>Daten mitnehmen</h3><div class="acts"><button class="btn" data-act="csvs">Spots als CSV</button><button class="btn" data-act="csvp">Orte als CSV</button></div></section>
  <section><h3>Karte und Technik</h3><p>Kartendaten © ${ext('https://www.openstreetmap.org/copyright', 'OpenStreetMap-Mitwirkende')}, Satellitenbild © Esri, Karte mit ${ext('https://leafletjs.com', 'Leaflet')}. Schriften: Besley und Schibsted Grotesk (SIL Open Font License). Merkliste und Einstellungen bleiben im Browser. Fotos: ${`<a href="#bilder">Wikimedia Commons, alle Nachweise</a>`}. 3D-Flug mit ${ext('https://maplibre.org', 'MapLibre')}, Küstenlinie von Natural Earth. Beim Laden erhalten Open-Meteo, Wikimedia und die Kartendienste eure IP-Adresse, der 3D-Flug fragt zusätzlich Höhendaten bei Amazon ab.</p></section>`);
}
function shFind() {
  sheet('Suchen', '', `<section style="border:0;padding-top:4px"><input class="srch" id="q" type="search" placeholder="Spot, Stadt, Aktivität, Stellplatz" aria-label="Suchbegriff" autocomplete="off"><ul class="list" id="hits" style="margin-top:8px"></ul></section>`);
  const NM = shFind.m ||= new Map(), nm = s => { let v = NM.get(s); if (v == null) NM.set(s, v = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')); return v; }, q = $('#q'), run = () => { const v = nm(q.value.trim()); if (v.length < 2) return $('#hits').innerHTML = '';
    const a = DB.spots.filter(s => nm(s.n + ' ' + STAGE[s.st].t).includes(v)).slice(0, 12), b = DB.pois.filter(p => nm(p.n + ' ' + p.hub).includes(v)).slice(0, 24), h = Object.keys(DB.cities).filter(x => nm(x).includes(v)).slice(0, 4), more = [['c', DB.camps, 'Stellplatz'], ['k', DB.parking, 'Parkplatz'], ['g', DB.guides, 'Lokaler Guide'], ['b', DB.nights, 'Schlafplatz'], ['w', DB.water, 'Wasserstelle']].flatMap(([k, l, x]) => l.map((q, i) => [q, k + i, x])).filter(([q]) => nm(q.n + ' ' + (q.hub || '')).includes(v)).slice(0, 10);
    $('#hits').innerHTML = [...h.map(x => `<li class="poi"><div><a class="nm ln" href="#stadt/${encodeURIComponent(x)}">${esc(x)}</a><p>Stadt, ${cityN(DB.pois.filter(p => p.hub === x))}</p></div></li>`), ...a.map(s => `<li class="poi"><div><a class="nm wn" href="#spot/${s.id}">${esc(s.n)}</a><p>${esc(REG[s.reg].n)}</p></div></li>`), ...b.map(p => `<li class="poi"><div><a class="nm ln" href="#ort/${p.id}">${esc(p.n)}</a><p>${p.act ? 'Aktivität in ' : ''}${esc(p.hub)}</p></div></li>`), ...more.map(([q, id, x]) => `<li class="poi"><div><a class="nm ln" href="#karte/${id}">${esc(q.n)}</a><p>${x}${q.hub ? ' in ' + esc(q.hub) : ''}</p></div></li>`)].join('') || '<li class="empty"><h3>Nichts gefunden</h3><p class="mute">Versucht einen kürzeren Begriff oder den Namen der Stadt.</p></li>'; };
  q.addEventListener('input', jeBild(() => q.isConnected && run())); setTimeout(() => q.focus(), 60);
}
function csv(kind) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`, src = o => o.src.map(s => s.u || s.t).join(' | ');
  const rows = kind === 's' ? [['Name', 'Region', 'Breite', 'Länge', 'Koordinate', 'Blickrichtung', 'Sportarten', 'Läuft bei', 'Tide', 'Untergrund', 'Beschreibung', 'Hinweis', 'Belegt', 'Geprüft', 'Quellen'], ...DB.spots.map(s => [s.n, REG[s.reg].n, s.la, s.lo, s.ex ? 'genau' : 'geschätzt', s.or, s.sp.map(k => SPORT[k].n).join(', '), s.wave?.runs, TD[s.td] || '', (s.ground || []).join(', '), s.txt, s.warn, s.ver ? 'ja' : 'nein', s.chk, src(s)])]
    : [['Art', 'Name', 'Stadt', 'Region', 'Breite', 'Länge', 'Warum', 'Ablauf', 'Mit Kleinkind', 'Buchen', 'Tipp', 'Offen', 'Preis', 'Beste Zeit', 'Dauer (Min.)', 'Widerspruch', 'Belegt', 'Geprüft', 'Quellen'], ...DB.pois.map(p => [p.act ? 'Aktivität' : 'Ort', p.n, p.hub, REG[p.reg].n, p.la, p.lo, p.why, p.how, p.kid ? KID[p.kid[0]] + '. ' + p.kid[1] : '', p.buy, p.tip, p.h, p.pr, p.best, p.dur, p.conflict, p.ver ? 'ja' : 'nein', p.chk, src(p)])];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = kind === 's' ? 'spots.csv' : 'orte.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
}

/* ================= 8 Karte ================= */
const LAY = { nacht: 'Schlafplätze Landesinneres', spot: 'Spots', natur: 'Natur und Wandern', act: 'Aktivitäten', poi: 'Sehenswertes', mkt: 'Märkte', camp: 'Stellplätze', park: 'Parkplätze', guide: 'Lokale Guides', water: 'Wasser', ferry: 'Fähren', down: 'Downwind', stage: 'Küstenabschnitte', schoen: 'Sehenswerte Strecken', fahr: 'Fahrstrecke', ms: 'Alle Surfspots Marokko', wind: 'Wind in Bewegung' };
const LZ = { nacht: 5.5, natur: 6, poi: 6.5, act: 6.5, mkt: 6.5, park: 5, guide: 8, camp: 6, water: 7 }; // Ebene erscheint ab dieser Zoomstufe
const isDark = () => S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
const hex = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const MS = { // Form und Farbe je Ebene
  spot: v => `<circle cx="13" cy="13" r="11" fill="#0F6A99" stroke="${v >= 70 ? '#5BD0A3' : v >= 45 ? '#F2C14E' : '#fff'}" stroke-width="${v >= 45 ? 4 : 2}"/><path d="M6 15c2.3-3 4.7-3 7 0s4.7 3 7 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  no: () => '<path d="M13 2 24 13 13 24 2 13Z" fill="#B3261E" stroke="#fff" stroke-width="2"/><path d="M8.5 13h9" stroke="#fff" stroke-width="3"/>',
  poi: () => '<path d="M3 24V11a10 10 0 0 1 20 0v13Z" fill="#B0256E" stroke="#fff" stroke-width="2"/><path d="M9.5 23v-8.5a3.5 3.5 0 0 1 7 0V23Z" fill="#fff"/>',
  act: () => '<circle cx="13" cy="13" r="11" fill="#E2662B" stroke="#fff" stroke-width="2"/><path d="m13 6.2 2 4.4 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5Z" fill="#fff"/>',
  natur: () => '<circle cx="13" cy="13" r="11" fill="#2E7D32" stroke="#fff" stroke-width="2"/><path d="m13 5-5 6.300h2.600L7 16h12l-3.600-4.700H18Z" fill="#fff"/><path d="M13 15.500V20" stroke="#fff" stroke-width="2.200"/>',
  mkt: () => '<rect x="1.5" y="6" width="23" height="14" rx="4" fill="#17653A" stroke="#fff" stroke-width="1.6"/><text x="13" y="17" text-anchor="middle" font-size="10" font-weight="700" font-family="sans-serif" fill="#fff">Mo</text>',
  stage: () => '<circle cx="13" cy="13" r="10" fill="#0E2A3B" stroke="#fff" stroke-width="2"/><text x="13" y="17.5" text-anchor="middle" font-size="12.5" font-weight="700" font-family="sans-serif" fill="#fff">1</text>',
  nacht: v => `<rect x="2" y="2" width="22" height="22" rx="6" fill="${v ? '#0C3049' : '#4F4B8C'}" stroke="${v ? '#FFC27A' : '#fff'}" stroke-width="2.400"/><path d="M6 19 13 7l7 12Z" fill="none" stroke="${v ? '#FFC27A' : '#fff'}" stroke-width="2" stroke-linejoin="round"/><path d="m13 13-3.400 6h6.800Z" fill="${v ? '#FFC27A' : '#fff'}"/>`,
  camp: v => `<rect x="3" y="3" width="20" height="20" rx="4" fill="${v ? '#2E7D32' : '#4F4B8C'}" stroke="#fff" stroke-width="2"/><path d="M7 19 13 8l6 11Z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`,
  park: v => `<path d="M13 1.500 3.500 5v7.500c0 6 4 10 9.500 12 5.500-2 9.500-6 9.500-12V5Z" fill="${{ A: '#1F7457', B: '#2365A8', C: '#8E5403', D: '#B2271D' }[v] || '#4F4B8C'}" stroke="#fff" stroke-width="2"/><text x="13" y="17.500" text-anchor="middle" font-size="13" font-weight="700" font-family="sans-serif" fill="#fff">${v === 'D' ? '!' : 'P'}</text>`,
  guide: () => '<circle cx="13" cy="13" r="11" fill="#26323A" stroke="#fff" stroke-width="2"/><circle cx="13" cy="10" r="3.3" fill="#fff"/><path d="M7 19.5a6 6 0 0 1 12 0Z" fill="#fff"/>',
  water: () => '<path d="M13 2S4.5 11.5 4.5 16a8.5 8.5 0 0 0 17 0C21.5 11.5 13 2 13 2Z" fill="#2C7FA8" stroke="#fff" stroke-width="2"/>',
  ferry: () => '<rect x="2" y="4" width="22" height="18" rx="5" fill="#7A4B12" stroke="#fff" stroke-width="2"/><path d="M6 14h14l-2.5 4h-9ZM9 14v-4.5h8V14" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>',
  schoen: () => '<path d="M3 21C9 21 7 13 13 13s4-8 10-8" fill="none" stroke="#5CC64B" stroke-width="9" stroke-linecap="round" opacity=".6"/><path d="M3 21C9 21 7 13 13 13s4-8 10-8" fill="none" stroke="#1E6B1A" stroke-width="3" stroke-linecap="round"/>',
  fahr: () => '<path d="M3 21C9 21 7 13 13 13s4-8 10-8" fill="none" stroke="#1D7A5F" stroke-width="4" stroke-linecap="round"/>', wind: () => '<path d="M2 10h13a3.500 3.500 0 1 0-3.500-3.500M2 15h18a3.500 3.500 0 1 1-3.500 3.500" fill="none" stroke="#0F6A99" stroke-width="2.600" stroke-linecap="round"/>', down: () => '<path d="M4 21 21 5m-9 0h9v9" fill="none" stroke="#0F6A99" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', ms: () => '<circle cx="13" cy="13" r="6" fill="#5E7480" stroke="#fff" stroke-width="2"/>',
};
const msv = (k, v, z = 26) => `<svg viewBox="0 0 26 26" width="${z}" height="${z}" aria-hidden="true">${MS[k](v)}</svg>`;
// Markttage kurz, für das grüne Schild
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], dl = d => d.length === 7 ? 'täglich' : d.length > 4 ? `${WD[d[0] - 1]}–${WD[d[d.length - 1] - 1]}` : d.map(x => WD[x - 1]).join(' ');
let map, G, mk = {}, mv = null;
// Kacheln schon während des Schiebens laden und einen breiteren Rand behalten, damit keine leeren Flächen erscheinen; Zwischenstufen beim Zoomen überspringen
const KACHEL = { maxZoom: 19, keepBuffer: 4, updateWhenIdle: false, updateWhenZooming: false };
// Satellit: Esri-Bilder mit Straßen und Ortsnamen. Wo die feinste Zoomstufe fehlt (Server antwortet durch blankTile=false mit 404), zeigt die Karte das nächstgröbere Bild vergrößert.
function satLayer(map){
 const E='https://server.arcgisonline.com/ArcGIS/rest/services/',T='/MapServer/tile/{z}/{y}/{x}?blankTile=false',PX='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
 const p=map.createPane('namen');p.style.zIndex=250;p.style.pointerEvents='none';
 const img=L.tileLayer(E+'World_Imagery'+T,{...KACHEL,errorTileUrl:PX,attribution:'Satellitenbild: <a href="https://www.esri.com/">Esri</a>, Maxar, Earthstar Geographics · Namen: Esri, HERE, Garmin, © OpenStreetMap'});
 img.on('tileerror',({tile,coords:c})=>{const up=n=>{if(n>6||c.z<=n||!navigator.onLine)return;const k=2**n,u=`${E}World_Imagery/MapServer/tile/${c.z-n}/${c.y>>n}/${c.x>>n}?blankTile=false`,i=new Image();
  i.onload=()=>{tile.style.background=`url("${u}") ${(c.x%k)/(k-1)*100}% ${(c.y%k)/(k-1)*100}% / ${k*100}% ${k*100}%`};i.onerror=()=>up(n+1);i.src=u};up(1)});
 const ref=(n,o)=>L.tileLayer(E+'Reference/'+n+T,{pane:'namen',...KACHEL,errorTileUrl:PX,...o});
 return L.layerGroup([img,ref('World_Transportation',{minZoom:10,opacity:.75}),ref('World_Boundaries_and_Places')]);
}
// Umschalter Karte | Satellit
function baseSwitch(map,layers,start,position,onChange){
 const C=new L.Control({position});let box,cur;
 const set=k=>{if(k===cur)return;if(cur)map.removeLayer(layers[cur][1]);cur=k;layers[k][1].addTo(map);const el=map.getContainer();el.classList.toggle('sat',k==='sat');el.classList.toggle('osm',k!=='sat');box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.base===k)));onChange(k)};
 C.onAdd=()=>{box=L.DomUtil.create('div','bsw');box.setAttribute('role','group');box.setAttribute('aria-label','Kartenansicht');box.innerHTML=Object.entries(layers).map(([k,v])=>`<button type="button" data-base="${k}">${v[0]}</button>`).join('');L.DomEvent.disableClickPropagation(box);box.onclick=e=>{const b=e.target.closest('button');if(b)set(b.dataset.base)};return box};
 C.addTo(map);C.set=set;set(layers[start]?start:'osm');return C;
}
/* Welche Spots die Karte zeigt: nach Sportart, mit langer Dünung für Foil Assist oder nur die besten Prone-Spots */
const MF = { all: 'Alle', foil: 'Surf-Foil', wave: 'Wellenreiten', wing: 'Wingfoil', kite: 'Kitesurfen', learn: 'Einsteiger', du: 'Lange Dünung für Foil Assist', top: 'Prone mit ★★★' };
const mfit = s => S.mf === 'all' || (S.mf === 'du' ? !!s.du : S.mf === 'top' ? /^★★★/.test(s.rate?.[0] || '') : !s.no && s.sp.includes(S.mf));
/* Bester Wert eines Spots am gewählten Tag */
function mbest(s) {
  const W = cur(); if (!W || !W.p[s.id] || s.no) return null; const D = daysOf(W), d = D[Math.min(S.md, D.length - 1)], from = S.md ? 0 : nowIdx(W), sp = SPORT[S.mf] && fits(s, S.mf) ? S.mf : S.mf === 'du' && fits(s, 'foil') ? 'foil' : 'all'; let r = null;
  const [von, bis] = tage(W).get(d) || [0, -1]; for (let i = Math.max(from, von); i <= bis; i++) { const v = score(W, s, sp, i); if (v != null && (!r || v > r.v)) r = { v, i }; } return r;
}
const wideMap = () => innerWidth >= 860;
const stageMid = n => { const a = DB.spots.filter(s => s.st === n); return [a.reduce((x, s) => x + s.la, 0) / a.length, a.reduce((x, s) => x + s.lo, 0) / a.length]; };
const eur = f => parseInt(f.seat) || 9999;
/* Bedienfeld: am Rechner links neben der Karte, am Handy als Blatt */
function panel() {
  const W = cur(), n = { spot: DB.spots.length, natur: DB.pois.filter(p => p.nat).length, act: DB.pois.filter(p => p.act && !p.nat).length, mkt: DB.pois.filter(p => p.d).length, poi: DB.pois.filter(p => !p.act && !p.d && !p.nat).length, camp: DB.camps.length, park: DB.parking.length + Object.values(DB.pk).filter(x => !x.u && !DB.parking.some(c => dist(c.la, c.lo, x.la, x.lo) < .08)).length, nacht: DB.nights.length, guide: DB.guides.length, water: DB.water.length, ferry: DB.ferries.length, down: DB.lines.length, stage: DB.stages.length, ms: DB.ms.length };
  const good = st => W && REG[S.reg].st.includes(st) ? DB.spots.filter(s => s.st === st && (mbest(s)?.v ?? 0) >= 45).length : 0;
  return `<section><h3>Unterwegs</h3><div class="acts"><a class="btn main kb" href="#weg">${IC.ort}Nächste 100 km</a><button class="btn" data-ort="karte">Meinen Standort zeigen</button></div></section>
  <section><h3>Welche Spots?</h3><div class="chips wrapc">${Object.entries(MF).map(([k, v]) => `<button class="chip" data-mf="${k}" aria-pressed="${S.mf === k}">${v}</button>`).join('')}</div><p style="margin-top:10px"><a class="btn" href="#duenung">Lange Dünung: alle Spots im Vergleich</a></p>
   ${W && REG[S.reg].st.length ? `<p class="sm" style="margin-top:8px"><b>Bedingungen in ${esc(REG[S.reg].n)}</b></p>${W.src === 'demo' ? '<p class="sm" style="color:var(--stop)">Beispielwerte, keine Vorhersage: Open-Meteo ist gerade nicht erreichbar.</p>' : W.part ? `<p class="sm" style="color:var(--stop)">${W.part === 'wind' ? 'Windwerte fehlen gerade, deshalb bekommt kein Spot eine Wertung.' : 'Wellenwerte fehlen gerade, deshalb bleiben Wellenspots ohne Wertung.'}</p>` : ''}<div class="days" role="group" aria-label="Tag">${daysOf(W).map((d, i) => `<button data-md="${i}" aria-pressed="${S.md === i}">${i ? dShort(d) : 'Heute'}<small>${dNum(d)}</small></button>`).join('')}</div><p class="sm mute">Grüner Rand: Top. Gelber Rand: Geht.</p><label class="tg"><input type="checkbox" data-mt="mgood" ${S.mgood ? 'checked' : ''}>Nur Spots, die an dem Tag gehen</label>` : ''}</section>
  <section><h3>Ebenen</h3><div class="chips wrapc">${Object.entries(LAY).map(([k, v]) => `<button class="chip ly" data-lay="${k}" aria-pressed="${!!S.lay[k]}">${msv(k, 0, 18)}${v}${n[k] ? ` <span class="ct">${n[k]}</span>` : ''}</button>`).join('')}</div>
   <label class="tg"><input type="checkbox" data-mt="mkid" ${S.mkid ? 'checked' : ''}>In den Städten nur, was gut mit kleinen Kindern geht</label><label class="tg"><input type="checkbox" data-mt="off" ${S.off ? 'checked' : ''}>In den Städten nur Abseitiges</label><p class="sm mute">Städte, Stellplätze und Guides erscheinen beim Hineinzoomen. Der bewegte Wind gilt für die gewählte Region${S.md ? ', 15 Uhr' : ', jetzt'}. Orange heißt über 24 kn.</p></section>
  <section><h3>Fahrstrecke</h3><p class="sm" style="margin:4px 0 8px"><b>${tsd(etKm(DB.strecke.et))} km</b> in ${DB.strecke.et.length} Etappen. ${ZL.map((z, i) => i ? `<span class="zl${i} zk">${z}</span>` : '').join(' ')}</p><div class="acts"><a class="btn" href="#strecke">Alle Etappen</a><a class="btn" href="#karte/strecke">Ganze Route zeigen</a><a class="btn" href="#natur">Natur am Weg</a></div></section>
  <section><h3>Sehenswerte Strecken</h3><p class="sm mute">Die zwei grünen Ringe von eurer Papierkarte, auf der Karte breit grün.</p><ul class="stl">${DB.schoen.s.map((s, i) => `<li><a href="#karte/sw${i + 1}"><i>${i + 1}</i><span><b>${esc(s.n)}</b><small>${s.km} km, ${ZL[s.z]}</small></span></a></li>`).join('')}</ul><div class="acts" style="margin-top:10px"><a class="btn" href="#schoen">Bilder und Infos</a></div></section>
  <section><h3>Küstenabschnitte</h3><ul class="stl">${DB.stages.map(s => `<li><a href="#karte/e${s.n}"><i>${s.lab}</i><span><b>${esc(s.h)}</b><small>${esc(s.when)}</small></span>${good(s.n) ? `<em>${good(s.n)} gut</em>` : ''}</a></li>`).join('')}</ul></section>
  <section><details><summary>Rundreise Fès bis Agadir</summary><p class="sm" style="margin:8px 0"><a href="#inland">Stopps, Geschichten und Schlafplätze</a></p><ul class="stl">${DB.tour.stops.map((x, i) => `<li><a href="#karte/t${i}"><i>${i + 1}</i><span><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span></a></li>`).join('')}</ul></details></section>
  <section><details><summary>Fähren nach Marokko</summary><p class="sm mute">Einfache Fahrt mit Sitzplätzen für 2 Erwachsene, 1 Kind unter 2 und ein Fahrzeug bis 6 m, Überfahrt Mitte April. Abgefragt am 25.12.2026.</p><ul class="stl fr">${DB.ferries.map((f, i) => [f, i]).sort((a, b) => eur(a[0]) - eur(b[0])).map(([f, i]) => `<li><a href="#karte/f${i}"><span><b>${esc(DB.ports[f.a].n)} nach ${esc(DB.ports[f.b].n)}</b><small>${esc(f.op)}, ${esc(f.dur)}</small></span><em class="p">${esc(f.seat || 'Preis offen')}</em></a></li>`).join('')}</ul></details></section>`;
}
/* Erst das Gerüst mit Kartenbild, dann die Ebenen in Portionen. map._da meldet, wenn alles steht */
async function vKarte(focus) {
  M.innerHTML = `<div id="mapv"><h1 class="vh">Karte</h1><aside id="mp" aria-label="Ebenen und Route"></aside><div class="lay chips" role="group" aria-label="Ebenen"><button class="chip main" data-act="panel">${IC.filter}Ebenen und Route</button><a class="chip main weg" href="#weg">${IC.ort}Nächste 100 km</a><a class="chip main weg" href="#parken">${IC.park}Parken</a>${['fahr', 'schoen', 'natur', 'spot', 'act', 'poi', 'wind', 'camp', 'park', 'ferry'].map(k => `<button class="chip" data-lay="${k}" aria-pressed="${!!S.lay[k]}">${msv(k)}${LAY[k]}</button>`).join('')}</div><div id="map"></div></div>`;
  const zf = new Flaeche({ padding: wideMap() ? .15 : .3 }); map = L.map('map', { zoomControl: false, zoomSnap: .5, renderer: zf }); map._zf = zf; map._wi = { set() { }, stop() { } }; map._paint = map._vis = () => { }; const karte = map, weiter = async () => { await pause(); return map === karte; }; map._da = new Promise(r => { map._ok = r; }); map.on('move', zf.nach, zf); L.control.zoom({ position: 'bottomright' }).addTo(map); ortKnopf(); if (!await weiter()) return;
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { ...KACHEL, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' });
  $('#map').classList.toggle('dk', isDark());
  baseSwitch(map, { osm: ['Karte', osm], sat: ['Satellit', satLayer(map)] }, S.base, 'bottomleft', k => { S.base = k; keep(); zf.alles(); }); map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Wetter: <a href="https://open-meteo.com/">Open-Meteo</a>');
  const PO = { maxWidth: Math.min(310, innerWidth - 60), autoPanPaddingTopLeft: wideMap() ? [366, 20] : [10, 74], autoPanPaddingBottomRight: [10, 20] };
  G = Object.fromEntries(Object.keys(LAY).map(k => [k, L.layerGroup()])); mk = {}; const WI = windLayer(map); map._wi = WI; if (!focus) mv && mv.reg === S.reg ? map.setView(mv.c, mv.z, { animate: false }) : fitReg(); if (!await weiter()) return; if (!focus) zf.addTo(map); if (!await weiter()) return; const pf = k => k ? foto(k, 'pop', '300px') : '';
  const add = (g, k, la, lo, pop, t, id, z) => { const m = symbolAn(la, lo, symbol(k, 0, z), { title: t }).bindPopup(pop, PO); m.lay = g; if (g !== 'spot' && g !== 'act' && g !== 'poi' && g !== 'mkt') m.addTo(G[g]); mk[id] = m; return m; };
  const lk = (u, t) => u ? ` ${ext(u, t || host(u))}` : '', h3 = (t, c = '') => `<h3 class="${c}">${esc(t)}</h3>`;
  DB.spots.forEach(s => add('spot', s.no ? 'no' : 'spot', s.la, s.lo, () => { const b = mbest(s), W = cur(); return `${pf(FO.spot[s.id])}${h3(s.n, 'wn')}${s.no ? `<p class="sig stop"><i></i>${/gesperrt|verboten/i.test(s.warn + s.txt) ? 'Gesperrt' : 'Warnung'}</p>` : b ? `<p>${S.md ? dayName(W, dayOf(W, b.i)) + ' am besten: ' : ''}${condText(W, s, b.i)}</p>` : ''}<p>${esc(s.txt)}</p>${s.no && s.warn ? `<p>${esc(s.warn)}</p>` : ''}${s.du ? `<p class="sm"><b>Lange Dünung:</b> ${esc(s.du.len)}. ${DUB[s.du.b]}.</p>` : ''}${s.ex ? '' : '<p class="mute sm">Lage geschätzt, 1–2 km.</p>'}<p><a href="#spot/${s.id}">${s.no ? 'Details' : 'Forecast und Details'}</a>${lk(s.g, 'Google Maps')}</p>`; }, s.n, s.id));
  if (!await weiter()) return; syncPanel(); if (!await weiter()) return;
  const today = (new Date().getDay() + 6) % 7 + 1;
  DB.pois.forEach(p => { const g = p.nat ? 'natur' : p.act ? 'act' : p.d ? 'mkt' : 'poi', m = add(g, g, p.la, p.lo, () => `${pf(fPoi(p))}${h3(p.n, 'ln')}<p>${esc(p.why)}</p>${p.act ? `<p class="sm"><b>${p.dq ? '' : 'Etwa '}${durT(p.dur)}.</b>${p.pr ? ' Preis: ' + esc(p.pr) : ''}</p>` : ''}${p.d ? `<p class="sm"><b>${mday(p.d)}</b></p>` : ''}${p.kid && p.kid[0] === 2 ? `<p class="sm kd">${KID[2]}</p>` : ''}${pkPop(p)}<p><a href="#ort/${p.id}">Details</a>${lk(p.g, 'Google Maps')}</p>`, p.n, p.id, 24); if (p.d) { const t = dl(p.d); m.setIcon(schild(t, 16 + 7.5 * t.length, 23, { fs: 12.5, ln: 2, bg: '#17653A', rand: p.d.includes(today) ? '#5BD0A3' : '#fff' })); } });
  if (!await weiter()) return;
  DB.camps.forEach((c, i) => add('camp', 'camp', c.la, c.lo, `${h3(c.n)}<p><b>${esc(c.kt)}</b></p><p>${esc(c.au || c.t)}</p>${c.w ? `<p class="sm">${esc(c.w)}</p>` : ''}<p>${lk(kUrl(c), c.p4 ? '5 neueste Kommentare' : 'Neueste Bewertungen')}</p><p><a href="#platz/${i}">Details</a>${lk(c.g, 'Google Maps')}</p>`, c.n, 'c' + i, 22).setIcon(symbol('camp', c.nat, 22)));
  DB.water.forEach((c, i) => add('water', 'water', c.la, c.lo, `${h3(c.n)}<p>${esc(c.t)}</p>${c.w ? `<p>${esc(c.w)}</p>` : ''}<p>${lk(c.g, 'Google Maps')}${lk(c.u)}</p>`, c.n, 'w' + i, 22));
  DB.nights.forEach((c, i) => { const m = add('nacht', 'nacht', c.la, c.lo, `${h3(c.n, 'ln')}<p><b>${nArt(c)}, ${esc(c.pr)}</b></p><p>${esc(c.au || c.t)}</p>${c.w ? `<p class="sm">${esc(c.w)}</p>` : ''}<p>${lk(kUrl(c), c.p4 ? '5 neueste Kommentare' : 'Neueste Bewertungen')}</p><p><a href="#nacht/${i}">Details</a>${lk(c.g, 'Google Maps')}</p>`, c.n, 'b' + i, c.top ? 28 : 22); if (c.top) { m.setIcon(symbol('nacht', 1, 28)); m.setZIndexOffset(400); } });
  if (!await weiter()) return;
  DB.parking.forEach((c, i) => { add('park', 'park', c.la, c.lo, () => `${fPl(c) ? pf(fPl(c)) : luft(c, 'pop', 17)}${h3(c.n, 'ln')}<p>${sg(c.s)}</p><p>${esc(c.gr)}</p>${c.w ? `<p class="sm">${esc(c.w)}</p>` : ''}<p><a href="#park/k${i}">Erfahrungen und Details</a>${lk(c.g, 'Google Maps')}</p>`, c.n, 'k' + i, 26).setIcon(symbol('park', c.s, 26)).setZIndexOffset(-200); });
  [['guide', DB.guides, 'g']].forEach(([k, l, x]) => l.forEach((c, i) => add(k, k, c.la, c.lo, `${h3(c.n, 'ln')}<p>${esc(c.t)}</p>${c.w ? `<p>${esc(c.w)}</p>` : ''}${c.tel ? `<p><a href="tel:${c.tel.replace(/ /g, '')}">${esc(c.tel)}</a></p>` : ''}${c.f.map(f => `<p class="sm"><b>${esc(f[0])}:</b> ${esc(f[1])}</p>`).join('')}<p>${c.ap && k === 'guide' ? '' : lk(c.g, 'Google Maps')}${lk(c.u, c.ul)}</p>${k === 'guide' ? '<p class="mute sm">Nummer und Lizenz nicht geprüft. Üblich sind 300 bis 600 DH pro Halbtag und Gruppe, Preis vorher klären.</p>' : ''}`, c.n, x + i, 22)));
  pkLayer(add); if (!await weiter()) return;
  DB.ferries.forEach((f, i) => { const a = DB.ports[f.a], b = DB.ports[f.b]; const pop = `${h3(`${a.n} nach ${b.n}`)}<p>${esc(f.op)}, ${esc(f.dur)}, ${esc(f.dep)}</p><p><b>${esc(f.seat || 'Preis offen')}</b>${f.cab ? `, mit Kabine ${esc(f.cab)}` : ''}</p>${f.seat ? '<p class="sm">Einfache Fahrt für 2 Erwachsene, 1 Kind unter 2 und ein Fahrzeug bis 6 m, abgefragt am 25.12.2026 für Mitte April.</p>' : ''}${f.kid ? `<p class="sm">${esc(f.kid)}</p>` : ''}<p>${esc(f.note)}</p><p>${lk(f.url, f.op)}${lk(a.g, 'Hafen ' + a.n)}${lk(b.g, 'Hafen ' + b.n)}</p>`; L.polyline(f.pts, { className: 'lfe', color: '#7A4B12', weight: 3, opacity: .8 }).bindPopup(pop, PO).addTo(G.ferry); const c = f.pts[Math.floor(f.pts.length / 2)]; add('ferry', 'ferry', c[0], c[1], pop, `${a.n} nach ${b.n}`, 'f' + i, 24); });
  DB.lines.forEach(l => L.polyline(l.pts, { className: 'ldw', color: '#0F6A99', weight: 4, dashArray: '2 8', lineCap: 'round' }).bindPopup(`${h3(l.n, 'wn')}<p>${esc(l.len)}</p><p>${esc(l.note || '')}</p><p class="mute sm">Linie schematisch.</p>`, PO).addTo(G.down));
  if (!await weiter()) return;
  schoenLayer(PO); fahrLayer(PO); if (!await weiter()) return;
  DB.ms.forEach(m => L.circleMarker([m[1], m[2]], { radius: 4.5, color: '#fff', weight: 1.5, fillColor: '#5E7480', fillOpacity: 1 }).bindPopup(`${h3(m[0], 'wn')}<p>${[m[4], m[5], m[6], m[3] && 'Richtung ' + m[3]].filter(Boolean).map(esc).join(', ')}</p><p>${ext(`https://www.google.com/maps/search/?api=1&query=${m[1]},${m[2]}`, 'Google Maps')}</p>`, PO).addTo(G.ms));
  if (!await weiter()) return;
  const mid = Object.fromEntries(DB.stages.map(s => [s.n, stageMid(s.n)])), ln = p => L.polyline(p, { className: 'lst', color: '#0E2A3B', weight: 2, opacity: .55, dashArray: '2 7', lineCap: 'round', interactive: false }).addTo(G.stage);
  ln([...DB.stages.filter(s => s.n > 14).map(s => mid[s.n]), mid[5]]);
  DB.stages.forEach(s => { const p = mid[s.n], at = s.n === 18 ? [p[0] + .6, p[1]] : s.n <= 4 ? [p[0], p[1] + .9] : [p[0], p[1] - 1.1]; mk['e' + s.n] = L.marker(at, { icon: L.divIcon({ className: '', html: `<div class="stn">${s.lab}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] }), title: `Küstenabschnitt ${s.lab}: ${s.h}` }).bindPopup(`${h3(`${s.n > 14 ? 'Mittelmeer' : 'Küstenabschnitt'} ${s.lab}: ${s.h}`)}<p><b>${esc(s.when)}</b></p><p>${esc(s.intro)}</p><p class="sm">${esc(s.what)}. Beste Zeit: ${esc(s.best)}.</p><p><a href="#karte/e${s.n}">Hineinzoomen</a></p>`, PO).addTo(G.stage); });
  const put = (m, on) => { const g = G[m.lay]; on ? g.hasLayer(m) || g.addLayer(m) : g.hasLayer(m) && g.removeLayer(m); };
  map._paint = () => { // Filter und Bedingungen auf die Marker anwenden, ohne die Karte neu aufzubauen
    DB.spots.forEach(s => { const m = mk[s.id], v = mbest(s)?.v ?? 0; if (!s.no && m._v !== v) { m._v = v; m.setIcon(symbol('spot', v >= 70 ? 70 : v >= 45 ? 45 : 0)); } put(m, mfit(s) && (!S.mgood || v >= 45)); });
    DB.pois.forEach(p => put(mk[p.id], (!S.mkid || p.c.includes('k')) && (!S.off || p.off))); };
  map._vis = () => { const z = map.getZoom(); Object.keys(LAY).forEach(k => { const on = S.lay[k] && z >= (LZ[k] || 0); on ? G[k].addTo(map) : map.removeLayer(G[k]); }); S.lay.fahr && z >= 7 ? map._fl.addTo(map) : map.removeLayer(map._fl); if (map._wv !== S.lay.wind) { map._wv = S.lay.wind; WI.set(S.lay.wind); } $$('[data-lay]').forEach(b => b.setAttribute('aria-pressed', String(!!S.lay[b.dataset.lay]))); };
  map._paint(); if (!await weiter()) return; map.on('zoomend', map._vis); map.on('moveend', () => { mv = { reg: S.reg, c: map.getCenter(), z: map.getZoom() }; });
  if (focus) showOn(focus, true);
  else for (const k of Object.keys(LAY)) if (S.lay[k] && map.getZoom() >= (LZ[k] || 0)) { G[k].addTo(map); if (!await weiter()) return; }
  map._vis(); map._ok();
}
const pads = () => wideMap() ? { paddingTopLeft: [374, 40], paddingBottomRight: [40, 40] } : { paddingTopLeft: [24, 80], paddingBottomRight: [24, 60] };
const fitReg = () => map.fitBounds(REG[S.reg].st.length ? spotsOf(S.reg).map(s => [s.la, s.lo]) : DB.tour.pts, { ...pads(), animate: false });
/* Springt auf der Karte zu einem Eintrag: Spot, Ort, Stadt, Etappe, Station, Fähre, Stellplatz, Parkplatz, Guide oder Wasserstelle */
function showOn(id, now) {
  const go = (la, lo, z) => { const p = map.project([la, lo], z).subtract([wideMap() ? 175 : 0, 0]); map.setView(map.unproject(p, z), z, { animate: false }); }, box = (p, o) => map.fitBounds(p, { ...pads(), animate: false, maxZoom: 14, ...o }), pop = m => setTimeout(() => m && map && m.openPopup(), now ? 220 : 60);
  const weg = id === 'weg' || id === 'strecke' || /^s(w\d+|choen)$/.test(id) || /^et\d+$/.test(id); id === 'parken' ? nurPark() : weg ? nurWeg() : wieder();
  if (id === 'nacht') { S.lay.nacht = S.lay.fahr = true; box([...DB.tour.pts, ...DB.nights.map(n => [n.la, n.lo])]); }
  else if (id === 'du') { S.mf = 'du'; S.mgood = false; S.lay.spot = true; syncPanel(); map._paint(); map._vis(); box(DB.spots.filter(s => s.du && !s.du.nie).map(s => [s.la, s.lo])); }
  else if (id === 'parken') { box(DB.parking.map(n => [n.la, n.lo])); }
  else if (id === 'weg') wegKarte(box);
  else if (/^s(w\d+|choen)$/.test(id)) schoenKarte(id, box);
  else if (id === 'strecke') { box(DB.strecke.et.flatMap(e => [e.a, e.b])); }
  else if (/^et\d+$/.test(id) && etAll[+id.slice(2)]) { const n = +id.slice(2); box(gline(etAll[n])); fahrMark(n); }
  else if (ROUTE[id]) { const P = ROUTE[id].pts.map(x => [POI[x].la, POI[x].lo]); S.lay.poi = true; box(P, { maxZoom: 16 }); if (map._rt) map.removeLayer(map._rt); map._rt = L.polyline(P, { className: 'ltr', color: '#B0256E', weight: 4, dashArray: '6 7' }).addTo(map); }
  else if (/^t\d+$/.test(id)) { const x = DB.tour.stops[+id.slice(1)]; S.lay.fahr = S.lay.natur = S.lay.poi = S.lay.act = S.lay.mkt = true; go(x[2], x[3], x[4]); }
  else if (/^h-/.test(id)) { const P = DB.pois.filter(p => p.hub === id.slice(2)); S.lay.poi = S.lay.act = S.lay.natur = true; if (P.length) box(P.map(p => [p.la, p.lo]), { maxZoom: 15 }); }
  else if (/^e\d+$/.test(id)) { const l = DB.spots.filter(s => s.st === +id.slice(1)); S.lay.spot = S.lay.stage = true; box(l.map(s => [s.la, s.lo]), { maxZoom: 12 }); }
  else if (/^f\d+$/.test(id)) { S.lay.ferry = true; box(DB.ferries[+id.slice(1)].pts, { maxZoom: 10 }); map._vis(); pop(mk[id]); }
  else if (mk[id]) { const m = mk[id], p = m.getLatLng(); S.lay[m.lay] = true; if (SPOT[id] && (!mfit(SPOT[id]) || S.mgood)) { S.mf = 'all'; S.mgood = false; } if (POI[id]) { S.mkid = false; S.off = S.off && !!POI[id].off; } map._paint(); go(p.lat, p.lng, m.lay === 'spot' || m.lay === 'camp' ? 14 : m.lay === 'nacht' ? 13 : 15); map._vis(); pop(m); }
  else fitReg();
  map._vis(); syncPanel();
}
function syncPanel() { const el = $('#mp'); if (!el) return; if (wideMap()) { const y = el.scrollTop, open = $$('details', el).map(d => d.open); el.innerHTML = panel(); $$('details', el).forEach((d, i) => { d.open = open[i]; }); el.scrollTop = y; } // am Handy ist die Leiste unsichtbar, dort gibt es das Blatt
  const sh = $('.sheet .mpb'); if (sh) { const o = $$('details', sh).map(d => d.open); sh.innerHTML = panel(); $$('details', sh).forEach((d, i) => { d.open = o[i]; }); } }
const shPanel = () => { sheet('Ebenen und Route', '', `<div class="mpb">${panel()}</div>`, ''); };

/*EXTRA*/

/* ================= 9 Navigation ================= */
const TABS = [['reise', 'Reise', 'reise'], ['heute', 'Heute', 'heute'], ['spots', 'Spots', 'spots'], ['stadt', 'Stadt', 'stadt'], ['karte', 'Karte', 'karte'], ['plan', 'Plan', 'plan']];
const regUi = r => { $('#reg').value = r; $('#rn').textContent = REG[r].n; };
const VIEW = { parken: vParken, sicher: vSicher, weg: vWeg, natur: vNatur, schoen: vSchoen, reise: vReise, inland: vInland, mittelmeer: vMittel, kinder: vKinder, strecke: vStrecke, heute: vHeute, spots: vSpots, stadt: vStadt, plan: vPlan, karte: vKarte };
function nav() { $('#nav').innerHTML = TABS.map(([k, n, i]) => `<a href="#${k}" data-t="${k}" aria-label="${n}" ${S.tab === k || (k === 'reise' && (S.tab === 'inland' || S.tab === 'mittelmeer' || S.tab === 'kinder')) || (k === 'karte' && (S.tab === 'strecke' || S.tab === 'schoen' || S.tab === 'natur' || S.tab === 'parken' || S.tab === 'sicher' || S.tab === 'weg')) ? 'aria-current="page"' : ''}>${IC[i]}<span>${n}</span></a>`).join(''); }
const RUHE = t => t === 'schoen' || t === 'stadt' || t === 'plan' || t === 'reise' || t === 'inland' || t === 'mittelmeer' || t === 'kinder' || t === 'strecke' || t === 'natur' || t === 'parken' || t === 'sicher' || t === 'weg'; // Ansichten ohne Vorhersage
function render(arg) { rzOff?.(); if (S.tab !== 'karte') wieder(); if (map) { map._wi.stop(); map.remove(); map = null; } document.body.dataset.tab = S.tab; document.body.classList.toggle('sprung', !!arg); bau = null; sicher(VIEW[S.tab], arg); if (arg) rest(); else bauen(); nav(); ortAuto(); }
async function route(first) {
  const [k, id] = decodeURIComponent(location.hash.slice(1)).split('/'), SH = { spot: shSpot, ort: shPoi, route: shRoute, tour: shTour, methode: shMethode, suche: shFind, wahl: shWahl, meer: shMeer, flug: shFlug, bilder: shBilder, lesen: shLesen, nacht: shNacht, platz: shPlatz, parkplatz: shPark, park: shSicher, etappe: shEtappe, duenung: shDuen };
  if (SH[k]) { if (first) render(); const need = k === 'spot' && SPOT[id] ? SPOT[id].reg : k === 'ort' && POI[id] ? POI[id].reg : S.reg; if (k === 'ort' && need !== S.reg && first) { S.reg = need; regUi(need); render(); } SH[k](id); return; }
  closeSheet(false); const t = VIEW[k] ? k : 'reise', ch = t !== S.tab, rid = regOfId(t, id); if (rid && rid !== S.reg) { S.reg = rid; S.hub = ''; S.md = 0; regUi(rid); keep(); }
  if (t === 'stadt' && id) S.hub = DB.pois.some(p => p.hub === id) ? id : '';
  if (t === 'karte' && !ch && map && !first) { if (id) { const m = map; m._da.then(() => map === m && showOn(id)); } nav(); } else if (t === 'reise' && !ch && $('.rz') && !first) { if (id) toKap(id); return; } else { S.tab = t; render(id); }
  if (ch && !((t === 'reise' || t === 'inland' || t === 'mittelmeer' || t === 'kinder' || t === 'strecke' || t === 'schoen' || t === 'natur' || t === 'parken' || t === 'sicher') && id) || t === 'stadt' && id) scrollTo({ top: 0, behavior: 'instant' }); if (rid && !WX[rid] && !first) refresh();
}
/* Region, zu der ein Ziel in der Adresse gehört */
function regOfId(t, id) {
  if (t === 'mittelmeer') return 'med'; if (t === 'schoen') return 'ma-i'; if (!id) return null; if (t === 'kinder') return REG[id] ? id : null; const hub = t === 'stadt' ? id : /^h-/.test(id) ? id.slice(2) : null; if (hub) return DB.pois.find(p => p.hub === hub)?.reg;
  if (t !== 'karte') return null; if (/^e\d+$/.test(id)) return DB.stages.find(s => s.n === +id.slice(1))?.reg; if (/^c\d+$/.test(id)) return DB.camps[+id.slice(1)]?.reg; if (/^[tb]\d+$/.test(id) || id === 'nacht' || id === 'parken' || /^s(w\d+|choen)$/.test(id)) return 'ma-i';
  return (SPOT[id] || POI[id] || ROUTE[id])?.reg;
}
async function refresh(force) { const r = S.reg; if (!WX[r] || force) { if (!RUHE(S.tab) && S.tab !== 'karte') render(); await loadRegion(r, force); if (r !== S.reg) return; if (!RUHE(S.tab)) { S.h = nowIdx(WX[r]); if (S.tab === 'karte') { if (map) { map._paint(); map._vis(); map._wi.set(S.lay.wind); syncPanel(); } } else if (!$('.sheet')) render(); else { const o = $('#over').innerHTML && location.hash; VIEW[S.tab](); if (o) route(); } } } }
function setReg(r) { S.reg = r; S.hub = ''; S.near = ''; S.h = 0; S.md = 0; mv = null; if (S.sport !== 'all' && !spotsOf(r).some(s => fits(s, S.sport))) S.sport = 'all'; regUi(r); keep(); if (WX[r]) S.h = nowIdx(WX[r]); render(); refresh(); scrollTo(0, 0); }
function theme() { document.documentElement.dataset.theme = S.theme; if (S.theme === 'auto') delete document.documentElement.dataset.theme; const n = { auto: 'automatisch', light: 'hell', dark: 'dunkel' }[S.theme]; tausch($('#bt'), IC[{ auto: 'auto', light: 'sun', dark: 'moon' }[S.theme]]); $('#bt').setAttribute('aria-label', `Darstellung: ${n}. Wechseln`); $('meta[name=theme-color]').content = isDark() ? '#0A1C27' : '#F6FAFB'; $$('#map,.gkm').forEach(x => x.classList.toggle('dk', isDark())); map?._zf.alles(); }

/* Auswahl sofort sichtbar machen, bevor gerechnet wird */
const gedrueckt = (s, b) => $$(s).forEach(q => q.setAttribute('aria-pressed', String(q === b || (q.dataset.v === b.dataset.v && q.dataset.mf === b.dataset.mf && q.dataset.md === b.dataset.md && q.dataset.sport === b.dataset.sport))));
async function neuMalen() { if (!map) return; const m = map; m._paint(); await pause(); if (map !== m) return; m._vis(); await pause(); if (map === m) syncPanel(); }
document.addEventListener('click', e => {
  const same = e.target.closest('a[href^="#karte/"]'); if (same && same.getAttribute('href') === location.hash && map) { closeSheet(false); const m = map; m._da.then(() => map === m && showOn(decodeURIComponent(location.hash.split('/')[1]))); return; }
  const c = s => e.target.closest(s); let b;
  if (c('[data-close]')) return closeSheet();
  if (b = c('[data-heart]')) { const [k, id] = b.dataset.heart.split('|'); return togglePlan(k, id); }
  if (b = c('[data-win]')) { togglePlan('win', b.dataset.win); b.classList.toggle('on', inPlan('win', b.dataset.win)); return; }
  if (b = c('[data-sport]')) { S.sport = b.dataset.sport; gedrueckt('[data-sport]', b); danach(() => { keep(); const x = $('.chips')?.scrollLeft; render(); if ($('.chips')) $('.chips').scrollLeft = x; $(`[data-sport="${S.sport}"]`)?.focus({ preventScroll: true }); }); return; }
  if (b = c('[data-f]')) { S[b.dataset.f] = b.dataset.v; gedrueckt(`[data-f="${b.dataset.f}"]`, b); danach(() => { if (S.tab === 'spots') return spotList(); const x = $('.city .two .chips')?.scrollLeft, y = scrollY; render(); scrollTo(0, y); if (x != null && $('.city .two .chips')) $('.city .two .chips').scrollLeft = x; }); return; }
  if (b = c('[data-tog]')) { const k = b.dataset.tog; S[k] = !S[k]; b.setAttribute('aria-pressed', String(S[k])); danach(() => { if (S.tab === 'spots') return spotList(); const y = scrollY; render(); scrollTo(0, y); }); return; }
  if (b = c('[data-step]')) return setH(S.h + +b.dataset.step);
  if (b = c('[data-day]')) { const W = cur(), i = W.t.findIndex(t => t.slice(0, 10) === b.dataset.day), w = best(W, S.reg, S.sport, b.dataset.day)[0]; S.h = w ? w.pi : i + 12; if (S.h >= 72) S.days = 7; location.hash = 'spots'; return; }
  if (b = c('[data-stp]')) { const i = +b.dataset.stp; return setStamp(i, b.getAttribute('aria-pressed') !== 'true'); }
  if (b = c('[data-goreg]')) return setReg(b.dataset.goreg);
  if (b = c('[data-lay]')) { const k = b.dataset.lay; S.lay[k] = !S.lay[k]; $$(`[data-lay="${k}"]`).forEach(q => q.setAttribute('aria-pressed', String(S.lay[k]))); danach(() => { keep(); map?._vis(); }); if (S.lay[k] && LZ[k] && map.getZoom() < LZ[k]) toast('Weiter hineinzoomen, dann erscheint die Ebene'); return; }
  if (b = c('[data-mf]')) { S.mf = b.dataset.mf; S.lay.spot = true; gedrueckt('[data-mf]', b); danach(neuMalen); return; }
  if (b = c('[data-md]')) { S.md = +b.dataset.md; gedrueckt('[data-md]', b); danach(async () => { await neuMalen(); map?._wi.set(S.lay.wind); }); return; }
  if (b = c('[data-act]')) { const a = b.dataset.act;
    if (a === 'panel') danach(shPanel);
    if (a === 'reload') { delete WX[S.reg]; refresh(true); }
    if (a === 'span') { S.days = S.days === 3 ? 7 : 3; keep(); if (S.h >= S.days * 24) S.h = nowIdx(cur()); render(); }
    if (a === 'copy') (navigator.clipboard?.writeText(planText()) ?? Promise.reject()).then(() => toast('Plan kopiert'), () => toast('Kopieren hat dieser Browser nicht erlaubt'));
    if (a === 'clear' && b.dataset.sure) { S.plan = []; store.set('fs-plan', []); render(); toast('Plan geleert'); } else if (a === 'clear') { b.dataset.sure = 1; b.textContent = 'Wirklich alles löschen?'; }
    if (a === 'hier') stampHere(); if (a === 'fotos') saveFotos(b);
    if (a === 'csvs') csv('s'); if (a === 'csvp') csv('p'); }
});
document.addEventListener('change', e => { const k = e.target.dataset?.mt; if (!k || !map) return; S[k] = e.target.checked; danach(neuMalen); });
document.addEventListener('keydown', e => { const s = $('.sheet'); if (!s) return; if (e.key === 'Escape') closeSheet(); if (e.key === 'Tab') { const f = $$('a[href],button,input,select', s).filter(x => x.offsetParent); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
$('#reg').innerHTML = DB.regions.map(r => `<option value="${r.id}">${esc(r.n)}</option>`).join(''); regUi(S.reg); $('#reg').onchange = e => setReg(e.target.value);
$('#bs').innerHTML = IC.find; $('#bs').onclick = () => { location.hash = 'suche'; }; $('#bt').onclick = () => { S.theme = { auto: 'light', light: 'dark', dark: 'auto' }[S.theme]; keep(); theme(); toast({ auto: 'Darstellung wie im System', light: 'Helle Darstellung', dark: 'Dunkle Darstellung' }[S.theme]); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme); matchMedia('(min-width:860px)').addEventListener('change', () => map && syncPanel());
/* Menüpunkt sofort umschalten, Ansicht im nächsten Schritt aufbauen */
addEventListener('hashchange', () => { const t = location.hash.slice(1).split('/')[0], a = $(`#nav a[data-t="${t}"]`); if (a) $$('#nav a').forEach(x => x === a ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); danach(route); });
/* Breite ohne Bildlaufleiste, sonst ragen die randlosen Flächen am Rechner ein paar Pixel hinaus */
const setVw = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px'); new ResizeObserver(setVw).observe(document.documentElement);
let rz, lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(rz); rz = setTimeout(() => { if (S.tab !== 'karte' && S.tab !== 'reise' && S.tab !== 'inland' && S.tab !== 'mittelmeer' && S.tab !== 'kinder' && S.tab !== 'strecke' && S.tab !== 'schoen' && !$('.sheet')) render(); }, 180); });
theme(); { const h = location.hash.slice(1).split('/')[0]; S.tab = VIEW[h] ? h : { spot: 'spots', duenung: 'spots', ort: 'stadt', route: 'stadt', tour: 'stadt', wahl: 'stadt', meer: 'heute', lesen: 'inland', nacht: 'inland', etappe: 'strecke', parkplatz: 'parken', park: 'sicher' }[h] || 'reise'; const id = location.hash.split('/')[1]; if (h === 'spot' && SPOT[id]) S.reg = SPOT[id].reg; const rid = regOfId(h, decodeURIComponent(id || '')); if (rid) S.reg = rid; regUi(S.reg); } document.body.dataset.tab = S.tab; nav(); danach(async () => { route(true); await pause(); refresh(); }, true); // erst Kopf und Menü zeigen, dann die Ansicht, dann das Wetter
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
