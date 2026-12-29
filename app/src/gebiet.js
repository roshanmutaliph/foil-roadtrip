
/* ================= Gebietskarte: Liste links, Karte rechts =================
   Gilt für jeden Block .abg mit einem Platzhalter gkHtml(). Die Orte liest die Karte aus den Links der Listen daneben:
   .sto = Sehenswürdigkeiten mit Nummer (die Nummer in der Liste zählt style.css), .nts = Schlafplätze mit Zelt.
   Neue Abschnitte brauchen deshalb keine eigenen Kartendaten. gebiete(el) schaltet alle Karten in el ein */
const gkHtml = (n, sw = '') => `<div class="gk"><div class="gkm" data-sw="${sw}" role="region" aria-label="Karte: ${esc(n)}"></div></div>`;
const gkZiel = h => { const [k, id] = h.slice(1).split('/'); return k === 'ort' ? POI[id] : k === 'spot' ? SPOT[id] : k === 'nacht' ? DB.nights[+id] : k === 'platz' ? DB.camps[+id] : null; };
/* Dieselben Symbole wie auf der großen Karte (MS in app.js), Märkte als Schild mit den Tagen. Die Nummer sitzt als kleines Schild an der Ecke */
const gkSym = (h, x) => h.startsWith('#nacht/') ? msv('nacht', x.top, 30) : h.startsWith('#platz/') ? msv('camp', x.nat, 28) : h.startsWith('#spot/') ? msv('spot', 0, 32) : x.d && !x.nat && !x.act ? `<span class="mt">${esc(dl(x.d))}</span>` : msv(x.nat ? 'natur' : x.act ? 'act' : 'poi', 0, 32);
let GK = []; // offene Karten: { m, basis }
function gebiete(el) {
  const io = new IntersectionObserver(E => E.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); sicher(gkAn, e.target.querySelector('.abg')); }), { rootMargin: '500px 0px' });
  const suche = () => $$('.abg:has(.gk)', el).forEach(a => { const s = a.closest('section'); if (s._gk) return; s._gk = 1; io.observe(s); }), mo = new MutationObserver(suche); // Abschnitte kommen in Portionen dazu (teile)
  suche(); mo.observe(el, { childList: true });
  rzOff = () => { io.disconnect(); mo.disconnect(); GK.forEach(g => g.m.remove()); GK = []; rzOff = null; };
}
function gkAn(abg) {
  const el = $('.gkm', abg), O = $$('.sto>li,.nts>li', abg).map(li => { const h = $('a', li)?.getAttribute('href') || '', x = gkZiel(h), s = li.parentNode.matches('.sto'); return x && { li, h, x, ll: L.latLng(x.la, x.lo), nr: s ? [...li.parentNode.children].indexOf(li) + 1 : 0 }; }).filter(Boolean); if (!O.length) return;
  const m = L.map(el, { zoomControl: false, zoomSnap: .25, scrollWheelZoom: false, dragging: !L.Browser.mobile, maxZoom: 18 }), B = L.latLngBounds(O.map(o => o.ll)), SW = el.dataset.sw === '' ? null : DB.schoen.s[+el.dataset.sw]; if (SW) B.extend(gline(SW)); let passt = false, da = null, finger = false, frei = false;
  /* „Ganzes Gebiet“ erscheint erst, wenn der Ausschnitt verschoben ist */
  const zur = new L.Control({ position: 'topright' }); zur.onAdd = () => { const b = L.DomUtil.create('button', 'btn gkz'); b.type = 'button'; b.hidden = true; b.textContent = 'Ganzes Gebiet'; L.DomEvent.disableClickPropagation(b); b.onclick = () => ganz(true); return b; }; zur.addTo(m);
  const knopf = zur.getContainer(), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, ganz = a => { passt = true; m.once('moveend', () => { passt = false; }); m.fitBounds(B, { paddingTopLeft: [34, 74], paddingBottomRight: [66, 48], maxZoom: 14, animate: !!a && !ruhig }); passt = passt && !!a; knopf.hidden = true; };
  ganz(); m.on('movestart', () => { if (!passt) knopf.hidden = false; });
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { ...KACHEL, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }), g = { m }; el.classList.toggle('dk', isDark());
  g.basis = baseSwitch(m, { osm: ['Karte', osm], sat: ['Satellit', satLayer(m)] }, S.base, 'topleft', k => { if (S.base === k) return; S.base = k; keep(); GK.forEach(o => o !== g && o.basis.set(k)); }); GK.push(g);
  m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>'); L.control.zoom({ position: 'bottomright', zoomInTitle: 'Näher heran', zoomOutTitle: 'Weiter weg' }).addTo(m); L.control.scale({ position: 'bottomleft', imperial: false }).addTo(m);
  if (SW) [['#5CC64B', 17, .55], ['#1E6B1A', 4, 1]].forEach(([color, weight, opacity]) => L.polyline(gline(SW), { color, weight, opacity, interactive: false }).addTo(m));
  /* Fahrstrecke durch das Gebiet, zur Orientierung */
  const R = DB.strecke.et.map(gline).filter(P => B.pad(.3).intersects(L.latLngBounds(P))); [['#fff', 7, .85], ['#0F6A99', 3.5, 1]].forEach(([color, weight, opacity]) => R.forEach(P => L.polyline(P, { color, weight, opacity, interactive: false }).addTo(m)));
  O.forEach(o => {
    o.mk = L.marker(o.ll, { keyboard: false, icon: L.divIcon({ className: 'gkp', iconSize: [0, 0], html: `<i class="fu"></i><i class="be"></i><b>${gkSym(o.h, o.x)}${o.nr ? `<em>${o.nr}</em>` : ''}</b>` }), zIndexOffset: o.nr ? 500 : 0 }).addTo(m); const e = o.mk.getElement(); o.hb = Math.max(20, $('b', e).offsetWidth / 2 + 4);
    e.addEventListener('pointerover', v => { if (v.pointerType === 'mouse') zeig(o); }); e.addEventListener('pointerout', v => { if (v.pointerType === 'mouse' && !e.contains(v.relatedTarget)) zeig(null); });
    o.mk.on('click', () => { if (finger && da !== o) zeig(o); else auf(o); }); // Finger: erst der Name, beim zweiten Tippen das Blatt
  });
  const auf = o => { location.hash = o.h; };
  /* Liegen Orte dicht beieinander, rücken die Nummern auseinander und zeigen mit einer Linie auf die echte Stelle */
  const ordnen = () => {
    const P = O.map((o, i) => { const p = m.latLngToLayerPoint(o.ll); return { o, x: p.x + Math.cos(i * 2.4) * .5, y: p.y + Math.sin(i * 2.4) * .5, p }; });
    const weg = (a, bx, by, br, soll, b) => { const k = soll / br, dx = (bx - a.x) * k, dy = by - a.y, d = Math.hypot(dx, dy) || .01, s = (soll - d) / (b ? 2 : 1); if (s <= .2) return true; const u = dx / d * s / k, v = dy / d * s; a.x -= u; a.y -= v; if (b) { b.x += u; b.y += v; } return false; }; // br = nötiger Abstand waagerecht, Marktschilder sind breiter
    for (let r = 0; r < 120; r++) { let ok = true; P.forEach((a, i) => P.forEach((b, j) => { if (j > i) ok = weg(a, b.x, b.y, a.o.hb + b.o.hb, 40, b) && ok; if (j !== i && Math.hypot(b.x - b.p.x, b.y - b.p.y) > 2) ok = weg(a, b.p.x, b.p.y, a.o.hb + 3, 22) && ok; })); if (ok) break; } // auch die Punkte der echten Stellen frei halten
    P.forEach(({ o, x, y, p }) => { let dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy); if (l < 2) dx = dy = l = 0; o.dx = dx; o.dy = dy; const s = o.mk.getElement().style; s.setProperty('--x', dx.toFixed(1) + 'px'); s.setProperty('--y', dy.toFixed(1) + 'px'); s.setProperty('--l', l.toFixed(1) + 'px'); s.setProperty('--f', l ? 1 : 0); s.setProperty('--w', Math.atan2(dy, dx).toFixed(3) + 'rad'); });
  };
  let karte = null;
  const zeig = o => {
    if (da === o) return; if (da) { da.li.classList.remove('an'); da.mk.getElement().classList.remove('an'); da.mk.setZIndexOffset(da.nr ? 500 : 0); } karte?.remove(); karte = null; da = o; if (!o) return;
    o.li.classList.add('an'); o.mk.getElement().classList.add('an'); o.mk.setZIndexOffset(2000); if (!m.getBounds().pad(-.06).contains(o.ll)) m.panTo(o.ll, { animate: false });
    const s = m.getSize(), p = m.latLngToContainerPoint(o.ll).add([o.dx, o.dy]), oben = p.y > 130, r = 116, x = clamp(p.x, r, Math.max(r, s.x - r)) - p.x; // nur ein schmales Schild, damit die Nachbarorte sichtbar bleiben
    karte = L.tooltip({ permanent: true, interactive: finger, direction: oben ? 'top' : 'bottom', offset: [o.dx + x, o.dy + (oben ? -27 : 24)], className: 'gkt', opacity: 1 }).setLatLng(o.ll).setContent(`<b>${esc(o.x.n)}</b><small>${esc(o.x.hub || o.x.ort || '')}</small>`).addTo(m); karte.on('click', () => auf(o));
  };
  ordnen(); m.on('zoomend', () => { const o = da; zeig(null); ordnen(); zeig(o); }); m.on('click', () => zeig(null));
  const zeile = t => O.find(o => o.li === t.closest?.('.sto>li,.nts>li')) || null;
  abg.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !el.contains(e.target)) zeig(zeile(e.target)); }); abg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') zeig(null); });
  abg.addEventListener('focusin', e => { if (!el.contains(e.target) && e.target.matches(':focus-visible')) zeig(zeile(e.target)); });
  /* Das Mausrad scrollt die Seite. Erst nach einem Klick in die Karte oder mit Strg/Zwei-Finger-Zoom zoomt es */
  el.addEventListener('pointerdown', e => { finger = e.pointerType !== 'mouse'; if (!finger) { frei = true; m.scrollWheelZoom.enable(); } }, true); el.addEventListener('pointerleave', () => { frei = false; m.scrollWheelZoom.disable(); });
  el.addEventListener('wheel', e => { if (frei) return; if (e.ctrlKey || e.metaKey) { e.preventDefault(); m.scrollWheelZoom.enable(); } else m.scrollWheelZoom.disable(); }, { capture: true, passive: false });
  let br = el.clientWidth, ho = el.clientHeight; new ResizeObserver(() => { if (!el.isConnected || !el.clientWidth || (el.clientWidth === br && el.clientHeight === ho)) return; br = el.clientWidth; ho = el.clientHeight; const h = knopf.hidden; passt = true; m.invalidateSize({ animate: false }); passt = false; if (h) ganz(); }).observe(el);
}
