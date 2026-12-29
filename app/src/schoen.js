
/* ================= Sehenswerte Strecken im Hohen Atlas =================
   Inhalte: schoen.py. DB.schoen.s = Strecken mit Linie, DB.schoen.ringe = die zwei Ringe auf der Papierkarte.
   Seite #schoen/1 …, auf der Karte #karte/schoen und #karte/sw1 … s.et = Etappe, auf der die Strecke liegt, s.fo = Bilder der Galerie */
IC.schoen = IC.zelt.replace(/<svg([^>]*)>.*<\/svg>/s, '<svg$1><path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8Z"/></svg>');
const swBild = s => `<div class="swg">${s.fo.map(k => foto(k, 'kopf', '(min-width:860px) 520px, 100vw', 1)).join('')}</div>`;
function vSchoen(id) {
  const A = DB.schoen.s, eS = s => s.et && etIx(s.et);
  M.innerHTML = `<div class="il mm"><section class="ih">${foto('sw_enge', 'bg', '100vw', 0, true)}<div class="tx"><h1>Sehenswerte Strecken im Atlas</h1><p>Die zwei grünen Ringe von eurer Papierkarte: ${A.length} Strecken mit Bildern, Straßenzustand und der Frage, ob der Camper dort gut durchkommt.</p><div class="acts"><a class="btn main" href="#karte/schoen">${IC.karte}Alle auf der Karte</a><a class="btn" href="#strecke/i">Unsere Etappen</a></div></div><p class="cr">${credit('sw_enge')}</p></section>
  ${DB.schoen.ringe.map(r => `<section class="ab" style="padding-bottom:0"><h2>${esc(r.n)}</h2><p class="lead">${esc(r.t)}</p><ul class="etl">${A.map((s, i) => [s, i]).filter(([s]) => s.r === r.k).map(([s, i]) => `<li><a href="#schoen/${i + 1}"><i class="zb${s.z}">${i + 1}</i><span><b>${esc(s.n)}</b><small>${zTag(s.z)}${s.et ? '<span class="nn">Auf eurer Route</span>' : ''}</small></span><em>${s.km} km<small>${etT(s.min)}</small></em></a></li>`).join('')}</ul></section>`).join('')}
  ${teile(A.map((s, i) => `<section class="ab" id="sw-${i + 1}"><div class="abk">${foto(s.f, 'kopf', '(min-width:860px) 1056px, 100vw', 1)}<h2>${i + 1}. ${esc(s.n)}</h2><p class="lead">${esc(s.t)}</p></div>
   <div class="abg"><div><dl class="kv" style="margin-top:14px"><dt>Strecke</dt><dd>${s.km} km, rund ${etT(s.min)} reine Fahrzeit</dd><dt>Weg</dt><dd>${esc(s.st)}</dd><dt>Straße</dt><dd>${zTag(s.z)}<br>${esc(s.zu)}</dd><dt>Mit dem Camper</dt><dd>${esc(s.cp)}${s.et ? ` <a href="#etappe/${eS(s) + 1}">Zur Etappe ${eS(s) + 1}</a>` : ''}</dd></dl>${s.ac ? `<p class="note" style="margin-top:14px"><span><b>Achtung:</b> ${esc(s.ac)}</span></p>` : ''}
   <div class="acts" style="margin-top:14px"><a class="btn" href="#karte/sw${i + 1}">Auf der großen Karte</a><a class="btn" href="${etNav(s)}" target="_blank" rel="noopener">Google Maps</a></div>
   <h3 class="grp" style="margin-top:26px">Anschauen</h3><ul class="sto">${s.o.map(k => mLi(POI[k], POI[k].why)).join('')}</ul>
   ${s.nk || s.sl ? '<h3 class="grp">Übernachten</h3>' : ''}${s.nk ? `<ul class="nts">${s.nk.map(k => plRow(k)).join('')}</ul>` : ''}${s.sl ? `<dl class="tps" style="grid-template-columns:1fr">${s.sl.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])} ${ext(x[2], 'Neueste Kommentare')}</dd><dd class="slan"><b>Ankommen</b><span class="an ${x[3]}">${esc(DB.anstufen[x[3]][0])}</span><span>${esc(x[4])}</span></dd></div>`).join('')}</dl>` : ''}</div>${gkHtml(s.n, i)}</div>
   ${s.fo ? `<h3 class="grp" style="margin-top:26px">Bilder von der Strecke</h3>${swBild(s)}` : ''}
   <p class="sm mute" style="margin-top:16px">Quellen zur Straße: ${s.q.map(q => ext(q[1], q[0])).join(', ')}</p></section>`), 1)}
  <section class="ab"><p class="sm mute">Zusammengestellt am 29.12.2026 aus Reiseberichten. Wir waren nicht dort. Linien, Kilometer und Zeiten: OSRM mit Daten von OpenStreetMap, plus 10 Prozent Zeit für den Camper. Ob ein Pass offen ist, zeigt sich erst vor Ort. <a href="#methode">Quellen und Methode</a></p></section></div>`;
  gebiete($('.il')); if (id) { rest(); $('#sw-' + CSS.escape(id))?.scrollIntoView({ behavior: 'instant' }); }
}
/* Große Karte: breites grünes Band wie mit dem Textmarker. Es liegt unter der Fahrstrecke, die dadurch sichtbar bleibt */
function schoenLayer(PO) {
  DB.schoen.s.forEach((s, i) => {
    const P = gline(s), pop = () => `${foto(s.f, 'pop', '300px')}<h3 class="ln">${i + 1}. ${esc(s.n)}</h3><p>${esc(s.t)}</p><p><b>${s.km} km.</b> ${zTag(s.z)}</p><p class="sm">${esc(s.cp)}</p><p><a href="#schoen/${i + 1}">Bilder und Infos</a></p>`;
    L.polyline(P, { color: '#5CC64B', weight: 18, opacity: .55, lineCap: 'round' }).bindPopup(pop, PO).addTo(G.schoen);
    L.polyline(P, { color: '#1E6B1A', weight: 3, interactive: false }).addTo(G.schoen);
    const t = `★ ${i + 1}`, q = P[Math.floor(P.length * .38)]; mk['sw' + (i + 1)] = symbolAn(...q, schild(t, 40, 24, { r: 12, ln: 2, bg: '#1E6B1A', rand: '#A6E89B' }), { title: s.n }).bindPopup(pop, PO).addTo(G.schoen);
  });
  G.schoen.on('add', () => [3, 18].forEach(w => G.schoen.eachLayer(l => l.options.weight === w && l instanceof L.Polyline && l.bringToBack())));
}
function schoenKarte(id, box) {
  const n = +id.slice(2) - 1, s = id === 'schoen' ? null : DB.schoen.s[n]; S.lay.schoen = true; map._vis();
  box(s ? gline(s) : DB.schoen.s.flatMap(gline)); if (s) setTimeout(() => map && mk[id]?.openPopup(), 220);
}
