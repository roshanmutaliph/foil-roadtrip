
/* ================= Mittelmeer: Reiseführer Leucate bis Tarifa, dazu Orte für Kleinkinder an der ganzen Route =================
   Inhalte: mittelmeer.py. DB.mittel = Abschnitte, DB.mtips = Hinweise. p.hg = Hintergrund, p.gp = mit den Großeltern, p.kt = Art des Kinderorts */
const KT_N = { p: 'Pumptrack', s: 'Spielplatz', t: 'Tiere', m: 'Mitmachen', n: 'Natur und Wasser' };
IC.kind = IC.zelt.replace(/<svg([^>]*)>.*<\/svg>/s, '<svg$1><circle cx="6" cy="17.500" r="3.500"/><circle cx="18" cy="17.500" r="3.500"/><path d="M6 17.500 9.500 9H16l2 8.500M9.500 9 13 17.500M15 6h2.500M16 9l-.8-3M7.500 9H11"/></svg>');
IC.sonne = IC.sun;
const mLi = (p, t = '') => `<li><a href="#ort/${p.id}">${thumb(fPoi(p) || fHub(p.hub), 'mini')}<span><b>${esc(p.n)}</b><small>${esc([p.kt && KT_N[p.kt], p.hub].filter(Boolean).join(', '))}</small>${t ? `<small class="lg">${esc(t)}</small>` : ''}</span></a></li>`;
const mLink = u => /^#/.test(u) ? `<a href="${esc(u)}">Ansehen</a>` : `<span class="sm mute">Quelle: ${ext(u, host(u))}</span>`;
function vMittel(id) {
  const A = DB.mittel, n = A.reduce((a, s) => a + s.st.length, 0), E = DB.strecke.et.filter(e => e.i[0] === 'm'), von = A.findIndex(s => s.gp);
  M.innerHTML = `<div class="il mm"><section class="ih">${foto('m_ifac', 'bg', '100vw', 0, true)}<div class="tx"><h1>Leucate bis Tarifa</h1><p>Der Anfang der Reise: ${n} Orte und ${DB.camps.filter(x => x.reg === 'med').length} Stellplätze auf ${tsd(Math.round(etKm(E) / 10) * 10)} km am Mittelmeer. Von Valencia bis Málaga mit den Großeltern, mit viel Kultur und leichten Wegen.</p><div class="acts"><a class="btn main" href="#mittelmeer/${A[von].k}">${IC.buch}Reiseführer Valencia bis Málaga</a><a class="btn" href="#kinder">${IC.kind}Für kleine Entdecker</a><a class="btn" href="#strecke/m">Etappen und Kilometer</a></div></div><p class="cr">${credit('m_ifac')}</p></section>
  <nav class="wrapc chips mmn" aria-label="Abschnitte">${A.map(s => `<a class="chip" href="#mittelmeer/${s.k}">${esc(s.t)}</a>`).join('')}</nav>
  ${teile(A.map((s, i) => `<section class="ab" id="mm-${s.k}"><div class="abk">${foto(s.f, 'kopf', '(min-width:860px) 1056px, 100vw', 2)}${s.gp ? '<p class="gpz">Mit den Großeltern</p>' : ''}<h2>${esc(s.t)}</h2><p class="lead">${esc(s.i)}</p></div>
   <div class="abg"><div><h3 class="grp">Anschauen und erleben</h3><ul class="sto">${s.st.map(k => mLi(POI[k])).join('')}</ul><h3 class="grp">Übernachten</h3><ul class="nts">${s.ca.map(k => plRow('c' + k, 1)).join('')}</ul></div>${gkHtml(s.t)}</div>
   <dl class="tps">${s.ab.map(a => `<div><dt>${esc(a[0])}</dt><dd>${esc(a[1])}${a[2] ? ' ' + mLink(a[2]) : ''}</dd></div>`).join('')}</dl></section>`), 1)}
  <section class="ab"><h2>Gut zu wissen am Mittelmeer</h2><dl class="tps">${DB.mtips.map(t => `<div><dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd></div>`).join('')}</dl>
  <p class="sm mute" style="margin-top:20px">Preise und Zeiten stammen aus den Quellen, die bei jedem Ort stehen, Stand 29.12.2026. Wir waren nicht dort und haben niemanden angerufen. Die Hinweise für Kleinkind und Großeltern sind Einschätzungen. <a href="#methode">Quellen und Methode</a></p></section></div>`;
  gebiete($('.il')); if (id) { rest(); $('#mm-' + CSS.escape(id))?.scrollIntoView({ behavior: 'instant' }); }
}
/* ---- Für kleine Entdecker: ganze Route ---- */
const KREG = [['med', 'Mittelmeer'], ['ma-i', 'Marokko, Landesinneres'], ['ma-s', 'Marokko, Südküste'], ['ma-n', 'Marokko, Nordküste'], ['es-a', 'Andalusien'], ['pt-s', 'Algarve und Alentejo'], ['pt-n', 'Lissabon bis Minho'], ['ga', 'Galicien']];
function vKinder(id) {
  const f = S.kf || '', zahl = k => DB.pois.filter(p => p.kt === k).length, chip = (v, t) => `<button class="chip" data-f="kf" data-v="${v}" aria-pressed="${f === v}">${t}</button>`;
  const L = r => DB.pois.filter(p => p.reg === r && (f === 'g' ? p.kid?.[0] === 2 : p.kt && (!f || p.kt === f))).sort((a, b) => r === 'med' ? b.la - a.la : r === 'ma-i' ? 0 : r === 'es-a' ? b.lo - a.lo : a.la - b.la);
  M.innerHTML = `<div class="il mm kk"><section class="ih">${foto('m_gull', 'bg', '100vw', 0, true)}<div class="tx"><h1>Für kleine Entdecker</h1><p>${DB.pois.filter(p => p.kt).length} Ziele für Zwei- bis Dreijährige mit viel Energie, von Leucate bis Galicien: ${zahl('p')} Pumptracks, ${zahl('s')} Spielplätze und Parks, dazu Tiere, Boote und Museen zum Anfassen.</p></div><p class="cr">${credit('m_gull')}</p></section>
  <section class="ab" style="padding-bottom:0"><div class="chips wrapc" role="group" aria-label="Auswahl">${chip('', 'Alles')}${Object.entries(KT_N).map(([k, t]) => chip(k, { p: 'Pumptracks', s: 'Spielplätze' }[k] || t)).join('')}${chip('g', 'Alle Orte, die mit Kleinkind gut gehen')}</div></section>
  ${teile(KREG.map(([r, t]) => [r, t, L(r)]).filter(x => x[2].length).map(([r, t, l]) => `<section class="ab" id="kk-${r}"><h2>${esc(t)}</h2><div class="abg" style="margin-top:14px"><div><ul class="sto">${l.map(p => mLi(p, p.kid?.[1])).join('')}</ul></div>${gkHtml(t)}</div></section>`), 1)}
  <section class="ab"><h2>Pumptracks mit Laufrad</h2><dl class="tps"><div><dt>So klappt es mit zwei Jahren</dt><dd>Auf der flachen Außenseite beginnen, Helm auf, eine Person läuft mit. Am besten vormittags unter der Woche, dann ist die Bahn leer.</dd></div><div><dt>In Marokko</dt><dd>Dort haben wir keinen Pumptrack gefunden. Dafür gibt es Dünen, Promenaden und in Rabat große neue Spielplätze.</dd></div><div><dt>Lage</dt><dd>Einige Bahnen stehen in keinem Verzeichnis mit genauer Position. Das steht dann dabei: In Google Maps nach dem Namen suchen.</dd></div></dl>
  <p class="sm mute" style="margin-top:20px">Zusammengetragen aus Stadtseiten, Familienblogs und Pumptrack-Verzeichnissen, Stand 29.12.2026. Ob ein Gerät gerade gesperrt ist, zeigt sich erst vor Ort. Die Eignung ab zwei Jahren ist unsere Einschätzung. <a href="#methode">Quellen und Methode</a></p></section></div>`;
  gebiete($('.il')); if (id) { rest(); $('#kk-' + CSS.escape(id))?.scrollIntoView({ behavior: 'instant' }); }
}
/* Ergänzung im Blatt eines Ortes: Hintergrund und Hinweis für die Großeltern */
const poiHg = p => (p.gp ? `<p class="kidb gp"><b>Mit den Großeltern.</b> ${esc(p.gp)}</p>` : '') + (p.hg ? `<h3 style="margin-top:18px">Was dahintersteckt</h3><p>${esc(p.hg)}</p>` : '');
