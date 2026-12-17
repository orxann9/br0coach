/* br0coach — phone-app feel: edge swipe back, swipe a sheet down to close, pull to refresh, light haptics.
   Sheets also close with the phone's Back button (history entry per sheet, see ui.js). */
'use strict';
(function () {
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!touch) return;
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const haptic = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { /* not supported */ } };
  window.haptic = haptic;

  /* ---------- small overlay elements ---------- */
  const edge = document.createElement('div'); edge.className = 'swipe-back'; edge.innerHTML = '<span>‹</span>';
  const ptr = document.createElement('div'); ptr.className = 'ptr'; ptr.innerHTML = '<span></span>';
  const mount = () => { document.body.appendChild(edge); document.body.appendChild(ptr); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* root screens have nowhere to go back to */
  const atRoot = () => { const h = location.hash.replace(/^#\/?/, ''); return !h || /^(home|admin)?$/.test(h); };
  function goBack() {
    if ($('.sheet')) { closeSheet(); return; }
    if (history.length > 1) history.back(); else go('#/home');
  }

  let g = null; // current gesture
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { g = null; return; }
    const p = e.touches[0], sh = e.target.closest && e.target.closest('.sheet');
    g = { x: p.clientX, y: p.clientY, kind: null, dx: 0, dy: 0, t: Date.now() };
    if (sh) {
      // drag a sheet down from its top (grab handle, or anywhere while it's scrolled to the top)
      let inner = false; // a list with its own scroll inside the sheet (cardio types…) that is not at its top scrolls, not the sheet
      for (let n = e.target; n && n !== sh; n = n.parentElement) if (n.scrollTop > 0 && n.scrollHeight > n.clientHeight) { inner = true; break; }
      if (sh.scrollTop <= 0 && !inner && !e.target.closest('input,textarea,select,.hscroll,.chips')) { g.kind = 'sheet?'; g.el = sh; }
    } else if (p.clientX < 26 && standalone() && !atRoot()) {
      g.kind = 'back?'; // the browser has its own edge swipe, so only in the installed app
    } else if (standalone() && window.scrollY <= 0 && !e.target.closest('.hscroll,.chips,input,textarea,select,.dt-wrap')) {
      g.kind = 'ptr?';
    }
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!g || !g.kind) return;
    const p = e.touches[0]; g.dx = p.clientX - g.x; g.dy = p.clientY - g.y;
    if (g.kind.endsWith('?')) { // decide direction once the finger has moved a little
      if (Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8) return;
      const horiz = Math.abs(g.dx) > Math.abs(g.dy);
      if (g.kind === 'back?' && horiz && g.dx > 0) g.kind = 'back';
      else if (g.kind === 'sheet?' && !horiz && g.dy > 0) { g.kind = 'sheet'; g.el.style.transition = 'none'; }
      else if (g.kind === 'ptr?' && !horiz && g.dy > 0 && window.scrollY <= 0) g.kind = 'ptr';
      else { g.kind = null; return; }
    }
    if (g.kind === 'back') {
      const d = Math.min(g.dx, 140);
      edge.style.transform = 'translate(' + (d * 0.55 - 44) + 'px, -50%)'; edge.style.opacity = Math.min(1, d / 90);
      edge.classList.toggle('ready', d > 80);
      const v = $('#view'); if (v) { v.style.transition = 'none'; v.style.transform = 'translateX(' + d * 0.35 + 'px)'; }
    } else if (g.kind === 'sheet') {
      if (e.cancelable) e.preventDefault();
      g.el.style.transform = 'translate(-50%, ' + Math.max(0, g.dy) + 'px)';
    } else if (g.kind === 'ptr') {
      const d = Math.min(g.dy, 130);
      ptr.style.transform = 'translate(-50%, ' + (d * 0.6 - 40) + 'px) rotate(' + d * 3 + 'deg)'; ptr.style.opacity = Math.min(1, d / 70);
      ptr.classList.toggle('ready', d > 90);
    }
  }, { passive: false });

  function reset() {
    edge.style.transform = ''; edge.style.opacity = ''; edge.classList.remove('ready');
    const v = $('#view'); if (v) { v.style.transition = 'transform .2s'; v.style.transform = ''; setTimeout(() => { v.style.transition = ''; }, 220); }
  }
  document.addEventListener('touchend', () => {
    if (!g || !g.kind) { g = null; return; }
    const k = g.kind, fast = Date.now() - g.t < 250;
    if (k === 'back') {
      reset();
      if (g.dx > 80 || (fast && g.dx > 40)) { haptic(6); goBack(); }
    } else if (k === 'sheet') {
      const el = g.el; el.style.transition = ''; el.style.transform = '';
      if (g.dy > 110 || (fast && g.dy > 50)) closeSheet();
    } else if (k === 'ptr') {
      if (g.dy > 90) {
        haptic(6); ptr.classList.add('spin'); ptr.style.transform = 'translate(-50%, 16px)';
        const done = () => { ptr.classList.remove('spin', 'ready'); ptr.style.transform = ''; ptr.style.opacity = ''; };
        Promise.resolve(typeof beRefresh === 'function' && typeof BACKEND !== 'undefined' && BACKEND ? beRefresh(true) : null)
          .then(() => { render(); }).catch(() => {}).then(() => setTimeout(done, 300));
      } else { ptr.classList.remove('ready'); ptr.style.transform = ''; ptr.style.opacity = ''; }
    }
    g = null;
  }, { passive: true });
  document.addEventListener('touchcancel', () => { if (g && g.kind === 'back') reset(); if (g && g.kind === 'sheet') { g.el.style.transition = ''; g.el.style.transform = ''; } g = null; }, { passive: true });

  /* light tap feedback on the main actions (Android; iOS ignores vibrate) */
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('.btn.primary, button.check, [data-haptic], .nav button');
    if (el) haptic(el.closest('.nav') ? 4 : 8);
  }, true);
})();
