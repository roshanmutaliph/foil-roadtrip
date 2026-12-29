/* ================= Natur am Weg und Schlafplätze im Detail =================
   Inhalte: natur.py (Ausflüge), plaetze.py (Schlafplätze, Kurzfassungen der Kommentare). Kommentare selbst stehen nur bei Park4Night, der Link zeigt immer die fünf neuesten */
IC.natur = IC.zelt.replace(/<svg([^>]*)>.*<\/svg>/s, '<svg$1><path d="M12 21v-5M12 3 6.5 10h3L5 16h14l-4.500-6h3Z"/></svg>');
const kUrl = x => x.p4 ? 'https://park4night.com/de/place/' + x.p4 : x.g;
const kKurz = x => `<a class="kl" href="${esc(kUrl(x))}" target="_blank" rel="noopener" aria-label="${x.p4 ? '5 neueste Kommentare' : 'Neueste Bewertungen'} zu ${esc(x.n)}">${x.p4 ? 'Kommentare' : 'Bewertungen'}</a>`;
const kBtn = x => `<a class="btn main kb" href="${esc(kUrl(x))}" target="_blank" rel="noopener">${x.p4 ? '5 neueste Kommentare lesen' : 'Neueste Bewertungen bei Google'}</a>`;
/* Was den Platz auszeichnet, dann die Stimmen der letzten Gäste */
const plWas = x => `<h3>Das zeichnet den Platz aus</h3><p style="font-size:18px;margin-top:6px">${esc(x.au || x.t)}</p>`;
const plStimmen = x => `<section><h3>Was Gäste zuletzt schreiben</h3>${x.ko ? `<p style="margin-top:6px">${esc(x.ko[0])}</p><p class="sm mute" style="margin-top:6px">Unsere Kurzfassung der neuesten Kommentare auf Park4Night, ${esc(x.ko[1])}.</p>` : `<p class="mute" style="margin-top:6px">Für diesen Platz gibt es noch keine Kurzfassung.</p>`}<div class="acts" style="margin-top:12px">${kBtn(x)}</div><p class="sm mute" style="margin-top:8px">${x.p4 ? 'Öffnet Park4Night: Weiter unten auf der Seite stehen die fünf neuesten Kommentare, ohne Anmeldung und immer aktuell.' : 'Diesen Platz haben wir auf Park4Night nicht gefunden. Bei Google nach „Neueste“ sortieren.'}</p></section>`;
/* Ankommen: Inhalte in ankommen.py. Was dort leer ist, nennt die Seite offen als Lücke */
const anBlock = x => { const a = x.an; if (!a) return ''; const R = [['Rezeption', a.r], ['Spät ankommen', a.s], ['Bezahlen', a.z], ['Gut zu wissen', a.t]], leer = R.slice(0, 3).filter(r => !r[1]).map(r => r[0]), Q = [...(a.p ? [['Park4Night', kUrl(x)]] : []), ...(a.q || [])];
  return `<section class="ank"><h3>Ankommen</h3><p style="margin-top:8px"><span class="an ${a.k}">${esc(DB.anstufen[a.k][0])}</span></p><p class="sm mute" style="margin-top:6px">${esc(DB.anstufen[a.k][1])}</p><dl>${R.filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}${leer.length ? `<div><dt>Nicht gefunden</dt><dd class="mute">Zu ${leer.map(l => `„${l}“`).join(' und ').replace(/ und (?=.* und )/g, ', ')} gab es keine verlässlichen Angaben.</dd></div>` : ''}</dl><p class="sm mute" style="margin-top:12px">${Q.length ? `Zusammengefasst aus ${Q.map(q => ext(q[1], q[0])).join(', ')}, ` : ''}Stand ${esc(DB.meta.an)}. Zeiten ändern sich je nach Saison, vor einer späten Ankunft kurz nachfragen.</p></section>`; };
const plArt = k => { const x = etP(k); return k[0] === 'b' ? `${nArt(x)}${/erfragen/.test(x.pr) ? '' : ', ' + esc(x.pr)}` : esc(x.kt); };
const plRow = (k, lang) => { const x = etP(k); return `<li class="nt${x.nat ? " gruen" : ""}${lang ? " lang" : ""}"><a href="${etHref(k)}"><i aria-hidden="true">${IC.zelt}</i><span><b>${esc(x.n)}</b>${x.frei ? '<em>Frei stehen</em>' : ''}<small>${plArt(k)}</small>${lang ? `<small class="lg">${esc(x.au || x.t)}</small>` : ''}</span></a>${kKurz(x)}</li>`; };
const etIx = i => DB.strecke.et.findIndex(e => e.i === i);
/* Alles Schöne in der Natur, nach Etappe. Bestehende Plätze ohne eigene Etappe erben die, an deren Ziel sie liegen */
const NAT = (() => {
  const P = [...DB.nights.map((x, i) => ['b' + i, x]), ...DB.camps.map((x, i) => ['c' + i, x])].filter(([, x]) => x.nat).map(([k, x]) => [k, x.et || DB.strecke.et.filter(e => e.nk?.includes(k)).map(e => e.i)]).filter(x => x[1].length);
  return { w: DB.pois.filter(p => p.nat && p.et), s: P };
})();
function vNatur(id) {
  const f = S.nf || '', E = DB.strecke.et, chip = (v, t) => `<button class="chip" data-f="nf" data-v="${v}" aria-pressed="${f === v}">${t}</button>`;
  const wL = i => f === 's' ? [] : NAT.w.filter(p => p.et[0] === i && (f !== 'k' || p.kid?.[0] === 2)).sort((a, b) => !!b.neu - !!a.neu), sL = i => f === 'w' || f === 'k' ? [] : NAT.s.filter(x => x[1][0] === i);
  M.innerHTML = `<div class="pg st city na"><h1>Natur am Weg</h1><p class="sub">${NAT.w.length} Ausflüge und kleine Wanderungen zu besonderen Orten und ${NAT.s.length} Schlafplätze im Grünen, in der Reihenfolge eurer Route.</p>
  <div class="chips wrapc" role="group" aria-label="Auswahl" style="margin-top:16px">${chip('', 'Alles')}${chip('w', 'Ausflüge')}${chip('k', 'Gut mit Kleinkind')}${chip('s', 'Schlafen')}</div>
  ${teile(DB.strecke.teile.map(t => { const L = E.map((e, n) => [e, n, wL(e.i), sL(e.i)]).filter(x => x[0].i[0] === t.k && x[2].length + x[3].length); return L.length ? `<section id="na-${t.k}"><h2>${esc(t.n)}</h2>${L.map(([e, n, w, s]) => `<div class="nae"><a class="ne" href="#etappe/${n + 1}"><i class="zb${e.z}">${n + 1}</i>${esc(e.von)} – ${esc(e.nach)}</a>${w.length ? `<ul class="list">${w.map(poiRow).join('')}</ul>` : ''}${s.length ? `<h3 class="grp">Schlafen in der Natur</h3><ul class="nts">${s.map(x => plRow(x[0], 1)).join('')}</ul>` : ''}</div>`).join('')}</section>` : ''; }).filter(Boolean), 1)}
  <section class="sm mute"><p>Wege, Längen und Hinweise stammen aus den Quellen, die bei jedem Ausflug stehen, und aus Google-Rezensionen, Stand 27.12.2026. Gelaufen sind wir sie nicht. Dauer und Eignung für Kleinkinder sind Einschätzungen. In Europa stehen hier nur offizielle Plätze: Frei stehen kostet in den Naturparks Bußgeld. <a href="#methode">Quellen und Methode</a></p></section></div>`;
  if (id) rest(); if (id) $('#na-' + id)?.scrollIntoView({ behavior: 'instant' });
}
/* ---- Stellplatz an der Küste oder in der Natur ---- */
function shPlatz(i) {
  const x = DB.camps[+i]; if (!x) return closeSheet(); const nah = DB.pois.map(p => [p, dist(x.la, x.lo, p.la, p.lo)]).filter(a => a[1] < 25).sort((a, b) => !!b[0].nat - !!a[0].nat || a[1] - b[1]).slice(0, 4), E = DB.strecke.et.map((e, n) => [e, n]).filter(([e]) => (x.et || []).includes(e.i) || e.nk?.includes('c' + i));
  sheet(esc(x.n), esc(x.kt), `${plBild(x)}<section style="border:0;padding-top:14px">${plWas(x)}${x.au && x.au !== x.t ? `<p style="margin-top:10px">${esc(x.t)}.</p>`.replace('..', '.') : ''}${x.w ? `<p class="note" style="margin-top:14px"><span><b>Achtung:</b> ${esc(x.w)}</span></p>` : ''}
   <dl class="kv" style="margin-top:16px">${E.length ? `<dt>Liegt an</dt><dd>${E.map(([e, n]) => `<a href="#etappe/${n + 1}">Etappe ${n + 1}, ${esc(e.von)} – ${esc(e.nach)}</a>`).join('<br>')}${x.ab ? `<br>Abstecher: ${x.ab} km neben der Route (Luftlinie)` : ''}</dd>` : ''}<dt>Koordinaten</dt><dd>${x.la.toFixed(5)}, ${x.lo.toFixed(5)}</dd></dl>
   <div class="acts" style="margin-top:16px"><a class="btn" href="${esc(x.g)}" target="_blank" rel="noopener">In Google Maps öffnen</a><a class="btn" href="#karte/c${i}">Auf der Karte zeigen</a>${x.u && !/park4night/.test(x.u) ? `<a class="btn" href="${esc(x.u)}" target="_blank" rel="noopener">${esc(host(x.u))}</a>` : ''}</div></section>
   ${anBlock(x)}${plStimmen(x)}${siBlock(x)}
   ${nah.length ? `<section class="city"><h3>In der Nähe</h3><ul class="sto">${nah.map(([p, k]) => `<li><a href="#ort/${p.id}">${tPoi(p)}<span><b>${esc(p.n)}</b><small>${kmT(k)} Luftlinie</small></span></a></li>`).join('')}</ul></section>` : ''}`, 'ln');
}
