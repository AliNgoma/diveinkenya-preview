// Shared by the Courses and Our Rates sidebars.
(() => {
  const aside = document.querySelector('.cx-aside');
  if (!aside) return;
  const wide = () => matchMedia('(min-width: 1101px)').matches;

  // Stick at the top when the sidebar fits on screen, otherwise once its bottom reaches the screen bottom (no inner scroll)
  function fitAside() {
    if (!wide()) { aside.style.top = ''; return; }
    aside.style.top = Math.min(100, innerHeight - aside.offsetHeight - 16) + 'px';
  }
  new ResizeObserver(fitAside).observe(aside);
  addEventListener('resize', fitAside);
  fitAside();

  // styled dropdowns: the real <select> stays in the form (value + validation), a matching list is shown instead
  document.querySelectorAll('.cx-aside select').forEach((sel2, n) => {
    const field = sel2.closest('.field'), label = field.querySelector('label');
    label.id = label.id || 'dd-l' + n;
    const box = document.createElement('div'); box.className = 'dd';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'dd-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-labelledby', label.id + ' ' + (btn.id = 'dd-b' + n));
    const list = document.createElement('ul');
    list.className = 'dd-list'; list.id = 'dd-u' + n; list.tabIndex = -1; list.hidden = true;
    list.setAttribute('role', 'listbox'); list.setAttribute('aria-labelledby', label.id);
    btn.setAttribute('aria-controls', list.id);
    const opts = [...sel2.options].filter(o => o.value);
    opts.forEach((o, i) => {
      const li = document.createElement('li');
      li.id = list.id + '-' + i; li.setAttribute('role', 'option'); li.textContent = o.text; li.dataset.v = o.value;
      li.addEventListener('click', () => { choose(i); close(true); });
      li.addEventListener('mousemove', () => mark(i));
      list.appendChild(li);
    });
    sel2.classList.add('dd-native'); sel2.tabIndex = -1; sel2.setAttribute('aria-hidden', 'true');
    sel2.parentNode.insertBefore(box, sel2); box.append(btn, list, sel2);
    let active = -1;
    const items = () => [...list.children];
    function sync() {
      const i = opts.findIndex(o => o.value === sel2.value);
      btn.textContent = i < 0 ? sel2.options[0].text : opts[i].text;
      btn.classList.toggle('empty', i < 0);
      items().forEach((li, k) => li.setAttribute('aria-selected', k === i));
    }
    function mark(i) {
      active = Math.max(0, Math.min(opts.length - 1, i));
      items().forEach((li, k) => li.classList.toggle('on', k === active));
      list.setAttribute('aria-activedescendant', items()[active].id);
      items()[active].scrollIntoView({block: 'nearest'});
    }
    function choose(i) {
      if (sel2.value === opts[i].value) return;
      sel2.value = opts[i].value; sync(); box.classList.remove('bad');
      sel2.dispatchEvent(new Event('change', {bubbles: true}));
    }
    function open() {
      list.hidden = false; btn.setAttribute('aria-expanded', 'true'); box.classList.add('open');
      mark(Math.max(0, opts.findIndex(o => o.value === sel2.value))); list.focus({preventScroll: true});
    }
    function close(focusBtn) {
      if (list.hidden) return;
      list.hidden = true; btn.setAttribute('aria-expanded', 'false'); box.classList.remove('open');
      if (focusBtn) btn.focus({preventScroll: true});
    }
    btn.addEventListener('click', () => list.hidden ? open() : close(true));
    btn.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); open(); } });
    list.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowDown') mark(active + 1);
      else if (k === 'ArrowUp') mark(active - 1);
      else if (k === 'Home') mark(0);
      else if (k === 'End') mark(opts.length - 1);
      else if (k === 'Enter' || k === ' ') { choose(active); close(true); }
      else if (k === 'Escape') close(true);
      else if (k === 'Tab') { choose(active); close(false); return; }
      else return;
      e.preventDefault();
    });
    list.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) close(false); });
    document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) close(false); });
    sel2.addEventListener('focus', () => btn.focus());
    sel2.addEventListener('invalid', () => box.classList.add('bad'));
    label.addEventListener('click', e => { e.preventDefault(); btn.focus(); });
    sel2.addEventListener('change', sync);
    sync();
  });
})();
