(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---------- Курсор ---------- */
  if (fine) {
    document.body.classList.add('has-cursor');
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, lastTrail = 0;

    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;

      // искорки за курсором
      const now = performance.now();
      if (!reduced && now - lastTrail > 45) {
        lastTrail = now;
        const t = document.createElement('span');
        t.className = 'trail';
        t.style.left = mx - 4 + 'px';
        t.style.top = my - 4 + 'px';
        t.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 700);
      }
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();

    const hoverSel = 'a, button, .skill, .card';
    document.addEventListener('mouseover', e => { if (e.target.closest(hoverSel)) ring.classList.add('hover'); });
    document.addEventListener('mouseout', e => { if (e.target.closest(hoverSel)) ring.classList.remove('hover'); });
    addEventListener('mousedown', () => ring.classList.add('down'));
    addEventListener('mouseup', () => ring.classList.remove('down'));
    document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = ''; ring.style.opacity = ''; });
  }

  /* ---------- Взрыв лапок и сердечек по клику ---------- */
  function burst(x, y, symbols = ['🐾', '♥', '🐾', '✦']) {
    if (reduced) return;
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('span');
      s.textContent = symbols[i % symbols.length];
      Object.assign(s.style, {
        position: 'fixed', left: x + 'px', top: y + 'px', zIndex: 9997, pointerEvents: 'none',
        fontSize: 14 + Math.random() * 14 + 'px', color: '#ff4f7e'
      });
      document.body.appendChild(s);
      const a = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
      const d = 50 + Math.random() * 70;
      s.animate(
        [
          { transform: 'translate(-50%, -50%) scale(.4)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 20}px)) scale(1.1) rotate(${Math.random() * 60 - 30}deg)`, opacity: 0 }
        ],
        { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }
      ).onfinish = () => s.remove();
    }
  }
  addEventListener('click', e => burst(e.clientX, e.clientY));

  /* ---------- Печатающийся текст ---------- */
  const typed = $('#typed');
  const phrases = [
    'Будущий frontend-дизайнер',
    'Староста класса',
    'Социальный координатор школы',
    'Победитель олимпиад',
    'Друг всех животных'
  ];
  if (reduced) {
    typed.textContent = phrases[0];
  } else {
    let p = 0, c = 0, del = false;
    (function tick() {
      const word = phrases[p];
      typed.textContent = word.slice(0, c);
      let delay = del ? 35 : 80;
      if (!del && c === word.length) { del = true; delay = 1600; }
      else if (del && c === 0) { del = false; p = (p + 1) % phrases.length; delay = 400; }
      c += del ? -1 : 1;
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Появление при прокрутке ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Наклон карточек + подсветка ---------- */
  $$('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      if (reduced || !fine) return;
      const rotY = ((x / r.width) - 0.5) * 10;
      const rotX = (0.5 - (y / r.height)) * 10;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      card.style.transition = 'border-color .3s, box-shadow .3s';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = '';
    });
  });
  // подсветка для остальных карточек
  $$('.card:not(.tilt)').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  /* ---------- Магнитные кнопки ---------- */
  if (fine && !reduced) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Волна на кнопках ---------- */
  $$('.btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const rip = document.createElement('span');
      rip.className = 'ripple';
      Object.assign(rip.style, {
        width: size + 'px', height: size + 'px',
        left: e.clientX - r.left - size / 2 + 'px',
        top: e.clientY - r.top - size / 2 + 'px'
      });
      btn.appendChild(rip);
      setTimeout(() => rip.remove(), 700);
    });
  });

  /* ---------- Меню, полоска прокрутки ---------- */
  const nav = $('#nav');
  const bar = $('.progress');
  const onScroll = () => {
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = pct + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 30);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger');
  const links = $('#links');
  const closeMenu = () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', closeMenu));

  // подсветка активного раздела
  const sections = $$('main section[id]');
  const navLinks = $$('a', links);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- Погладить котика ---------- */
  const petBtn = $('#pet');
  const petCount = $('#petCount');
  const msgs = ['Муррр… 💕', 'Мурр-мурр! 🐱', 'Котик счастлив ✨', 'Ещё-ещё! 😻', 'Мррр, ты лучшая!'];
  let pets = 0;
  petBtn.addEventListener('click', e => {
    pets++;
    petCount.textContent = `${msgs[pets % msgs.length]} Погладили: ${pets}`;
    burst(e.clientX, e.clientY, ['♥', '🐱', '💗', '🐾']);
  });

  /* ---------- Лёгкий параллакс пятен ---------- */
  if (fine && !reduced) {
    const blobs = $$('.blob');
    addEventListener('mousemove', e => {
      const x = (e.clientX / innerWidth - 0.5), y = (e.clientY / innerHeight - 0.5);
      blobs.forEach((b, i) => {
        const k = (i + 1) * 18;
        b.style.translate = `${x * k}px ${y * k}px`;
      });
    });
  }
})();
