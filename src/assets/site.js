// The drawings: each comes alive for four seconds the first time it is on screen, and again when a mouse passes over it. Then it rests.
(() => {
  const all = [...document.querySelectorAll('.sk')]; if (!all.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const play = e => e.classList.add('on');
  const eye = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); play(x.target); } }), { threshold: .5 });
  all.forEach(e => { eye.observe(e); e.addEventListener('animationend', () => e.classList.remove('on')); (e.closest('li, .hero-art') || e).addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') play(e); }); });
})();
// Two small things: the "Install on a phone" dialog and the video player. The site works without them.
(() => {
  const data = (() => { try { return JSON.parse(document.getElementById('apps-data')?.textContent || '{}'); } catch { return {}; } })();
  const install = document.getElementById('install');
  document.querySelectorAll('[data-install]').forEach(b => b.addEventListener('click', () => {
    const a = data[b.dataset.install]; if (!a || !install) return;
    install.querySelectorAll('[data-app-name]').forEach(e => { e.textContent = a.name; });
    install.querySelectorAll('[data-app-link]').forEach(e => { e.href = a.open; e.textContent = a.open.replace('https://', ''); });
    install.showModal();
  }));
  const player = document.getElementById('player');
  document.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', () => {
    if (!player) return;
    const v = player.querySelector('video');
    v.src = b.dataset.video; v.poster = b.dataset.poster || ''; player.setAttribute('aria-label', b.dataset.title || 'Video');
    player.showModal(); v.play().catch(() => {});
  }));
  player?.addEventListener('close', () => { const v = player.querySelector('video'); v.pause(); });
  [install, player].forEach(d => d?.addEventListener('click', e => { if (e.target === d) d.close(); }));
})();
