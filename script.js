// Star Packaging – Template 3
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Image fallbacks
  document.querySelectorAll('img').forEach(img => {
    const fail = () => {
      img.style.visibility = 'hidden';
      img.parentElement.classList.add('img-fallback');
    };
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail, { once: true });
  });

  // Sticky navbar shadow
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => navbar.classList.toggle('stuck', navbar.getBoundingClientRect().top <= 0 && scrollY > 100));

  // Mobile menu
  const burger = document.getElementById('burger'), menu = document.getElementById('menu');
  burger.addEventListener('click', () => menu.classList.toggle('open'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

  // Active menu link
  const sections = [...document.querySelectorAll('section[id]')];
  const links = [...menu.querySelectorAll('a')];
  window.addEventListener('scroll', () => {
    let cur = 'home';
    sections.forEach(s => { if (scrollY >= s.offsetTop - 150) cur = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + cur));
  });

  // Product filter
  const cards = [...document.querySelectorAll('.card')];
  const filterBtns = [...document.querySelectorAll('#filters button')];
  const noResults = document.getElementById('noResults');
  function applyFilter(cat, term = '') {
    let shown = 0;
    term = term.toLowerCase().trim();
    cards.forEach(c => {
      const matchCat = cat === 'all' || c.dataset.cat === cat;
      const matchTerm = !term || c.textContent.toLowerCase().includes(term);
      const ok = matchCat && matchTerm;
      c.classList.toggle('hide', !ok);
      if (ok) { c.classList.remove('show'); void c.offsetWidth; c.classList.add('show'); shown++; }
    });
    noResults.style.display = shown ? 'none' : 'block';
    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === cat));
  }
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  document.querySelectorAll('.cat').forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

  // Search
  document.getElementById('searchForm').addEventListener('submit', e => {
    e.preventDefault();
    applyFilter('all', document.getElementById('searchInput').value);
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
  });

  // Quote list
  const quote = new Set();
  const qCount = document.getElementById('qCount');
  const qItems = document.getElementById('qItems');
  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  function renderQuote() {
    qCount.textContent = quote.size;
    qCount.classList.remove('pop'); void qCount.offsetWidth; qCount.classList.add('pop');
    qItems.innerHTML = quote.size ? '' : '<li class="empty">No items added yet.</li>';
    quote.forEach(name => {
      const li = document.createElement('li');
      li.textContent = name;
      const rm = document.createElement('button');
      rm.textContent = '×'; rm.setAttribute('aria-label', 'Remove ' + name);
      rm.addEventListener('click', () => toggleItem(name));
      li.appendChild(rm); qItems.appendChild(li);
    });
    document.getElementById('qMessage').value = quote.size ? 'Please quote me for:\n- ' + [...quote].join('\n- ') : '';
    document.querySelectorAll('.add').forEach(b => {
      const on = quote.has(b.dataset.name);
      b.classList.toggle('added', on);
      b.textContent = on ? '✓ Added' : '+ Add to Quote';
    });
  }
  function toggleItem(name) {
    if (quote.has(name)) { quote.delete(name); showToast('Removed: ' + name); }
    else { quote.add(name); showToast('Added to quote list: ' + name); }
    renderQuote();
  }
  document.querySelectorAll('.add').forEach(b => b.addEventListener('click', () => toggleItem(b.dataset.name)));
  document.getElementById('quoteBtn').addEventListener('click', () => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }));

  // Accordion
  const items = [...document.querySelectorAll('.acc__item')];
  function setH(item) { const b = item.querySelector('.acc__body'); b.style.maxHeight = item.classList.contains('open') ? b.scrollHeight + 'px' : 0; }
  items.forEach(item => {
    setH(item);
    item.querySelector('button').addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      items.forEach(i => { i.classList.remove('open'); setH(i); });
      if (!wasOpen) { item.classList.add('open'); setH(item); }
    });
  });

  // Reveal
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.1 + 's'; io.observe(el); });

  // Counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1600, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    cio.unobserve(el);
  }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  // Form (demo)
  document.getElementById('qform').addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('qmsg').textContent = '✓ Request received! We\'ll send your pricing within 24 hours.';
    e.target.reset(); quote.clear(); renderQuote();
  });
});
