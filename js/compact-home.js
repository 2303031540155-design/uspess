const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('#mainNav');
if(toggle&&nav){
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.querySelector('span').textContent=open?'×':'☰';});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.querySelector('span').textContent='☰';}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.querySelector('span').textContent='☰';}});
}


// Lightweight programme-area search. Official programme details remain on the UPES catalogue.
const programmeSearch=document.querySelector('#programmeSearch');
const programmeItems=[...document.querySelectorAll('.program-accordion details')];
const programmeStatus=document.querySelector('#programmeSearchStatus');
if(programmeSearch&&programmeItems.length){
  programmeSearch.addEventListener('input',()=>{
    const q=programmeSearch.value.trim().toLowerCase();
    let shown=0;
    programmeItems.forEach(item=>{
      const hay=(item.textContent+' '+(item.dataset.programKeywords||'')).toLowerCase();
      const match=!q||hay.includes(q);
      item.hidden=!match;
      if(match) shown++;
      if(q&&match) item.open=true;
    });
    if(programmeStatus) programmeStatus.textContent=q?(shown+' matching academic area'+(shown===1?'':'s')+'. Check the official catalogue for available programmes.'): 'Search the areas below or open a category.';
  });
}


// Accessible story carousel inspired by the reference site's looping testimonial slider.
(() => {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;
  const track = carousel.querySelector('.story-track');
  const slides = [...carousel.querySelectorAll('.story-slide')];
  const prev = carousel.querySelector('.story-prev');
  const next = carousel.querySelector('.story-next');
  const pagination = carousel.querySelector('.story-pagination');
  const count = carousel.querySelector('.story-count');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0, timer = null, startX = 0;
  const visible = () => window.innerWidth <= 600 ? 1 : window.innerWidth <= 900 ? 2 : 3;
  const maxIndex = () => Math.max(0, slides.length - visible());
  const step = () => slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 0);
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `Show story ${i + 1}`);
    b.addEventListener('click', () => { index = Math.min(i, maxIndex()); render(); restart(); });
    pagination.appendChild(b); return b;
  });
  function render() {
    index = Math.max(0, Math.min(index, maxIndex()));
    track.style.transform = `translate3d(${-index * step()}px,0,0)`;
    dots.forEach((d,i) => d.setAttribute('aria-current', String(i === index)));
    if (count) count.textContent = `${String(index + 1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    if (prev) prev.disabled = maxIndex() === 0;
    if (next) next.disabled = maxIndex() === 0;
  }
  function move(delta) { index = index + delta > maxIndex() ? 0 : index + delta < 0 ? maxIndex() : index + delta; render(); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function play() { stop(); if (!reduceMotion && !document.hidden && maxIndex() > 0) timer = setInterval(() => move(1), 5000); }
  function restart() { play(); }
  prev?.addEventListener('click', () => { move(-1); restart(); });
  next?.addEventListener('click', () => { move(1); restart(); });
  carousel.addEventListener('mouseenter', stop); carousel.addEventListener('mouseleave', play);
  carousel.addEventListener('focusin', stop); carousel.addEventListener('focusout', play);
  carousel.addEventListener('touchstart', e => { startX = e.changedTouches[0].clientX; stop(); }, {passive:true});
  carousel.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - startX; if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1); play(); }, {passive:true});
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  window.addEventListener('resize', render);
  render(); play();
})();

// Subtle section entrance motion, with content remaining visible when motion is reduced.
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = document.querySelectorAll('main > section:not(.hero), footer');
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
  }), {threshold: 0.08});
  targets.forEach(el => { el.classList.add('js-reveal'); observer.observe(el); });
})();

// Sticky-header depth and accessible back-to-top control.
(() => {
  const header = document.querySelector('.site-header');
  const button = document.querySelector('.back-to-top');
  const update = () => {
    const y = window.scrollY || 0;
    header?.classList.toggle('is-scrolled', y > 24);
    button?.classList.toggle('visible', y > 650);
  };
  window.addEventListener('scroll', update, {passive:true});
  button?.addEventListener('click', () => window.scrollTo({top:0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));
  update();
})();


// UPES hero slideshow: starts with the last supplied photo and advances every 6 seconds.
(() => {
  const carousel = document.querySelector('[data-hero-slideshow]');
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll('.hero-slide')];
  const dots = [...carousel.querySelectorAll('.hero-slide-dots button')];
  const prev = carousel.querySelector('.hero-slide-prev');
  const next = carousel.querySelector('.hero-slide-next');
  const count = carousel.querySelector('.hero-slide-count');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let timer = null;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    if (count) count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }
  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function start() {
    stop();
    if (!reducedMotion && !document.hidden) {
      timer = window.setInterval(() => show(current + 1), 6000);
    }
  }

  prev?.addEventListener('click', () => { show(current - 1); start(); });
  next?.addEventListener('click', () => { show(current + 1); start(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); start(); }));
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  show(0);
  start();
})();
