/* ============================================================
   GARTENSERVICE KLINGENHAGEN — main.js
   ============================================================ */

'use strict';

/* ── Navigation: scroll effect + mobile toggle ────────────── */
(function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.nav-mobile');
  if (!toggle || !mobileNav) return;

  toggle.addEventListener('click', () => {
    const open = toggle.classList.toggle('open');
    if (open) {
      mobileNav.classList.add('open');
      document.body.style.overflow = 'hidden';
    } else {
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  mobileNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Mark active link
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .nav-mobile .nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
})();

/* ── Scroll animations (Intersection Observer) ────────────── */
(function initScrollAnimations() {
  const targets = document.querySelectorAll('.fade-up, .fade-in, .slide-left, .slide-right');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
})();

/* ── Parallax hero ────────────────────────────────────────── */
(function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  let ticking = false;
  function updateParallax() {
    const scrollY = window.scrollY;
    heroBg.style.transform = `translateY(${scrollY * 0.38}px)`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });
})();

/* ── Counter animation ────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  function animateCounter(el, target, suffix) {
    const duration = 1800;
    const start = performance.now();
    const startVal = 0;

    function step(timestamp) {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* ── Typed.js hero effect ─────────────────────────────────── */
(function initTyped() {
  const el = document.querySelector('#typed-hero');
  if (!el || typeof Typed === 'undefined') return;

  new Typed('#typed-hero', {
    strings: ['Erdbau', 'Pflasterarbeiten', 'Baggerarbeiten', 'Grünpflege', 'Wegebau'],
    typeSpeed: 65,
    backSpeed: 40,
    backDelay: 1800,
    startDelay: 600,
    loop: true,
    cursorChar: '|',
  });
})();

/* ── Testimonials slider ──────────────────────────────────── */
(function initTestimonials() {
  const slider = document.querySelector('.testimonials-slider');
  if (!slider) return;

  const track = slider.querySelector('.testimonials-track');
  const cards = track.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.testimonials-dot');
  const btnPrev = document.querySelector('.testimonials-btn.prev');
  const btnNext = document.querySelector('.testimonials-btn.next');

  if (!cards.length) return;

  let current = 0;
  let autoTimer;

  function getSlidesVisible() {
    if (window.innerWidth <= 700) return 1;
    if (window.innerWidth <= 1100) return 2;
    return 3;
  }

  function maxIndex() {
    return Math.max(0, cards.length - getSlidesVisible());
  }

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, maxIndex()));
    const cardWidth = cards[0].offsetWidth;
    const gap = 24;
    track.style.transform = `translateX(-${current * (cardWidth + gap)}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function next() { goTo(current >= maxIndex() ? 0 : current + 1); }
  function prev() { goTo(current <= 0 ? maxIndex() : current - 1); }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 5000);
  }

  if (btnNext) btnNext.addEventListener('click', () => { next(); startAuto(); });
  if (btnPrev) btnPrev.addEventListener('click', () => { prev(); startAuto(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startAuto(); }));

  window.addEventListener('resize', () => goTo(current), { passive: true });
  goTo(0);
  startAuto();
})();

/* ── Cursor trail particles ───────────────────────────────── */
(function initCursorTrail() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const particles = [];
  const MAX = 14;
  let mouseX = 0;
  let mouseY = 0;

  for (let i = 0; i < MAX; i++) {
    const p = document.createElement('div');
    p.className = 'cursor-particle';
    p.style.cssText = `width:${4 + i * 0.3}px;height:${4 + i * 0.3}px;opacity:0;`;
    document.body.appendChild(p);
    particles.push({ el: p, x: 0, y: 0, delay: i * 0.06 });
  }

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }, { passive: true });

  let last = 0;
  function animateParticles(ts) {
    if (ts - last > 16) {
      last = ts;
      particles.forEach((p, i) => {
        const factor = 1 - i / MAX;
        p.x += (mouseX - p.x) * (0.2 + factor * 0.25);
        p.y += (mouseY - p.y) * (0.2 + factor * 0.25);
        p.el.style.left = p.x + 'px';
        p.el.style.top = p.y + 'px';
        p.el.style.opacity = (0.55 - (i / MAX) * 0.45).toFixed(2);
      });
    }
    requestAnimationFrame(animateParticles);
  }
  requestAnimationFrame(animateParticles);
})();

/* ── Accordion (leistungen page) ──────────────────────────── */
(function initAccordion() {
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const body = item.querySelector('.accordion-body');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.accordion-item.open').forEach(openItem => {
        openItem.classList.remove('open');
        openItem.querySelector('.accordion-body').style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
})();

/* ── References filter (referenzen page) ─────────────────── */
(function initRefFilter() {
  const filterBtns = document.querySelectorAll('.ref-filter-btn');
  const cards = document.querySelectorAll('.ref-page-card');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.dataset.filter;
      cards.forEach(card => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !match);
        if (match) {
          card.style.animation = 'none';
          requestAnimationFrame(() => {
            card.style.animation = '';
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            requestAnimationFrame(() => {
              card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          });
        }
      });
    });
  });
})();

/* ── Contact form validation ──────────────────────────────── */
(function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const feedback = form.querySelector('.form-feedback');

  function validateField(input) {
    const group = input.closest('.form-group');
    if (!group) return true;
    const required = input.hasAttribute('required');
    let valid = true;

    if (required && !input.value.trim()) valid = false;
    if (input.type === 'email' && input.value.trim()) {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    }
    if (input.type === 'tel' && input.value.trim()) {
      valid = /^[\d\s\+\-\(\)]{7,}$/.test(input.value.trim());
    }

    group.classList.toggle('has-error', !valid);
    input.classList.toggle('error', !valid);
    return valid;
  }

  form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    let allValid = true;
    form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(field => {
      if (!validateField(field)) allValid = false;
    });

    if (!allValid) {
      showFeedback('error', 'Bitte alle Pflichtfelder ausfüllen.');
      return;
    }

    const btn = form.querySelector('.form-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Wird gesendet…';

    // Simulate sending (replace with real fetch/AJAX call)
    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Anfrage abschicken`;
      showFeedback('success', 'Vielen Dank! Ihre Anfrage wurde gesendet. Robin meldet sich schnellstmöglich bei Ihnen.');
    }, 1200);
  });

  function showFeedback(type, msg) {
    if (!feedback) return;
    feedback.className = 'form-feedback ' + type;
    const icon = type === 'success'
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    feedback.innerHTML = icon + msg;
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => { feedback.className = 'form-feedback'; feedback.innerHTML = ''; }, 8000);
  }
})();

/* ── Smooth scroll for anchor links ──────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
