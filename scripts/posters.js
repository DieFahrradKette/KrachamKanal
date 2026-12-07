// Poster-Karussell: liest media/posters/posters.json (wird automatisch per GitHub Action erzeugt)
(async function () {
  const DIR = 'media/posters/';
  const NEWEST_FIRST = false;   // true = Dateien in umgekehrter Reihenfolge zeigen

  const root = document.getElementById('poster-carousel');
  if (!root) return;
  const track = root.querySelector('.pc-track');
  const counter = root.querySelector('.pc-counter');
  const prevBtn = root.querySelector('.pc-prev');
  const nextBtn = root.querySelector('.pc-next');

  let files = [];
  try {
    const res = await fetch(DIR + 'posters.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    files = await res.json();
  } catch (err) {
    console.warn('Poster-Liste konnte nicht geladen werden:', err);
    root.hidden = true;
    return;
  }
  if (!files.length) { root.hidden = true; return; }
  if (NEWEST_FIRST) files.reverse();

  const slides = files.map((name) => {
    const fig = document.createElement('figure');
    fig.className = 'pc-slide is-loading';
    const img = document.createElement('img');
    img.alt = 'Poster: ' + name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
    img.decoding = 'async';
    img.loading = 'lazy';
    img.addEventListener('load', () => {
      fig.classList.remove('is-loading');
      fig.classList.add('is-loaded');
    });
    img.addEventListener('error', () => fig.remove());
    img.src = DIR + encodeURIComponent(name);
    fig.appendChild(img);
    track.appendChild(fig);
    return fig;
  });

  // Aktives Poster = das, das der Mitte am nächsten ist
  let current = 0;
  function update() {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    current = best;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
    counter.textContent = (current + 1) + ' / ' + slides.length;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;
  }

  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
  prevBtn.addEventListener('click', () => go(current - 1));
  nextBtn.addEventListener('click', () => go(current + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
  });

  update();
})();
