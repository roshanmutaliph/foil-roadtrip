
/* ================= Glasschimmer und Klick-Rückmeldung ================= */
/* Gilt für alles Anklickbare in diesen Listen. Neue Kacheln hier und in style.css („Glas und Klick“) ergänzen */
(() => {
  const KACHEL = '.btn,.chip,.cities button,.route,.lk,.days button,.wbt button,.fb button,.time .ic,.time .span,.bsw button,.obtn,.nts .kl,.wl .kl,.ic,.heart', ZEILE = '.sp,.poi,.nts a:not(.kl),.sto a,.etl a,.wl li>a:first-child,.stl a,.week button,.stps button,.fg4 a,.zl a,.nav a', ALLE = KACHEL + ',' + ZEILE;
  let jetzt = null, glas = null, licht = null, r = null, px = 0, py = 0;
  const hell = c => { const n = (c.match(/[\d.]+/g) || [0]).map(Number); return c.startsWith('oklch') ? n[0] > .6 : (n[0] + n[1] + n[2]) / 3 > 150; }; // helle Schrift = dunkle Kachel
  const weg = () => { glas?.remove(); jetzt = glas = licht = r = null; };
  // Lichtfleck nur verschieben (transform). Gemessen wird einmal je Kachel und nach dem Scrollen, nicht bei jeder Mausbewegung
  const malen = jeBild(() => { if (!glas) return; r ||= glas.getBoundingClientRect(); licht.style.transform = `translate(${px - r.left}px,${py - r.top}px)`; }), ort = e => { px = e.clientX; py = e.clientY; malen(); };
  addEventListener('scroll', () => { r = null; }, { passive: true, capture: true });
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return; const k = e.target.closest?.(ALLE); if (k === jetzt && glas?.isConnected) return; weg(); if (!k) return;
    const s = getComputedStyle(k), z = !k.matches(KACHEL); jetzt = k; glas = document.createElement('x-glas'); glas.className = (hell(s.color) ? 'hell' : '') + (z ? ' zeile' : '');
    glas.style.inset = z && !k.matches('.nav a,.stps button') ? '1px -9px' : ['Top', 'Right', 'Bottom', 'Left'].map(x => -parseFloat(s['border' + x + 'Width']) + 'px').join(' '); licht = document.createElement('x-licht'); glas.append(licht); k.append(glas); ort(e);
  });
  document.addEventListener('pointermove', e => { if (glas && e.pointerType === 'mouse') ort(e); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', weg);
  document.addEventListener('click', e => {
    const k = e.target.closest?.(ALLE + ',.leaflet-bar a'); if (!k) return; const r = k.getBoundingClientRect(); if (!r.width) return;
    const w = document.createElement('x-klick'), z = k.matches(ZEILE) && !k.matches(KACHEL), p = z ? 9 : 0, mx = e.detail ? e.clientX - r.left + p : r.width / 2 + p, my = e.detail ? e.clientY - r.top : r.height / 2; // ohne Maus (Tastatur) aus der Mitte
    Object.assign(w.style, { left: r.left - p + 'px', top: r.top + 'px', width: r.width + 2 * p + 'px', height: r.height + 'px', borderRadius: z ? '10px' : getComputedStyle(k).borderRadius });
    w.style.setProperty('--mx', mx + 'px'); w.style.setProperty('--my', my + 'px'); w.style.setProperty('--d', 2 * Math.hypot(Math.max(mx, r.width + 2 * p - mx), Math.max(my, r.height - my)) + 'px');
    if (k.closest('.city') || k.matches('.heart,.cities button')) w.style.setProperty('--kf', 'var(--city)'); else if (k.closest('.rz,.full:not(.wahl),.ih')) w.style.setProperty('--kf', '#FFC27A');
    document.body.append(w); setTimeout(() => w.remove(), matchMedia('(prefers-reduced-motion:reduce)').matches ? 220 : 520);
  }, true);
})();
