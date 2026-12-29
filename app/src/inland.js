/* ================= Durchs Landesinnere: Stopps, Geschichten, Übernachten =================
   Inhalte: inland.py. DB.inland = Abschnitte der Strecke, DB.lese = Geschichten, DB.nights = Plätze in Fahrtrichtung */
const LESE = Object.fromEntries(DB.lese.map(x => [x.id, x])), LORD = DB.inland.flatMap(s => s.ge);
const gelesen = () => store.get('fs-gelesen', []);
const nKm = i => { const a = DB.nights[i], b = DB.nights.slice(i + 1).find(x => x.top && x.ort !== a.ort); if (!b) return null; const E = DB.strecke.et, k = E.findIndex((e, j) => j && e.nk?.[0] === 'b' + DB.nights.indexOf(b) && E[j - 1].nk?.[0] === 'b' + i); return k > 0 ? [b, E[k].km, k] : [b, Math.max(5, Math.round(dist(a.la, a.lo, b.la, b.lo) * 1.35 / 5) * 5), -1]; };
const nArt = x => x.art === 'c' ? 'Camping' : 'Stellplatz';
const nRow = (x, i) => `<li class="nt${x.top ? ' wahl' : ''}"><a href="#nacht/${i}"><i aria-hidden="true">${IC.zelt}</i><span><b>${esc(x.n)}</b>${x.top ? '<em>Unsere Wahl</em>' : ''}<small>${esc(x.ort)}, ${nArt(x)}${x.pr && !/erfragen/.test(x.pr) ? ', ' + esc(x.pr) : ''}</small></span></a>${kKurz(x)}</li>`;
const lKarte = id => { const x = LESE[id], g = gelesen().includes(id); return `<a class="lk" href="#lesen/${id}">${foto(x.f, 'bg', '(min-width:860px) 420px, 88vw')}<span class="tx"><small>${esc(x.j)}</small><b>${esc(x.t)}</b><span>${esc(x.a)}</span>${g ? `<em>${IC.haken}Gelesen</em>` : ''}</span></a>`; };
function vInland(id) {
  const Z = [...DB.lese].sort((a, b) => a.y - b.y);
  M.innerHTML = `<div class="il"><section class="ih">${foto('dades', 'bg', '100vw', 0, true)}<div class="tx"><h1>Durchs Landesinnere</h1><p>Von Chefchaouen über Fès und die Dünen bis zum Meer bei Agadir: ${DB.inland.reduce((n, s) => n + s.st.length, 0)} Stopps, ${DB.lese.length} Geschichten und ${DB.nights.length} Plätze für die Nacht.</p><div class="acts"><a class="btn main" href="#karte/nacht">${IC.karte}Route mit Schlafplätzen</a><a class="btn" href="#strecke">Etappen und Kilometer</a><a class="btn" href="#schoen">Sehenswerte Strecken</a><a class="btn" href="#lesen/${LORD.find(k => !gelesen().includes(k)) || LORD[0]}">${IC.buch}Geschichten lesen</a><a class="btn" href="#sicher">${IC.schild}Sicher parken</a></div></div><p class="cr">${credit('dades')}</p></section>
  <section class="zl" aria-label="Zeitleiste"><h2>Was hier los war</h2><ol>${Z.map(x => `<li><a href="#lesen/${x.id}"><small>${esc(x.j)}</small><b>${esc(x.t)}</b></a></li>`).join('')}</ol></section>
  ${teile(DB.inland.map((s, i) => { const N = DB.nights.map((x, k) => [x, k]).filter(([x]) => x.sec === i), nx = N.filter(([x]) => x.top).pop(), w = nx && nKm(nx[1]); return `<section class="ab" id="ab${i}"><div class="abk">${foto(s.f, 'kopf', '(min-width:860px) 1056px, 100vw', 2)}<h2>${esc(s.t)}</h2><p class="lead">${esc(s.i)}</p></div>
   <div class="abg"><div><h3 class="grp">Anschauen</h3><ul class="sto">${s.st.map(k => POI[k]).map(p => `<li><a href="#ort/${p.id}">${tPoi(p)}<span><b>${esc(p.n)}</b><small>${esc(p.hub)}${p.neu ? ', neu recherchiert' : ''}</small></span></a></li>`).join('')}</ul>
   <h3 class="grp">Übernachten</h3><ul class="nts">${N.map(([x, k]) => nRow(x, k)).join('')}</ul>${w ? `<p class="sm mute" style="margin-top:8px">Weiter bis ${esc(w[0].ort)}: rund ${w[1]} km. ${w[2] >= 0 ? `<a href="#etappe/${w[2] + 1}">Fahrzeit und Straßenlage</a>` : 'Aus der Luftlinie geschätzt.'}</p>` : ''}</div>${gkHtml(s.t)}</div>
   <div class="lks">${s.ge.map(lKarte).join('')}</div></section>`; }), 1)}
  <section class="ab"><h2>Gut zu wissen für die Nacht</h2><dl class="tps">${DB.ntips.map(t => `<div><dt>${esc(t[0])}</dt><dd>${esc(t[1])}${t[2].length ? ` <span class="sm mute">Quelle: ${t[2].map(q => ext(q[1], q[0])).join(', ')}</span>` : ''}</dd></div>`).join('')}</dl>
  <p class="sm mute" style="margin-top:20px">Plätze, Preise und Eindrücke stammen aus Google-Rezensionen und park4night, Stand 27.12.2026. Niemand wurde angerufen. „Unsere Wahl“ ist eine Einschätzung nach Lage, Bewertungen und Eignung mit Kleinkind.</p></section></div>`;
  gebiete($('.il')); if (id) rest(); if (id) $('#ab' + clamp(parseInt(id) - 1, 0, DB.inland.length - 1))?.scrollIntoView({ behavior: 'instant' });
}
/* ---- Geschichte ---- */
function shLesen(id) {
  const x = LESE[id]; if (!x) return closeSheet(); const i = LORD.indexOf(id), nx = LESE[LORD[(i + 1) % LORD.length]], can = 'speechSynthesis' in window;
  sheet(esc(x.t), `${esc(x.ort)}, ${esc(x.j)}`, `${foto(x.f, 'kopf', '(min-width:860px) 620px, 100vw', 1)}<section class="ls" style="border:0"><div class="acts">${can ? `<button class="btn" id="vl" aria-pressed="false">${IC.ton}<span>Vorlesen</span></button>` : ''}<span class="sm mute" style="align-self:center">${Math.max(1, Math.round(x.p.join(' ').split(/\s+/).length / 190))} Min. Lesezeit</span></div>
   <p class="an">${esc(x.a)}</p>${x.p.map(t => `<p>${esc(t)}</p>`).join('')}${x.h ? `<p class="note"><span>${esc(x.h)}</span></p>` : ''}</section>
   ${x.vor.length ? `<section><h3>Vor Ort</h3><ul class="sto">${x.vor.map(k => POI[k]).map(p => `<li><a href="#ort/${p.id}">${tPoi(p)}<span><b>${esc(p.n)}</b><small>${esc(p.hub)}</small></span></a></li>`).join('')}</ul></section>` : ''}
   <section><h3>Quellen</h3><ul class="srcs">${x.q.map(q => `<li>${ext(q[1], q[0])}</li>`).join('')}</ul></section>
   <section><h3>Nächste Geschichte</h3><div class="lks eins">${lKarte(nx.id)}</div></section>`, 'ln');
  $('.sheet').classList.add('lesen'); $('.sheet').scrollTop = 0; const g = gelesen(); if (!g.includes(id)) store.set('fs-gelesen', [...g, id]);
  const b = $('#vl'); if (!b) return; const stop = () => { speechSynthesis.cancel(); b.setAttribute('aria-pressed', 'false'); $('span', b).textContent = 'Vorlesen'; };
  b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return stop(); speechSynthesis.cancel(); const v = speechSynthesis.getVoices().find(q => /^de/i.test(q.lang)); [x.t + '.', x.a, ...x.p].forEach((t, k, A) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; if (v) u.voice = v; u.rate = .96; if (k === A.length - 1) u.onend = stop; speechSynthesis.speak(u); }); b.setAttribute('aria-pressed', 'true'); $('span', b).textContent = 'Anhalten'; };
  offFull = () => speechSynthesis?.cancel?.();
}
/* ---- Übernachtungsplatz ---- */
function shNacht(i) {
  const x = DB.nights[+i]; if (!x) return closeSheet(); const w = nKm(+i), nah = DB.pois.filter(p => p.reg === 'ma-i').map(p => [p, dist(x.la, x.lo, p.la, p.lo)]).filter(a => a[1] < 25).sort((a, b) => a[1] - b[1]).slice(0, 4);
  sheet(esc(x.n), `${nArt(x)}, ${esc(x.ort)}`, `${plBild(x)}<section style="border:0;padding-top:14px">${plWas(x)}${x.au ? `<p style="margin-top:10px">${esc(x.t)}</p>` : ''}${x.w ? `<p class="note" style="margin-top:14px"><span><b>Achtung:</b> ${esc(x.w)}</span></p>` : ''}
   <dl class="kv" style="margin-top:16px"><dt>Preis</dt><dd>${esc(x.pr)}${/erfragen/.test(x.pr) ? '' : ' <span class="mute sm">pro Nacht, laut Gästen</span>'}</dd>${x.r ? `<dt>Google</dt><dd>${esc(x.r.replace(' (', ' von 5, ').replace(')', ' Bewertungen'))}</dd>` : ''}${x.a ? `<dt>Vor Ort</dt><dd>${esc(x.a)}</dd>` : ''}<dt>Koordinaten</dt><dd>${x.la.toFixed(5)}, ${x.lo.toFixed(5)}</dd>${w ? `<dt>Weiter nach</dt><dd>${esc(w[0].ort)}, rund ${w[1]} km ${w[2] >= 0 ? `<a href="#etappe/${w[2] + 1}">Zur Etappe</a>` : '<span class="mute sm">(geschätzt)</span>'}</dd>` : ''}</dl>
   <div class="acts" style="margin-top:16px"><a class="btn" href="${esc(x.g)}" target="_blank" rel="noopener">In Google Maps öffnen</a><a class="btn" href="#karte/b${i}">Auf der Karte zeigen</a>${x.u && !/park4night/.test(x.u) ? `<a class="btn" href="${esc(x.u)}" target="_blank" rel="noopener">${esc(host(x.u))}</a>` : ''}</div><p class="sm mute" style="margin-top:12px">Stand 27.12.2026. Ruft vor einer langen Etappe an oder schaut auf die neuesten Kommentare.</p></section>
   ${anBlock(x)}${plStimmen(x)}${siBlock(x)}
   ${nah.length ? `<section class="city"><h3>In der Nähe</h3><ul class="sto">${nah.map(([p, k]) => `<li><a href="#ort/${p.id}">${tPoi(p)}<span><b>${esc(p.n)}</b><small>${kmT(k)} Luftlinie</small></span></a></li>`).join('')}</ul></section>` : ''}`, 'ln');
}
/* Ergänzung im Blatt eines Ortes: passende Geschichte und Schlafplätze */
function poiMehr(p) {
  const L = DB.lese.filter(x => x.vor.includes(p.id)), C = !p.nat ? [] : NAT.s.map(([k]) => [k, dist(etP(k).la, etP(k).lo, p.la, p.lo)]).filter(a => a[1] < 40).sort((a, b) => a[1] - b[1]).slice(0, 3), N = C.length ? [] : p.reg !== 'ma-i' ? [] : DB.nights.map((x, i) => [x, i, dist(x.la, x.lo, p.la, p.lo)]).filter(a => a[2] < 40).sort((a, b) => a[2] - b[2]).slice(0, 2);
  const W = DB.schoen.s.map((s, i) => [s, i]).filter(([s]) => s.o.includes(p.id));
  return (W.length ? `<section><h3>An einer sehenswerten Strecke</h3><ul class="srcs">${W.map(([s, i]) => `<li><a href="#schoen/${i + 1}">${esc(s.n)}</a></li>`).join('')}</ul></section>` : '') + (L.length ? `<section><h3>Was hier los war</h3><div class="lks eins">${L.slice(0, 2).map(x => lKarte(x.id)).join('')}</div></section>` : '') + (N.length ? `<section><h3>Übernachten in der Nähe</h3><ul class="nts">${N.map(([x, i]) => nRow(x, i)).join('')}</ul></section>` : '') + (C.length ? `<section><h3>In der Nähe im Grünen schlafen</h3><ul class="nts">${C.map(a => plRow(a[0])).join('')}</ul></section>` : '');
}
