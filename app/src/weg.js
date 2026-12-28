/* ================= Eigener Standort und die nächsten 100 km =================
   Der Standort kommt vom Browser, nur nach Freigabe und nur solange Karte oder „Nächste 100 km“ offen ist. Er wird nirgendwohin gesendet.
   Gespeichert werden im Browser nur: Freigabe gewünscht (fs-ort) und zuletzt erreichter Strecken-Kilometer (fs-weg), um Hin- und Rückweg zu unterscheiden */
IC.ort = I('<circle cx="12" cy="12" r="6.500"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v3.500M12 18.500V22M2 12h3.500M18.500 12H22"/>');
const WEIT = 100, ABSEITS = 25;
let ortId = null, ortErst = null, wegAlt = null;
/* Ganze Route als Punktfolge mit Kilometer und Minuten ab Start, je Etappe auf die echte Straßenlänge gestreckt */
const RS = (() => { let c; return () => { if (c) return c; let k = 0, t = 0; const P = [], S0 = []; DB.strecke.et.forEach((e, n) => { const L = gline(e), l = [0]; for (let i = 1; i < L.length; i++) l.push(l[i - 1] + dist(L[i - 1][0], L[i - 1][1], L[i][0], L[i][1])); const g = l[l.length - 1] || 1; S0.push(k); L.forEach((p, i) => P.push([p[0], p[1], k + l[i] / g * e.km, t + l[i] / g * e.min, n])); k += e.km; t += e.min; }); return c = { P, S0, km: k }; }; })();
/* Nächster Punkt der Route zu einer Koordinate, wahlweise nur in einem Abschnitt oder einer Etappe */
function lot(la, lo, von = 0, bis = 1e9, et = null) {
  const P = RS().P, c = Math.cos(la * Math.PI / 180); let b = { d: 1e9 };
  for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i]; if (p[4] !== q[4] || q[2] < von || p[2] > bis || et != null && q[4] !== et) continue;
    const ax = (p[1] - lo) * c, ay = p[0] - la, dx = (q[1] - p[1]) * c, dy = q[0] - p[0], s = dx * dx + dy * dy; let f = s ? clamp(-(ax * dx + ay * dy) / s, 0, 1) : 0; const w = q[2] - p[2];
    if (w > 0) f = clamp(f, (von - p[2]) / w, (bis - p[2]) / w); const d = 111.2 * Math.hypot(ax + f * dx, ay + f * dy);
    if (d < b.d) b = { d, km: p[2] + f * w, min: p[3] + f * (q[3] - p[3]), n: q[4] }; }
  return b;
}
/* Wo auf der Route? Manche Orte liegen zweimal an der Strecke (Hin- und Rückweg): dann mehrere Kandidaten */
function wegPos() {
  if (S.wt != null) { const n = S.wt, e = DB.strecke.et[n]; return { la: e.a[0], lo: e.a[1], test: 1, d: 0, km: RS().S0[n] + .01, n, min: RS().P.find(p => p[4] === n)[3], K: [] }; }
  if (!S.me) return null; const [la, lo] = S.me, A = DB.strecke.et.map((e, n) => lot(la, lo, 0, 1e9, n)).sort((a, b) => a.d - b.d), m = A[0].d, K = [];
  if (m > ABSEITS) return { la, lo, d: m, fern: 1, K };
  A.filter(x => x.d <= Math.max(m + 2, 4)).sort((a, b) => a.km - b.km).forEach(x => { const l = K[K.length - 1]; if (l && x.km - l.km < 15) { if (x.d < l.d) K[K.length - 1] = x; } else K.push(x); });
  const w = store.get('fs-weg', null), g = w && Date.now() - w.t < 20 * 864e5 ? w.km : null, x = g == null ? K[0] : [...K].sort((a, b) => (Math.abs(a.km - g) + (a.km < g - 30 ? 400 : 0)) - (Math.abs(b.km - g) + (b.km < g - 30 ? 400 : 0)))[0];
  store.set('fs-weg', { km: Math.round(x.km), t: Date.now() }); return { la, lo, ...x, K };
}
const kT = m => m < 60 ? m + ' Min.' : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} Std.`;
const WF = { '': 'Alles', s: 'Schlafen', n: 'Natur', g: 'Städte und Sehenswertes', w: 'Surfspots', t: 'Wasser' };
/* Alles, was auf den nächsten Kilometern an oder neben der Straße liegt, nach Kilometern sortiert. Abseits der Route: Umkreis */
function wegListe(o) {
  const L = [], bis = o.fern ? 0 : Math.min(o.km + WEIT, RS().km), ets = o.fern ? [] : [...new Set(RS().P.filter(p => p[2] >= o.km && p[2] <= bis).map(p => DB.strecke.et[p[4]].i))];
  const nimm = (la, lo, g, x) => { if (Math.abs(la - o.la) > 2 || Math.abs(lo - o.lo) > 2.4) return; if (o.fern) { const d = dist(o.la, o.lo, la, lo); if (d <= WEIT) L.push({ ...x, k: d, d: 0 }); return; } const q = lot(la, lo, o.km, bis); if (q.d > g || q.km - o.km < .5 && q.d > 3 && lot(la, lo, o.km - 90, bis).km < o.km - 1) return; /* schon vorbei */ L.push({ ...x, k: q.km - o.km, min: q.min - o.min, d: q.d }); };
  const nah = (x, a, b) => x.et?.some(i => ets.includes(i)) ? a : b;
  DB.nights.forEach((x, i) => nimm(x.la, x.lo, 12, { f: 's', i: msv('nacht', x.top), n: x.n, s: plArt('b' + i), h: '#nacht/' + i, x }));
  DB.camps.forEach((x, i) => nimm(x.la, x.lo, nah(x, 32, 12), { f: 's', i: msv('camp', x.nat), n: x.n, s: esc(x.kt), h: '#platz/' + i, x }));
  DB.water.forEach((x, i) => nimm(x.la, x.lo, 6, { f: 't', i: msv('water'), n: x.n, s: 'Wasserstelle', h: '#karte/w' + i }));
  DB.spots.filter(s => !s.no && !s.dw).forEach(s => nimm(s.la, s.lo, 9, { f: 'w', i: msv('spot', 0), n: s.n, s: s.rate ? `Prone ${esc(s.rate[0].match(/^★+/)?.[0] || '')}` : 'Spot', h: '#spot/' + s.id }));
  const st = []; DB.pois.forEach(p => { const v = L.length; nimm(p.la, p.lo, p.nat ? nah(p, 32, 8) : 12, { f: p.nat ? 'n' : 'g', i: msv(p.nat ? 'natur' : p.act ? 'act' : 'poi'), n: p.n, s: p.nat ? [p.weg && esc(p.weg), 'etwa ' + durT(p.dur)].filter(Boolean).join(', ') : p.d ? mday(p.d) : esc(p.hub), h: '#ort/' + p.id, p }); if (L.length > v && !p.nat) st.push(L[L.length - 1]); });
  // Städte mit vielen Einträgen zu einer Zeile zusammenfassen
  Object.entries(st.reduce((a, x) => ((a[x.p.hub] ||= []).push(x), a), {})).filter(([, l]) => l.length > 3).forEach(([h, l]) => { const e = l.reduce((a, b) => a.d + a.k / 1e3 < b.d + b.k / 1e3 ? a : b); l.forEach(x => L.splice(L.indexOf(x), 1)); L.push({ f: 'g', i: msv('poi'), n: h, s: `${l.length} Orte und Aktivitäten`, h: '#stadt/' + encodeURIComponent(h), k: e.k, d: e.d, min: e.min }); });
  return L.sort((a, b) => a.k - b.k);
}
const wegStart = `<section class="wgo"><p>Gebt euren Standort frei, dann seht ihr der Reihe nach, was auf den nächsten ${WEIT} Kilometern kommt: Schlafplätze, Ausflüge, Städte, Spots, Wasser und Warnungen zur Straße.</p><div class="acts" style="margin-top:14px"><button class="btn main kb" data-ort="an">${IC.ort}Standort freigeben</button></div><p class="sm mute" style="margin-top:10px">Euer Standort bleibt auf diesem Gerät. Die Seite schickt ihn an niemanden, und andere Besucher sehen ihn nicht.</p></section>`;
const ortHinweis = `<section class="sm mute"><p>Euer Standort bleibt auf diesem Gerät.</p><p style="margin-top:10px"><button class="btn" data-ort="aus">Standort ausschalten</button></p></section>`;
const wegWahl = () => `<label class="wgs"><span>${S.wt != null ? 'Vorschau ab' : 'Vorschau ohne Standort'}</span><select class="sel" id="wt"><option value="">Etappe wählen</option>${DB.strecke.et.map((e, n) => `<option value="${n}" ${S.wt === n ? 'selected' : ''}>${n + 1}: ${esc(e.von)} – ${esc(e.nach)}</option>`).join('')}</select></label>`;
function vWeg() {
  const o = wegPos(), E = DB.strecke.et; let h = '';
  if (!o) h = wegStart + wegWahl();
  else if (o.fern && o.d > 150) h = `<section class="wgo"><p style="font-size:18px">Ihr seid rund <b>${tsd(Math.round(o.d / 10) * 10)} km</b> von der Route entfernt.</p><p class="mute" style="margin-top:6px">Sobald ihr in der Nähe seid, erscheint hier die Strecke vor euch. Bis dahin könnt ihr jede Etappe in der Vorschau ansehen.</p></section>` + wegWahl() + ortHinweis;
  else {
    const L = wegListe(o), f = S.wf || '', V = L.filter(x => !f || x.f === f), z = n => L.filter(x => x.f === n).length, e = !o.fern && E[o.n], bis = !o.fern && Math.min(o.km + WEIT, RS().km), et = o.fern ? [] : E.map((x, n) => [x, n, RS().S0[n] - o.km]).filter(([x, , a]) => a < WEIT && a + x.km > .5);
    h = `<p class="sub">${o.fern ? `Ihr seid rund ${Math.round(o.d)} km neben der Route. Hier steht alles im Umkreis von ${WEIT} km, Entfernung als Luftlinie.` : `Etappe ${o.n + 1}, ${esc(e.von)} – ${esc(e.nach)}. Noch ${Math.max(1, Math.round(RS().S0[o.n] + e.km - o.km))} km bis ${esc(e.nach)}.`}</p>
    ${o.K.length > 1 ? `<div class="wgk"><p class="sm"><b>Hier kommt eure Route mehrmals vorbei.</b> Welche Etappe fahrt ihr gerade?</p><div class="chips wrapc">${o.K.map(k => `<button class="chip" data-wk="${Math.round(k.km)}" aria-pressed="${k.km === o.km}">${k.n + 1}: ${esc(E[k.n].von)} – ${esc(E[k.n].nach)}</button>`).join('')}</div></div>` : ''}
    <div class="acts" style="margin-top:14px">${o.fern ? '' : `<a class="btn main kb" href="#karte/weg">${IC.karte}Auf der Karte zeigen</a>`}${o.test ? `<button class="btn" data-ort="an">${IC.ort}Meinen Standort nehmen</button>` : `<button class="btn" data-ort="neu">${IC.ort}Aktualisieren</button>`}</div>
    ${et.length ? `<section class="wgr"><h2>Straße vor euch</h2><ul class="nts">${et.map(([x, n, a]) => `<li><a href="#etappe/${n + 1}"><i class="zb${x.z}" aria-hidden="true">${n + 1}</i><span><b>${a > 0 ? `In ${Math.round(a)} km: ` : ''}${esc(x.von)} – ${esc(x.nach)}</b><small>${zTag(x.z)}</small>${x.ac ? `<small class="lg">${esc(x.ac)}</small>` : ''}</span></a></li>`).join('')}</ul>${bis >= RS().km ? '<p class="sm mute" style="margin-top:8px">Danach seid ihr am Ende der Route.</p>' : ''}</section>` : ''}
    <section class="wgl"><h2>${o.fern ? 'In eurer Nähe' : 'Das kommt unterwegs'}</h2><div class="chips wrapc" role="group" aria-label="Auswahl" style="margin:12px 0 4px">${Object.entries(WF).filter(([k]) => !k || z(k)).map(([k, v]) => `<button class="chip" data-f="wf" data-v="${k}" aria-pressed="${f === k}">${v}${k ? ` <span class="ct">${z(k)}</span>` : ''}</button>`).join('')}</div>
    ${V.length ? `<ol class="wl">${V.map(x => `<li><a href="${x.h}"><em><b>${x.k < 1 ? 'hier' : Math.round(x.k)}</b>${x.k < 1 ? '' : ' km'}${x.min >= 5 ? `<small>${kT(Math.round(x.min / 5) * 5)}</small>` : ''}</em><i aria-hidden="true">${x.i}</i><span><b>${esc(x.n)}</b><small>${x.s}${x.d >= 2 ? `, ${Math.round(x.d)} km abseits` : ''}</small></span></a>${x.x ? kKurz(x.x) : ''}</li>`).join('')}</ol>` : `<div class="empty"><h3>${L.length ? 'Davon kommt hier nichts' : 'Auf diesem Stück haben wir nichts eingetragen'}</h3></div>`}</section>
    <section class="sm mute">${o.fern ? '' : `<p>Kilometer und Fahrzeit gelten ab ${o.test ? 'dem Start der Etappe' : 'eurem Standort'} auf der geplanten Route und sind gerundet. „Abseits“ ist die Luftlinie zur Straße.</p>`}</section>${o.test ? '' : ortHinweis}${wegWahl()}`;
  }
  M.innerHTML = `<div class="pg st wg"><h1>Nächste ${WEIT} km</h1>${h}</div>`; wegAlt = o && [o.la, o.lo];
  $('#wt').onchange = ev => { S.wt = ev.target.value === '' ? null : +ev.target.value; vWeg(); scrollTo(0, 0); };
}
/* ---- Standort: an, aus, auf der Karte ---- */
const ortZiel = () => S.tab === 'karte' || S.tab === 'weg';
function ortStop() { if (ortId != null) navigator.geolocation.clearWatch(ortId); ortId = null; }
function ortStart(cb) {
  if (!navigator.geolocation) return toast('Dieser Browser kennt euren Standort nicht'); if (cb) ortErst = cb; if (ortId != null) { if (S.me && ortErst) { ortErst(); ortErst = null; } return; }
  ortId = navigator.geolocation.watchPosition(p => {
    S.me = [p.coords.latitude, p.coords.longitude]; S.mea = p.coords.accuracy; store.set('fs-ort', 1); meMark(); if (ortErst) { ortErst(); ortErst = null; }
    else if (S.tab === 'weg' && S.wt == null && !$('.sheet') && document.activeElement?.id !== 'wt' && (!wegAlt || dist(...wegAlt, ...S.me) > 1)) vWeg();
  }, e => { const neu = ortErst; ortErst = null; if (e.code === 1) { ortStop(); store.set('fs-ort', 0); } if (neu) toast(e.code === 1 ? 'Standort nicht freigegeben. Erlaubt ihn in den Einstellungen des Browsers.' : 'Standort gerade nicht zu finden. Unter freiem Himmel noch einmal versuchen.'); }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
}
/* Nach jedem Ansichtswechsel: nur auf Karte und „Nächste 100 km“ mitlaufen, und nur wenn schon einmal freigegeben */
function ortAuto() { if (!ortZiel()) return ortStop(); if (store.get('fs-ort', 0) && ortId == null) ortStart(); }
function ortAus() { ortStop(); S.me = null; store.set('fs-ort', 0); store.set('fs-weg', null); if (map?._me) { map.removeLayer(map._me); map._me = null; } toast('Standort ausgeschaltet'); if (S.tab === 'weg') vWeg(); if (map) $('.obtn')?.setAttribute('aria-pressed', 'false'); }
function meMark() {
  if (!map || !S.me) return; if (map._me) map.removeLayer(map._me);
  map._me = L.layerGroup([L.circle(S.me, { radius: Math.min(S.mea || 0, 5000), color: '#1769E0', weight: 1, fillColor: '#1769E0', fillOpacity: .12, interactive: false }), L.marker(S.me, { icon: L.divIcon({ className: 'mkw', html: '<div class="ich"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }), title: 'Euer Standort', zIndexOffset: 2000 }).bindPopup(`<h3>Ihr seid hier</h3><p>${S.mea ? `Auf etwa ${S.mea < 1000 ? Math.max(5, Math.round(S.mea / 5) * 5) + ' m' : Math.round(S.mea / 1000) + ' km'} genau.` : ''}</p><p><a href="#weg">Nächste ${WEIT} km</a></p>`)]).addTo(map);
  $('.obtn')?.setAttribute('aria-pressed', 'true');
}
function ortKnopf() {
  const C = new L.Control({ position: 'bottomright' }); C.onAdd = () => { const d = L.DomUtil.create('div', 'leaflet-bar'); d.innerHTML = `<button type="button" class="obtn" aria-pressed="false" aria-label="Meinen Standort zeigen" title="Meinen Standort zeigen">${IC.ort}</button>`; L.DomEvent.disableClickPropagation(d); d.firstChild.onclick = zuMir; return d; }; C.addTo(map); meMark();
}
const zuMir = () => ortStart(() => { if (!map) return; meMark(); map.setView(S.me, Math.max(map.getZoom(), 11), { animate: false }); map._vis(); });
/* Karte: die Strecke vor euch hervorgehoben */
function wegKarte(box) {
  const o = wegPos(); if (!o || o.fern) { toast(o ? 'Ihr seid gerade nicht an der Route' : 'Gebt zuerst euren Standort frei'); return location.hash = 'weg'; }
  S.lay = { ...S.lay, spot: true, poi: true, act: true, water: true }; const P = RS().P.filter(p => p[2] >= o.km && p[2] <= o.km + WEIT).map(p => [p[0], p[1]]); box([...P, [o.la, o.lo]]); if (map._em) map.removeLayer(map._em);
  map._em = L.polyline(P, { color: '#1769E0', weight: 13, opacity: .38, interactive: false }).addTo(map); map._em.bringToBack(); meMark();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ort],[data-wk]'); if (!b) return; if (b.dataset.wk) { store.set('fs-weg', { km: +b.dataset.wk, t: Date.now() }); return vWeg(); }
  const k = b.dataset.ort; if (k === 'aus') return ortAus(); if (k === 'karte') { closeSheet(false); return zuMir(); } S.wt = null; if (k === 'neu') ortStop(); toast('Standort wird gesucht'); ortStart(() => { $('.toast')?.remove(); if (S.tab === 'weg') vWeg(); else location.hash = 'weg'; }); });
