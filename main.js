(function () {
  const ORDER = ['accueil', 'qui-suis-je', 'parcours', 'competences', 'professionnel', 'conclusion'];
  const pages = document.querySelectorAll('.spa-page');
  const navLinks = document.querySelectorAll('.nav-link');
  const dots = document.querySelectorAll('.progress-dot');
  const transition = document.getElementById('pageTransition');
  const navbar = document.querySelector('.navbar');
  const navList = document.getElementById('navLinks');
  const toggle = document.getElementById('navToggle');
  const topBtn = document.getElementById('scrollTopBtn');
  const progress = document.getElementById('flightProgress');
  let current = null;

  // Étoiles
  document.querySelectorAll('.stars[data-count]').forEach(box => {
    const n = parseInt(box.dataset.count, 10) || 40;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      const size = Math.random() * 2 + 1;
      s.className = 'star';
      s.style.width = s.style.height = size + 'px';
      s.style.left = Math.random() * 100 + '%';
      s.style.top = Math.random() * 100 + '%';
      s.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
      box.appendChild(s);
    }
  });

  // Heure
  const clock = document.querySelector('[data-time]');
  function tick() {
    if (!clock) return;
    const d = new Date();
    clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick(); setInterval(tick, 30000);

  // Apparition au défilement
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
      }, { threshold: 0.1 })
    : null;
  function revealIn(page) {
    page.querySelectorAll('.fade-in:not(.visible)').forEach(el => io ? io.observe(el) : el.classList.add('visible'));
  }

  function show(id, animate) {
    if (!ORDER.includes(id)) { if (current) return; id = 'accueil'; }
    if (id === current) return;
    const apply = () => {
      pages.forEach(p => p.classList.toggle('active', p.dataset.page === id));
      navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
      dots.forEach(d => d.classList.toggle('active', d.dataset.section === id));
      window.scrollTo(0, 0);
      const page = document.querySelector('.spa-page[data-page="' + id + '"]');
      if (page) revealIn(page);
      current = id;
      if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    };
    if (animate && transition) {
      transition.classList.add('active');
      setTimeout(() => { apply(); setTimeout(() => transition.classList.remove('active'), 250); }, 450);
    } else apply();
  }

  document.addEventListener('click', e => {
    const j = e.target.closest('[data-scroll]');
    if (j) {
      e.preventDefault();
      const t = document.querySelector(j.getAttribute('href'));
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const a = e.target.closest('[data-section]');
    if (!a) return;
    e.preventDefault();
    if (navList) navList.classList.remove('active');
    show(a.dataset.section, true);
  });

  // Onglets des escales
  document.querySelectorAll('.escale-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.escale-tab').forEach(t => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.escale-content').forEach(c => c.classList.toggle('active', c.dataset.content === tab.dataset.target));
    });
  });

  if (toggle && navList) toggle.addEventListener('click', () => navList.classList.toggle('active'));

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 40);
    if (topBtn) topBtn.classList.toggle('visible', y > 600);
  }, { passive: true });
  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  if (progress) progress.classList.add('visible');

  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea')) return;
    const i = ORDER.indexOf(current);
    if (e.key === 'ArrowRight' && i < ORDER.length - 1) show(ORDER[i + 1], true);
    else if (e.key === 'ArrowLeft' && i > 0) show(ORDER[i - 1], true);
    else if (/^[1-6]$/.test(e.key)) show(ORDER[+e.key - 1], true);
  });

  window.addEventListener('hashchange', () => show(location.hash.slice(1), true));
  show(location.hash.slice(1) || 'accueil', false);
})();

/* ===== V5 : animations et effets ===== */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;

  // Titres qui se révèlent ligne par ligne
  document.querySelectorAll('.hero-title, .page-title, .conclusion-title, .mission-title').forEach(el => {
    const keep = el.querySelector('.normal');
    const nodes = [...el.childNodes].filter(n => n !== keep);
    const lines = [[]];
    nodes.forEach(n => { if (n.nodeName === 'BR') lines.push([]); else lines[lines.length - 1].push(n); });
    const frag = document.createDocumentFragment();
    if (keep) frag.appendChild(keep);
    lines.forEach(parts => {
      if (!parts.some(n => (n.textContent || '').trim())) return;
      const outer = document.createElement('span'); outer.className = 'reveal-line';
      const inner = document.createElement('span');
      parts.forEach(n => {
        if (n.nodeType === 3) inner.appendChild(document.createTextNode(n.textContent.replace(/^\s+|\s+$/g, ' ').trim() + ' '));
        else inner.appendChild(n);
      });
      outer.appendChild(inner); frag.appendChild(outer);
    });
    el.innerHTML = ''; el.appendChild(frag);
  });
  const revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.2 }) : null;
  document.querySelectorAll('.hero-title, .page-title, .conclusion-title, .mission-title').forEach(el => {
    if (reduce || !revealIO) el.classList.add('revealed'); else revealIO.observe(el);
  });

  // Chiffres qui défilent
  const countIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.countTo, pad = +(el.dataset.pad || 0);
      countIO.unobserve(el);
      if (reduce) return;
      const t0 = performance.now(), dur = 1400;
      const step = t => {
        const k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        el.textContent = String(v).padStart(pad, '0');
        if (k < 1) requestAnimationFrame(step);
      };
      el.textContent = String(0).padStart(pad, '0');
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 }) : null;
  if (countIO) document.querySelectorAll('[data-count-to]').forEach(el => countIO.observe(el));

  // Frise qui se dessine
  document.querySelectorAll('.timeline').forEach(tl => {
    const f = document.createElement('div'); f.className = 'timeline-fill'; tl.prepend(f);
  });

  // Barre de progression, parallaxe, frise : au défilement
  const bar = document.getElementById('readProgress');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
    if (!reduce) document.querySelectorAll('.spa-page.active .has-photo').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.setProperty('--py', (50 + k * 30).toFixed(1) + '%');
    });
    document.querySelectorAll('.spa-page.active .timeline').forEach(tl => {
      const r = tl.getBoundingClientRect();
      const fill = Math.max(0, Math.min(r.height, innerHeight * 0.65 - r.top));
      const f = tl.querySelector('.timeline-fill'); if (f) f.style.height = fill + 'px';
      tl.querySelectorAll('.timeline-item').forEach(it => it.classList.toggle('lit', it.offsetTop + 12 <= fill));
    });
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  addEventListener('hashchange', () => setTimeout(onScroll, 700));
  document.addEventListener('click', () => setTimeout(onScroll, 700));
  onScroll();

  // Carrousel des projets
  const track = document.getElementById('pcTrack');
  if (track) {
    document.querySelectorAll('.pc-btn').forEach(b => b.addEventListener('click', () => {
      const card = track.querySelector('.pc-card');
      track.scrollBy({ left: (+b.dataset.dir) * ((card ? card.offsetWidth : 400) + 24), behavior: reduce ? 'auto' : 'smooth' });
    }));
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.classList.add('dragging'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('dragging'); });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.stopPropagation(); track.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 420, behavior: 'smooth' }); }
    });
    if (fine && !reduce) track.querySelectorAll('.pc-card').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  // Galerie plein écran
  const lb = document.getElementById('lightbox');
  if (lb) {
    const img = lb.querySelector('img'), cap = lb.querySelector('.lightbox-caption');
    document.querySelectorAll('.stage-gallery-item img, img[src*="processus_achat"], img.mbti-screenshot, img[src*="photo5_schwartz"], .project-content img').forEach(i => {
      i.classList.add('zoomable'); i.setAttribute('tabindex', '0');
      const open = () => { img.src = i.currentSrc || i.src; img.alt = i.alt; cap.textContent = i.alt; lb.hidden = false; lb.querySelector('.lightbox-close').focus(); };
      i.addEventListener('click', open);
      i.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    });
    const close = () => { lb.hidden = true; img.src = ''; };
    lb.addEventListener('click', e => { if (e.target !== img) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  // Boutons magnétiques
  if (fine && !reduce) document.querySelectorAll('.btn, .pc-btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  // Vidéo : lecture seulement quand visible
  const v = document.querySelector('.bg-video');
  if (v && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !reduce) v.play().catch(() => {}); else v.pause(); })).observe(v);
  }
})();
