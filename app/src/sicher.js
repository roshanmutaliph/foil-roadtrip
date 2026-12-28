/* ================= Sicher parken in Marokko und Bilder der Plätze =================
   Inhalte: sicher.py. Stufen: DB.stufen. Fotos: FO.pl (Name des Platzes), sonst Luftbild der genauen Stelle */
IC.schild = I('<path d="M12 2.500 4 5.500v6c0 5 3.400 8.400 8 10 4.600-1.600 8-5 8-10v-6Z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>');
const sg = s => `<span class="sg s${s}">${esc(DB.stufen[s][0])}</span>`;
/* Luftbild: Kacheln um die Position. Fehlt die feine Stufe, wird die nächstgröbere geladen */
const LUFT_N = 'Luftbild: <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics';
function luftK(la, lo, z, cl = '') { // nur Kacheln laden, die im Ausschnitt liegen
  const n = 2 ** z, r = la * Math.PI / 180, X = (lo + 180) / 360 * n, Y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n, bx = Math.floor(X), by = Math.floor(Y), k = Math.min(1.5, innerWidth / 512), [rx, ry] = /mini/.test(cl) ? [.27, .27] : /pop/.test(cl) ? [.7, .3] : [k, k * .66], ab = (v, r) => Math.floor(v - r), bis = (v, r) => Math.floor(v + r); let h = '';
  for (let j = ab(Y, ry) - by; j <= bis(Y, ry) - by; j++) for (let i = ab(X, rx) - bx; i <= bis(X, rx) - bx; i++) h += `<img src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${by + j}/${bx + i}?blankTile=false" alt="" loading="lazy" decoding="async" style="left:calc(50% + ${((bx + i - X) * 256).toFixed(1)}px);top:calc(50% + ${((by + j - Y) * 256).toFixed(1)}px)">`;
  return h;
}
const luft = (x, cl = '', nah = 18) => `<figure class="luft ${cl}" data-p="${x.la},${x.lo},${nah}" role="img" aria-label="Luftbild von ${esc(x.n)}"><div>${luftK(x.la, x.lo, nah, cl)}</div><i aria-hidden="true"></i>${/mini/.test(cl) ? '' : `<figcaption>${LUFT_N}</figcaption>`}</figure>`;
document.addEventListener('error', e => { const i = e.target, f = i.tagName === 'IMG' && i.closest('.luft'); if (!f) return; const [a, o, z] = f.dataset.p.split(',').map(Number), t = +(/tile\/(\d+)\//.exec(i.src) || [])[1]; if (t !== z) return; if (z <= 15) { f.classList.add('leer'); return; } f.dataset.p = `${a},${o},${z - 1}`; f.firstElementChild.innerHTML = luftK(a, o, z - 1, f.className); }, true);
const fPl = x => FO.pl[x.n];
/* Kopf eines Platzes: Foto aus der Nähe, darunter das Luftbild. Ohne Foto nur das Luftbild */
const plBild = x => (fPl(x) ? `${foto(fPl(x), 'kopf', '(min-width:860px) 620px, 100vw', 1)}` : '') + luft(x, 'kopf') + `<p class="sm mute lt">${fPl(x) ? 'Oben ein Foto aus der Nähe, darunter der Platz von oben. ' : 'Der Platz von oben, ein freies Foto gibt es noch nicht. '}<a href="${esc(x.g)}" target="_blank" rel="noopener">Fotos von Gästen bei Google</a></p>`;
const plMini = x => fPl(x) ? thumb(fPl(x), 'mini') : luft(x, 'mini', 17);
/* Gehört ein Schlaf- oder Stellplatz zu einem eingestuften Parkplatz? */
const pkZu = x => DB.parking.findIndex(p => p.n === x.n || dist(p.la, p.lo, x.la, x.lo) < .08);
const siBlock = x => { const i = pkZu(x), p = DB.parking[i]; return p ? `<section><h3>Wie sicher ist es hier?</h3><p style="margin-top:8px">${sg(p.s)}</p><p style="margin-top:8px">${esc(p.gr)}</p><div class="acts" style="margin-top:12px"><a class="btn" href="#park/k${i}">Alles zur Sicherheit</a></div></section>` : ''; };
const pkWeg = d => d < .95 ? `${Math.max(50, Math.round(d * 1.3 * 20) * 50)} m zu Fuß` : `${kmT(d)} Luftlinie`;
const siRow = (x, i, d, ort = 1) => `<li class="pk"><a href="#park/k${i}">${plMini(x)}<span><b>${esc(x.n)}</b>${sg(x.s)}<small>${[ort && esc(x.hub), d != null && pkWeg(d), !/nicht angegeben|erfragen/.test(x.f[0][1]) && esc(x.f[0][1])].filter(Boolean).join(', ')}</small></span></a></li>`;
const PKF = { '': ['Alle', () => 1], n: ['Für die Nacht', x => x.s < 'C'], A: ['Nur sehr gute', x => x.s === 'A'], D: ['Meiden', x => x.s === 'D'] };
function vSicher(id) {
  const f = S.pkf || '', P = DB.parking.map((x, i) => [x, i]), L = P.filter(([x]) => PKF[f][1](x)), H = DB.pkorte.filter(h => L.some(([x]) => x.hub === h));
  M.innerHTML = `<div class="pg st pa">${pkTabs(1)}<h1>Sicher parken in Marokko</h1><p class="sub">${P.length} Plätze an Städten und Sehenswürdigkeiten, eingestuft nach Bewachung und Erfahrungsberichten.</p>
  <div class="chips wrapc" role="group" aria-label="Auswahl" style="margin-top:16px">${Object.entries(PKF).map(([k, v]) => `<button class="chip" data-f="pkf" data-v="${k}" aria-pressed="${f === k}">${v[0]} <span class="ct">${P.filter(([x]) => v[1](x)).length}</span></button>`).join('')}</div>
  <div class="acts" style="margin-top:12px"><a class="btn" href="#karte/parken">${IC.karte}Alle auf der Karte</a></div>
  ${teile(H.map(h => `<section id="pa-${esc(h)}"><h2>${esc(h)}</h2><ul class="sto">${L.filter(([x]) => x.hub === h).sort((a, b) => a[0].s.localeCompare(b[0].s)).map(([x, i]) => siRow(x, i, null, 0)).join('')}</ul></section>`), 3)}
  <section id="pa-stufen"><h2>So haben wir eingestuft</h2><dl class="tps">${Object.entries(DB.stufen).map(([k, v]) => `<div><dt>${sg(k)}</dt><dd>${esc(v[1])}</dd></div>`).join('')}</dl></section>
  <section><h2>Worauf es ankommt</h2><dl class="tps">${DB.pkregeln.map(t => `<div><dt>${esc(t[0])}</dt><dd>${esc(t[1])}${t[2].length ? ` <span class="sm mute">Quelle: ${t[2].map(q => ext(q[1], q[0])).join(', ')}</span>` : ''}</dd></div>`).join('')}</dl></section>
  <section class="sm mute"><p>Stand 28.12.2026. Grundlage sind Google-Rezensionen, Kommentare auf Park4Night, Foren und Reiseblogs. Wir waren nicht dort und haben niemanden angerufen. Die Stufe ist unsere Einschätzung und keine Garantie: Wächter wechseln, und für manche Plätze gibt es nur wenige Berichte.</p></section></div>`;
  if (id) rest(); if (id) document.getElementById('pa-' + id)?.scrollIntoView({ behavior: 'instant' });
}
function shSicher(id) {
  const i = +String(id).replace('k', ''), x = DB.parking[i]; if (!x) return closeSheet();
  const nah = DB.pois.filter(p => !p.nat).map(p => [p, dist(x.la, x.lo, p.la, p.lo)]).filter(a => a[1] < 3).sort((a, b) => a[1] - b[1]).slice(0, 5), alt = x.s < 'C' ? [] : DB.parking.map((p, k) => [p, k, dist(x.la, x.lo, p.la, p.lo)]).filter(a => a[0].s < 'C' && a[2] < 6).sort((a, b) => a[0].s.localeCompare(b[0].s) || a[2] - b[2]).slice(0, 2);
  sheet(esc(x.n), esc(x.hub), `${plBild(x)}<section style="border:0;padding-top:14px"><p>${sg(x.s)}</p><p style="font-size:18px;margin-top:10px">${esc(x.gr)}</p>${x.w ? `<p class="note" style="margin-top:14px"><span><b>Achtung:</b> ${esc(x.w)}</span></p>` : ''}<p style="margin-top:14px">${esc(x.t)}</p>
   <dl class="kv" style="margin-top:16px">${x.f.map(f => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}${x.h != null ? `<dt>Größe</dt><dd>${PKH(x.h)}</dd>` : ''}<dt>Koordinaten</dt><dd>${x.la.toFixed(5)}, ${x.lo.toFixed(5)}</dd></dl>
   <div class="acts" style="margin-top:16px"><a class="btn" href="${esc(x.g)}" target="_blank" rel="noopener">In Google Maps öffnen</a><a class="btn" href="#karte/k${i}">Auf der Karte zeigen</a></div></section>
   <section><h3>Erfahrungsberichte</h3>${x.er ? `<p style="margin-top:6px">${esc(x.er)}</p>` : '<p class="mute" style="margin-top:6px">Zu diesem Platz haben wir keine weiteren Einzelberichte ausgewertet.</p>'}<p class="sm mute" style="margin-top:6px">Unsere Zusammenfassung vom 28.12.2026.</p><div class="acts" style="margin-top:12px">${kBtn(x)}${x.q.map(q => `<a class="btn" href="${esc(q[1])}" target="_blank" rel="noopener">${esc(q[0])}</a>`).join('')}</div></section>
   ${alt.length ? `<section><h3>Sicherer in der Nähe</h3><ul class="sto">${alt.map(([p, k, d]) => siRow(p, k, d)).join('')}</ul></section>` : ''}
   ${nah.length ? `<section class="city"><h3>Von hier aus</h3><ul class="sto">${nah.map(([p, d]) => `<li><a href="#ort/${p.id}">${thumb(fPoi(p) || fHub(p.hub), 'mini')}<span><b>${esc(p.n)}</b><small>${pkWeg(d)}</small></span></a></li>`).join('')}</ul></section>` : ''}
   <section class="acts"><a class="btn" href="#sicher">Alle Parkplätze</a><a class="btn" href="#sicher/stufen">So haben wir eingestuft</a></section>`, 'ln');
}
/* Umschalter zwischen „zu jedem Ort“ und „nach Sicherheit“ */
const pkTabs = s => `<div class="chips wrapc" role="group" aria-label="Ansicht" style="margin-bottom:14px"><a class="chip" href="#parken" ${s ? '' : 'aria-current="page"'}>Zu jeder Sehenswürdigkeit</a><a class="chip" href="#sicher" ${s ? 'aria-current="page"' : ''}>Nach Sicherheit, mit Berichten</a></div>`;
