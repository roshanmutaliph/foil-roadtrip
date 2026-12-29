/* ================= Fahrstrecke: Etappen mit Kilometern, Fahrzeit, Straßenlage und Schlafplatz =================
   Inhalte: strecke.py. Etappen heißen #etappe/1 … und #karte/et0 …, Alternativen folgen am Ende der Liste */
const etAll = [...DB.strecke.et, ...DB.strecke.alt], ZL = ['', 'Gut ausgebaut', 'Kurvig oder schmal', 'Vorher nachfragen'], ZC = ['', '#1B8564', '#D89010', '#C83227'];
const etKm = L => L.reduce((n, e) => n + e.km, 0), tsd = n => n.toLocaleString('de-DE');
const etT = m => { const h = Math.floor(m / 60), r = m % 60; return [h && `${h} Std.`, r && `${r} Min.`].filter(Boolean).join(' '); };
const etNr = n => n < DB.strecke.et.length ? String(n + 1) : 'Alternative';
const etP = k => k[0] === 'b' ? DB.nights[+k.slice(1)] : DB.camps[+k.slice(1)];
const etHref = k => k[0] === 'b' ? '#nacht/' + k.slice(1) : '#platz/' + k.slice(1);
function gline(e) { if (e._p) return e._p; const s = e.g, P = []; let i = 0, a = 0, o = 0; const rd = () => { let r = 0, h = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << h; h += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < s.length) { a += rd(); o += rd(); P.push([a / 1e5, o / 1e5]); } return e._p = P; }
const etNav = e => `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${e.a}&destination=${e.b}${e.via ? '&waypoints=' + e.via.map(v => v.join('%2C')).join('%7C') : ''}`;
const zTag = z => `<span class="zk zl${z}">${ZL[z]}</span>`;
function vStrecke(id) {
  const E = DB.strecke.et, row = (e, n) => { const p = e.nk && etP(e.nk[0]); return `<li><a href="#etappe/${n + 1}"><i class="zb${e.z}">${n < E.length ? n + 1 : '+'}</i><span><b>${esc(e.von)} – ${esc(e.nach)}</b><small>${zTag(e.z)}${p ? `<span class="nn">${esc(p.n)}</span>` : ''}</small></span><em>${e.km} km<small>${etT(e.min)}</small></em></a></li>`; };
  M.innerHTML = `<div class="pg st"><h1>Etappen und Kilometer</h1><p class="sub">${tsd(etKm(E))} km auf echten Straßen, davon ${tsd(etKm(E.filter(e => /^[ic]/.test(e.i))))} km in Marokko. Reine Fahrzeit rund ${Math.round(E.reduce((n, e) => n + e.min, 0) / 60)} Stunden, ohne Pausen.</p>
  <div class="acts" style="margin-top:16px"><a class="btn main" href="#karte/strecke">${IC.karte}Ganze Route auf der Karte</a><a class="btn" href="#natur">${IC.natur}Natur am Weg</a><a class="btn" href="#schoen">${IC.schoen}Sehenswerte Strecken</a><a class="btn" href="#sicher">${IC.schild}Sicher parken</a></div>
  ${teile(DB.strecke.teile.map(t => { const L = E.map((e, n) => [e, n]).filter(([e]) => e.i[0] === t.k), k = etKm(L.map(x => x[0])); return `<section id="st-${t.k}"><div class="sth"><h2>${esc(t.n)}</h2><p><b>${tsd(k)} km</b>, ${L.length} Etappen</p></div><p class="mute">${esc(t.t)}</p><div class="bar" aria-hidden="true">${L.map(([e]) => `<i class="zb${e.z}" style="flex:${e.km}"></i>`).join('')}</div><ul class="etl">${L.map(([e, n]) => row(e, n)).join('')}</ul></section>`; }), 1)}
  <section><div class="sth"><h2>Andere Wege</h2></div><p class="mute">Nicht in der Summe enthalten, auf der Karte gestrichelt.</p><ul class="etl">${DB.strecke.alt.map((e, n) => row(e, E.length + n)).join('')}</ul></section>
  <section class="sm mute"><p>Linien, Kilometer und Zeiten: OSRM mit Daten von OpenStreetMap, 27. und 29.12.2026, plus 10 Prozent Zeit für den Camper. Die Straßenlage ist eine Einschätzung aus Reiseberichten und Meldungen. Straßennummern können vor Ort anders beschildert sein. <a href="#methode">Quellen und Methode</a></p></section></div>`;
  if (id) rest(); if (id) $('#st-' + id)?.scrollIntoView({ behavior: 'instant' });
}
function shEtappe(id) {
  const n = parseInt(id) - 1, e = etAll[n]; if (!e) return closeSheet(); const N = DB.strecke.et.length, gm = `https://www.google.com/maps/search/camping/@${e.b[0]},${e.b[1]},12z`, co = `${e.b[0].toFixed(5)}, ${e.b[1].toFixed(5)}`;
  const wo = DB.pois.filter(p => p.et?.includes(e.i)), wa = wo.filter(p => p.nat), wk = wo.filter(p => !p.nat && p.kt), ws = wo.filter(p => !p.nat && !p.kt), sn = NAT.s.filter(x => x[1].includes(e.i) && !e.nk?.includes(x[0]));
  const aw = etAll.findIndex((x, j) => j >= N && x.von === e.von && x.nach === e.nach), sw = DB.schoen.s.map((s, i) => [s, i]).filter(([s]) => s.fo && s.et === e.i);
  sheet(`${esc(e.von)} – ${esc(e.nach)}`, `${n < N ? 'Etappe ' + (n + 1) + ' von ' + N : 'Anderer Weg'}`, `<section style="border:0;padding-top:4px"><div class="etz"><p><b>${e.km} km</b><small>Strecke</small></p><p><b>${etT(e.min)}</b><small>reine Fahrzeit</small></p></div>
   <dl class="kv" style="margin-top:14px"><dt>Weg</dt><dd>${esc(e.st)}</dd><dt>Straße</dt><dd>${zTag(e.z)}<br>${esc(e.zu)}</dd></dl>${e.ac ? `<p class="note" style="margin-top:14px"><span><b>Achtung:</b> ${esc(e.ac)}</span></p>` : ''}${e.tl ? `<p style="margin-top:14px">${esc(e.tl)}</p>` : ''}
   <div class="acts" style="margin-top:16px"><a class="btn" href="#karte/et${n}">Auf der Karte zeigen</a><a class="btn" href="${etNav(e)}" target="_blank" rel="noopener">Navigation in Google Maps</a>${aw >= N && n < N ? `<a class="btn" href="#etappe/${aw + 1}">Ausweichroute</a>` : ''}</div></section>
   ${sw.map(([s, i]) => `<section><h3>Bilder: ${esc(s.n)}</h3>${swBild(s)}<div class="acts" style="margin-top:12px"><a class="btn" href="#schoen/${i + 1}">Alles zu dieser Strecke</a></div></section>`).join('')}
   ${e.nk ? `<section><h3>Schlafen am Ziel</h3><ul class="nts">${e.nk.map(k => plRow(k)).join('')}</ul><div class="acts" style="margin-top:12px"><button class="btn" id="koo">Koordinaten kopieren</button><a class="btn" href="${gm}" target="_blank" rel="noopener">Weitere Plätze suchen</a></div><p class="sm mute" style="margin-top:10px">Zielpunkt: ${co}. Damit findet ihr die Gegend auch in eurer Stellplatz-App.</p></section>` : ''}
   ${sn.length ? `<section><h3>Schlafen in der Natur</h3><ul class="nts">${sn.map(x => plRow(x[0], 1)).join('')}</ul></section>` : ''}
   ${wa.length ? `<section class="city"><h3>Ausflüge in die Natur</h3><ul class="list">${wa.map(poiRow).join('')}</ul></section>` : ''}
   ${ws.length ? `<section class="city"><h3>Unterwegs ansehen</h3><ul class="list">${ws.map(poiRow).join('')}</ul></section>` : ''}${wk.length ? `<section class="city"><h3>Zum Austoben</h3><ul class="list">${wk.map(poiRow).join('')}</ul></section>` : ''}
   ${e.q ? `<section><h3>Quellen zur Straße</h3><ul class="srcs">${e.q.map(q => `<li>${ext(q[1], q[0])}</li>`).join('')}</ul></section>` : ''}
   ${n < N ? `<section class="acts">${n ? `<a class="btn" href="#etappe/${n}">Etappe ${n}</a>` : ''}${n < N - 1 ? `<a class="btn" href="#etappe/${n + 2}">Etappe ${n + 2}</a>` : ''}<a class="btn" href="#strecke">Alle Etappen</a></section>` : ''}`, 'ln');
  $('.sheet').scrollTop = 0; const b = $('#koo'); if (b) b.onclick = async () => { try { await navigator.clipboard.writeText(co); toast('Koordinaten kopiert'); } catch (x) { toast(co); } };
}
/* Routenansicht: nur Strecke und Schlafplätze, die vorherige Auswahl der Ebenen kommt danach zurück */
function nurPark() { S.layAlt ||= S.lay; S.lay = { fahr: true, park: true }; }
function nurWeg() { S.layAlt ||= S.lay; S.lay = { fahr: true, schoen: true, nacht: true, camp: true, natur: true }; }
function wieder() { if (S.layAlt) { S.lay = S.layAlt; S.layAlt = null; } }
/* Linien auf der Karte: weißer Rand, Farbe nach Straßenlage, breite unsichtbare Linie zum Antippen */
function fahrLayer(PO) {
  map._fl = L.layerGroup(); etAll.forEach((e, n) => { const P = gline(e), alt = n >= DB.strecke.et.length, p = e.nk && etP(e.nk[0]);
    if (!alt) L.polyline(P, { color: '#fff', weight: 8, opacity: .9, interactive: false }).addTo(G.fahr);
    L.polyline(P, { color: ZC[e.z], weight: alt ? 3 : 4.5, opacity: alt ? .75 : 1, dashArray: alt ? '3 8' : null, interactive: false }).addTo(G.fahr);
    L.polyline(P, { weight: 24, opacity: 0 }).bindPopup(`<h3 class="ln">${esc(e.von)} – ${esc(e.nach)}</h3><p><b>${e.km} km, ${etT(e.min)}</b></p><p>${zTag(e.z)}</p><p>${esc(e.zu)}</p>${p ? `<p class="sm"><b>Schlafen:</b> ${esc(p.n)}</p>` : ''}<p><a href="#etappe/${n + 1}">Alle Details</a></p>`, PO).addTo(G.fahr);
    if (!alt) symbolAn(...P[Math.floor(P.length / 2)], schild(`${n + 1} · ${e.km} km`, 28 + 6 * `${n + 1}${e.km} km`.length, 23, { r: 11, ln: 2, bg: '#fff', fg: '#0E2A3B', rand: ZC[e.z] }), { interactive: false }).addTo(map._fl); });
}
function fahrMark(n) { if (map._em) map.removeLayer(map._em); map._em = L.polyline(gline(etAll[n]), { color: '#0E2A3B', weight: 13, opacity: .32, interactive: false }).addTo(map); map._em.bringToBack(); }
