
/* ================= Zeichenfläche der Karte ================= */
/* Symbole und Linien liegen auf einer einzigen Zeichenfläche statt als hunderte HTML- und SVG-Elemente. Beim Schieben bewegt der Browser nur noch dieses eine Bild.
   Neu gezeichnet wird erst, wenn die Ansicht den vorgezeichneten Rand verlässt oder die Zoomstufe wechselt. */
const FARBE = { lfe: { sat: '#FFC27A' }, ldw: { sat: '#7FD6FF' }, ltr: { sat: '#FF8CC6' }, lst: { sat: '#fff', dk: '#fff' } }; // hellere Linien auf Satellit und dunkler Karte
const Flaeche = L.Canvas.extend({
  options: { padding: .4, tolerance: 2 },
  _update() {
    const m = this._map; if (m._animatingZoom && this._bounds) return; const o = m.getPixelOrigin(), k = [m.getZoom(), o.x, o.y].join();
    if (this._bounds && k === this._k && this._bounds.contains(this._sicht(.08))) return; this._k = k; L.Canvas.prototype._update.call(this);
  },
  _reset() { this._k = null; L.Canvas.prototype._reset.call(this); },
  _sicht(r) { const m = this._map, s = m.getSize(), p = s.multiplyBy(r); return L.bounds(m.containerPointToLayerPoint(p.multiplyBy(-1)), m.containerPointToLayerPoint(s.add(p))); },
  /* Während des Schiebens: nachzeichnen, bevor der Rand sichtbar wird */
  nach() { if (this._map && !this._map._animatingZoom && this._bounds && !this._bounds.contains(this._sicht(0))) this._update(); },
  alles() { if (!this._map) return; this._voll = true; this._redrawRequest ||= L.Util.requestAnimFrame(this._redraw, this); },
  _redraw() { if (this._voll) { this._redrawBounds = null; this._voll = false; } L.Canvas.prototype._redraw.call(this); },
  _initPath(l) { L.Canvas.prototype._initPath.call(this, l); this._neu = true; },
  /* Reihenfolge: Linien unten, darüber Symbole von Nord nach Süd. Gilt für das Zeichnen und für das Antippen */
  _draw() {
    if (this._neu) { this._neu = false; const A = []; for (let o = this._drawFirst; o; o = o.next) A.push(o); const e = o => o.layer._hoch || 0, b = o => o.layer._hoch ? -o.layer._latlng.lat : 0; A.sort((x, y) => e(x) - e(y) || b(x) - b(y)); A.forEach((o, i) => { o.prev = A[i - 1] || null; o.next = A[i + 1] || null; }); this._drawFirst = A[0] || null; this._drawLast = A[A.length - 1] || null; }
    L.Canvas.prototype._draw.call(this);
  },
  _fillStroke(g, l) { const o = l.options; if (!o.fill && !o.opacity) return; const f = FARBE[o.className], c = f && ((S.base === 'sat' && f.sat) || (isDark() && f.dk)); if (!c) return L.Canvas.prototype._fillStroke.call(this, g, l); const a = o.color; o.color = c; L.Canvas.prototype._fillStroke.call(this, g, l); o.color = a; },
  _handleMouseHover(e, p) { L.Canvas.prototype._handleMouseHover.call(this, e, p); const t = this._hoveredLayer?.options.title || ''; if (this._container.title !== t) this._container.title = t; },
});
/* Jedes Symbol wird einmal gerastert und danach nur noch kopiert */
const BILD = new Map();
function bildVon(b) {
  let x = BILD.get(b.key); if (x) return x.ok ? x : null; const R = 3, k = 3, c = document.createElement('canvas'), g = c.getContext('2d'); x = { c, w: b.w + 2 * R, h: b.h + 2 * R, ok: false }; BILD.set(b.key, x); c.width = x.w * k; c.height = x.h * k; g.scale(k, k); g.translate(R, R);
  const fertig = () => { x.ok = true; map?._zf?.alles(); }; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 2 * k; g.shadowOffsetY = k;
  if (b.svg) { const i = new Image(); i.onload = () => { g.drawImage(i, 0, 0, b.w, b.h); fertig(); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(b.svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); return null; }
  const f = `700 ${b.fs}px "Schibsted Grotesk",system-ui,sans-serif`, los = () => { const r = b.r, ln = b.ln || 0; g.beginPath(); g.roundRect ? g.roundRect(ln / 2, ln / 2, b.w - ln, b.h - ln, r) : g.rect(ln / 2, ln / 2, b.w - ln, b.h - ln); g.fillStyle = b.bg; g.fill(); g.shadowColor = 'transparent'; if (ln) { g.lineWidth = ln; g.strokeStyle = b.rand; g.stroke(); } g.font = f; g.fillStyle = b.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.t, b.w / 2, b.h / 2 + .5); fertig(); };
  (document.fonts?.load(f) || Promise.resolve()).then(los, los); return null;
}
const symbol = (k, v, z = 26) => ({ key: [k, v, z].join('|'), svg: msv(k, v, z), w: z, h: z });
const schild = (t, w, h, o) => ({ key: [t, w, h, o.bg, o.rand].join('|'), t, w, h, fs: 12, r: 6, fg: '#fff', ...o });
/* Verhält sich wie ein Leaflet-Marker (Popup, setIcon, setZIndexOffset), zeichnet aber auf die Fläche */
const Symbol_ = L.CircleMarker.extend({
  options: { stroke: false, fill: true, fillOpacity: 0 }, _hoch: 1000,
  setIcon(b) { this._b = b; this._radius = b.w / 2; if (this._map) this.redraw(); return this; },
  setZIndexOffset(z) { this._hoch = 1000 + z; if (this._renderer) this._renderer._neu = true; return this; },
  _updateBounds() { const b = this._b, t = 3; this._pxBounds = L.bounds(this._point.subtract([b.w / 2 + t, b.h / 2 + t]), this._point.add([b.w / 2 + t, b.h / 2 + t])); },
  _containsPoint(p) { const b = this._b, t = L.Browser.mobile ? 6 : 1; return Math.abs(p.x - this._point.x) <= b.w / 2 + t && Math.abs(p.y - this._point.y) <= b.h / 2 + t; },
  _updatePath() { const r = this._renderer; if (!r._drawing || this._empty()) return; const x = bildVon(this._b); if (x) { r._ctx.globalAlpha = 1; r._ctx.drawImage(x.c, Math.round(this._point.x - x.w / 2), Math.round(this._point.y - x.h / 2), x.w, x.h); } },
});
const symbolAn = (la, lo, b, o) => new Symbol_([la, lo], o).setIcon(b);
