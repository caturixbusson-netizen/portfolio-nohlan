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
