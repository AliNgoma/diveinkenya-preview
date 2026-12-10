// Turns a row of cards into a side-scroll with arrows and a counter, while `mq` matches (phones & small tablets).
// Markup: a scroll container of cards (each with an <h3>), a prev and next button, and a counter element.
// Returns { go(i), indexOf(id), active() } so a page can add extras (e.g. index chips).
function makeCarousel({ list, cards, prev, next, count, mq = '(max-width: 960px)', onChange }) {
  const on = matchMedia(mq);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  let cur = 0, t;

  const nearest = () => {
    const x = list.scrollLeft + list.clientWidth / 2;
    let best = 0, d = Infinity;
    cards.forEach((c, i) => { const m = Math.abs(c.offsetLeft - list.offsetLeft + c.offsetWidth / 2 - x); if (m < d) { d = m; best = i; } });
    // at the very end of the row, the last card counts as current even if it can't reach the left edge
    if (list.scrollLeft + list.clientWidth >= list.scrollWidth - 4) best = cards.length - 1;
    return best;
  };
  function show(i) {
    cur = i;
    count.innerHTML = '<b>' + pad(i + 1) + '</b> / ' + pad(cards.length) + '<span></span>';
    count.querySelector('span').textContent = cards[i].querySelector('h3').textContent;
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
    if (onChange) onChange(cards[i], i);
  }
  function go(i, smooth = true) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    const padL = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
    list.scrollTo({ left: cards[i].offsetLeft - list.offsetLeft - padL, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    show(i);
  }
  list.addEventListener('scroll', () => {
    if (!on.matches) return;
    clearTimeout(t);
    t = setTimeout(() => { const i = nearest(); if (i !== cur) show(i); }, 60);
  }, { passive: true });
  prev.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  list.addEventListener('keydown', e => {
    if (!on.matches) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  const sync = () => { if (on.matches) show(nearest()); };
  on.addEventListener('change', sync);
  sync();
  return { go, indexOf: id => cards.findIndex(c => c.id === id), active: () => on.matches };
}
