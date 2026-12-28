
/* ================= Parken mit dem Camper =================
   Zu jeder Sehenswürdigkeit ein Tagesparkplatz für 6 m Länge und 2,80 m Höhe, zuerst zu Fuß (bis 30 Minuten), sonst mit dem Rad. Inhalte und Einstufung: parken.py */
IC.park = I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 17V8h3.200a2.700 2.700 0 0 1 0 5.400H10"/>');
const PKS = { 3: 'Bewacht, Tag und Nacht', 2: 'Tagsüber mit Aufsicht', 1: 'Ohne Aufsicht', 0: 'Meiden' };
const PKH = h => h > 0 ? 'Camper oder Transporter standen hier laut Gästen.' : h < 0 ? 'Halle: Durchfahrtshöhe vor der Einfahrt erfragen.' : 'Offener Platz, keine Höhengrenze gefunden, aber auch nicht bestätigt.';
const pkI = l => `<i class="pks p${l}" aria-hidden="true">P</i>`; // l: gemeinsame Stufe A bis D aus sicher.py
const pkT = o => `${o[1]} Min. ${o[2] === 'f' ? 'zu Fuß' : 'mit dem Rad'}${o[3] ? ', ' + esc(o[3]) : ''}`;
const pkHref = k => DB.pk[k].u || '#parkplatz/' + k;
const pkRow = (o, x = DB.pk[o[0]]) => `<li class="nt"><a href="${pkHref(o[0])}">${plMini(x)}<span><b>${esc(x.n)}</b>${sg(x.l)}<small class="lg">${pkT(o)}</small><small>${PKS[x.s]}${x.pr ? ' · ' + esc(x.pr) : ''}</small></span></a><a class="kl" href="${esc(x.g)}" target="_blank" rel="noopener" aria-label="${esc(x.n)} in Google Maps">Karte</a></li>`;
const pkFuss = p => p.pk.some(o => o[2] === 'f');
/* Auf dem Blatt eines Ortes */
function pkBlock(p) {
  if (!p.pk) return ''; const f = pkFuss(p);
  return `<section class="pkb"><h3>Parken mit dem Camper</h3>${p.pkt ? `<p style="margin-top:6px">${esc(p.pkt)}</p>` : p.pk.length && !f ? '<p style="margin-top:6px">In 30 Minuten Fußweg haben wir keinen Platz gefunden, den wir für 6 m und 2,80 m empfehlen. Ab hier geht es mit dem Rad oder Taxi weiter.</p>' : ''}
  ${p.pk.length ? `${p.pkt ? '<h3 class="grp">Nächste Plätze</h3>' : ''}<ul class="nts">${p.pk.map(o => pkRow(o)).join('')}</ul>` : ''}
  ${p.pkn ? `<p class="note stop" style="margin-top:12px"><span><b>Nicht hier parken:</b> ${p.pkn.map(k => `<a href="${pkHref(k)}">${esc(DB.pk[k].n)}</a>`).join(', ')}</span></p>` : ''}
  <p class="sm mute" style="margin-top:10px">Wege geschätzt aus der Luftlinie mal 1,3. Radwege haben wir nicht geprüft. <a href="#sicher/stufen">So haben wir eingestuft</a></p></section>`;
}
const pkPop = p => { const o = p.pk?.[0]; return o ? `<p class="sm"><b>Parken:</b> <a href="${pkHref(o[0])}">${esc(DB.pk[o[0]].n)}</a>, ${pkT(o)}</p>` : ''; };
/* Ein Parkplatz */
function shPark(k) {
  const x = DB.pk[k]; if (!x) return closeSheet(); const L = DB.pois.map(p => [p, p.pk?.find(o => o[0] === k)]).filter(a => a[1]).sort((a, b) => a[1][1] - b[1][1]);
  sheet(esc(x.n), esc(x.hub), `${plBild(x)}<section style="border:0;padding-top:14px"><p>${sg(x.l)}</p><p style="margin-top:8px"><b>${PKS[x.s]}</b></p>${x.t ? `<p style="font-size:18px;margin-top:10px">${esc(x.t)}</p>` : ''}${x.w ? `<p class="note${x.s ? '' : ' stop'}" style="margin-top:14px"><span><b>Achtung:</b> ${esc(x.w)}</span></p>` : ''}
  <dl class="kv" style="margin-top:16px">${x.pr ? `<dt>Kosten</dt><dd>${esc(x.pr)}</dd>` : ''}<dt>Größe</dt><dd>${PKH(x.h)}</dd>${x.no ? `<dt>Bewertung</dt><dd>${esc(x.no)}</dd>` : ''}<dt>Koordinaten</dt><dd>${x.la.toFixed(5)}, ${x.lo.toFixed(5)}${x.ung ? ' <span class="mute sm">(ungefähr)</span>' : ''}</dd></dl>
  <div class="acts" style="margin-top:16px">${x.s ? `<a class="btn main kb" href="https://www.google.com/maps/dir/?api=1&destination=${x.la},${x.lo}" target="_blank" rel="noopener">Hinfahren</a>` : ''}<a class="btn" href="${esc(x.g)}" target="_blank" rel="noopener">${/place_id/.test(x.g) ? 'Bewertungen bei Google' : 'In Google Maps öffnen'}</a>${x.p4 ? `<a class="btn" href="https://park4night.com/de/place/${x.p4}" target="_blank" rel="noopener">5 neueste Kommentare lesen</a>` : ''}</div><p class="sm mute" style="margin-top:12px">Stand ${DB.pkk.stand}, aus Rezensionen zusammengefasst. Wir haben dort niemanden angerufen.</p></section>
  ${x.s && L.length ? `<section class="city"><h3>Von hier aus</h3><ul class="sto">${L.map(([p, o]) => `<li><a href="#ort/${p.id}">${thumb(fPoi(p) || fHub(p.hub), 'mini')}<span><b>${esc(p.n)}</b><small>${pkT(o)}</small></span></a></li>`).join('')}</ul></section>` : ''}`, 'ln');
}
/* Karte: alle Plätze in der Ebene „Parkplätze“, Farbe nach Stufe. Schon eingetragene Parkplätze nicht doppelt */
function pkLayer(add) {
  Object.entries(DB.pk).filter(([, x]) => !x.u && !DB.parking.some(c => dist(c.la, c.lo, x.la, x.lo) < .08)).forEach(([k, x]) => add('park', 'park', x.la, x.lo, `<h3 class="ln">${esc(x.n)}</h3><p>${sg(x.l)}</p><p><b>${PKS[x.s]}</b></p>${x.t ? `<p>${esc(x.t)}</p>` : ''}${x.w ? `<p class="sm">${esc(x.w)}</p>` : ''}<p><a href="#parkplatz/${k}">Details</a> ${ext(x.g, 'Google Maps')}</p>`, x.n, 'pk_' + k, 24).setIcon(schild('P', 24, 24, { fs: 13, bg: { A: '#1F7457', B: '#2365A8', C: '#8E5403', D: '#B2271D' }[x.l] || '#5E7480' })).setZIndexOffset(-400));
}
/* Übersicht: alle Orte nach Region und Stadt */
const PF = { '': 'Alle Orte', b: 'Bewacht oder mit Aufsicht', r: 'Nur mit dem Rad', o: 'Ohne Aufsicht oder offen' };
const pkIn = (p, f) => !f || (f === 'b' ? p.pk.some(o => o[2] === 'f' && DB.pk[o[0]].s > 1) : f === 'r' ? p.pk.length && !pkFuss(p) : !!p.pkt || !p.pk.some(o => DB.pk[o[0]].s > 1));
function vParken(id) {
  const f = S.pf || '', A = DB.pois.filter(p => p.pk), K = DB.pkk, li = l => `<ul class="hint">${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`, RG = DB.regions.filter(r => A.some(p => p.reg === r.id));
  const zeile = p => { const o = p.pk[0], x = o && DB.pk[o[0]]; return `<li class="nt"><a href="#ort/${p.id}">${x ? pkI(x.l) : '<i class="pks sx" aria-hidden="true">?</i>'}<span><b>${esc(p.n)}</b>${x ? `<small class="lg">${esc(x.n)}, ${pkT(o)}</small><small>${esc(DB.stufen[x.l][0])}: ${PKS[x.s]}</small>` : '<small class="lg">Kein geprüfter Platz, siehe Tipp</small>'}</span></a>${x ? `<a class="kl" href="${pkHref(o[0])}" aria-label="Parkplatz ${esc(x.n)}">Platz</a>` : ''}</li>`; };
  M.innerHTML = `<div class="pg st city pkv">${pkTabs(0)}<h1>Parken mit dem Camper</h1><p class="sub">Für ${A.length} Orte der beste Tagesparkplatz, den wir für 6 m Länge und 2,80 m Höhe gefunden haben: bei ${A.filter(pkFuss).length} zu Fuß in höchstens 30 Minuten, sonst mit dem Rad. Bei ${A.filter(p => !p.pk.length).length} Orten steht stattdessen ein Tipp.</p>
  <ul class="pkz">${Object.entries(DB.stufen).map(([l, v]) => `<li>${pkI(l)}<span>${esc(v[0])}</span></li>`).join('')}</ul>
  <details class="pkd"><summary>Daran erkennt ihr einen sicheren Platz</summary><h3 class="grp">Gute Zeichen</h3>${li(K.gut)}<h3 class="grp">Besser weiterfahren</h3>${li(K.weg)}<h3 class="grp">Beim Abstellen</h3>${li(K.tun)}<p class="sm mute" style="margin-top:12px">Unsere Auswahl, gestützt auf ${K.src.map(x => ext(x[1], x[0])).join(', ')} und die Rezensionen der Plätze.</p></details>
  <div class="chips wrapc" role="group" aria-label="Auswahl" style="margin-top:16px">${Object.entries(PF).map(([k, v]) => `<button class="chip" data-f="pf" data-v="${k}" aria-pressed="${f === k}">${v} <span class="ct">${A.filter(p => pkIn(p, k)).length}</span></button>`).join('')}</div>
  ${teile(RG.map(r => { const l = A.filter(p => p.reg === r.id && pkIn(p, f)), H = [...new Set(l.map(p => p.hub))]; return l.length ? `<section><h2>${esc(r.n)}</h2>${H.map(h => `<h3 class="grp" id="pk-${esc(h.replace(/\W/g, '_'))}">${esc(h)}</h3><ul class="nts">${l.filter(p => p.hub === h).map(zeile).join('')}</ul>`).join('')}</section>` : ''; }).filter(Boolean), 1)}
  <section class="sm mute"><p>Grundlage sind Rezensionen bei Google und Park4Night, Stand ${K.stand}. Wir haben keinen Platz besucht oder angerufen. Eine Einstufung ist keine Garantie: Schaut vor Ort nach Balken und Schildern.</p></section></div>`;
  if (id) rest(); if (id) document.getElementById('pk-' + id.replace(/\W/g, '_'))?.scrollIntoView({ behavior: 'instant' });
}
