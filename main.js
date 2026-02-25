/* ============================================================
   ROHDE TEXTILPFLEGE — Interactions & Animations
   ============================================================ */

'use strict';

/* ── Scroll Progress ───────────────────────────────────────── */
const scrollBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (window.scrollY / total) * 100;
  scrollBar.style.width = `${Math.min(progress, 100)}%`;
}, { passive: true });

/* ── Nav: scroll-aware ─────────────────────────────────────── */
const navHeader = document.getElementById('nav-header');
const SCROLL_THRESHOLD = 60;

window.addEventListener('scroll', () => {
  if (window.scrollY > SCROLL_THRESHOLD) {
    navHeader.classList.add('scrolled');
  } else {
    navHeader.classList.remove('scrolled');
  }
}, { passive: true });

/* ── Mobile Nav ─────────────────────────────────────────────── */
const hamburger = document.getElementById('nav-hamburger');
const mobileNav = document.getElementById('mobile-nav');
const mobileClose = document.getElementById('mobile-nav-close');

function openMobileNav() {
  mobileNav.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeMobileNav() {
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
}

hamburger?.addEventListener('click', openMobileNav);
mobileClose?.addEventListener('click', closeMobileNav);

mobileNav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileNav);
});

/* ── Intersection Observer: Reveal Animations ──────────────── */
const revealElements = document.querySelectorAll(
  '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-blur, .reveal-clip'
);

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const delay = parseInt(el.dataset.delay || '0', 10);
    setTimeout(() => {
      el.classList.add('is-visible');
    }, delay);
    revealObserver.unobserve(el);
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -60px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

/* ── Auto-stagger grid children ─────────────────────────────── */
document.querySelectorAll('.services-grid, .sus-pillars, .why-grid, .tips-grid').forEach(grid => {
  Array.from(grid.children).forEach((child, i) => {
    if (!child.dataset.delay) child.dataset.delay = String(i * 90);
  });
});

/* ── Animated Counters ─────────────────────────────────────── */
function animateCounter(el, target, duration = 1400) {
  const start = performance.now();
  const isLargeNum = target >= 1000;

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    el.textContent = isLargeNum ? current.toLocaleString('de-DE') : current;
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = isLargeNum ? target.toLocaleString('de-DE') : target;
    }
  }
  requestAnimationFrame(step);
}

const counterEls = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    animateCounter(el, target);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.4 });

counterEls.forEach(el => counterObserver.observe(el));

/* ── Services Tabs ──────────────────────────────────────────── */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;

    tabBtns.forEach(b => b.classList.remove('active'));
    tabPanels.forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    const panel = document.getElementById(`tab-${target}`);
    if (panel) {
      panel.classList.add('active');
      // Re-trigger reveals inside new panel
      panel.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
        el.classList.remove('is-visible');
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('is-visible'), delay + 50);
      });
    }
  });
});

/* ── FAQ Accordion ──────────────────────────────────────────── */
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
  const question = item.querySelector('.faq-question');
  const answer = item.querySelector('.faq-answer');

  question?.addEventListener('click', () => {
    const isOpen = question.getAttribute('aria-expanded') === 'true';

    // Close all
    faqItems.forEach(otherItem => {
      const otherQ = otherItem.querySelector('.faq-question');
      const otherA = otherItem.querySelector('.faq-answer');
      otherQ?.setAttribute('aria-expanded', 'false');
      otherA?.classList.remove('open');
    });

    // Open clicked if it was closed
    if (!isOpen) {
      question.setAttribute('aria-expanded', 'true');
      answer?.classList.add('open');
    }
  });
});

/* ── Contact Form ────────────────────────────────────────────── */
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();

  const required = contactForm.querySelectorAll('[required]');
  let valid = true;

  required.forEach(field => {
    field.style.borderColor = '';
    if (!field.value.trim()) {
      field.style.borderColor = '#d73a3a';
      valid = false;
    }
  });

  if (!valid) return;

  // Simulate submission (replace with actual endpoint)
  const submitBtn = contactForm.querySelector('[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = 'Wird gesendet …';
  submitBtn.disabled = true;

  setTimeout(() => {
    submitBtn.style.display = 'none';
    formSuccess?.classList.add('show');
    contactForm.reset();
  }, 1200);
});

/* ── Smooth Scroll for nav links ────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── Parallax: Hero background + drum on scroll ─────────────── */
const machineVisual = document.querySelector('.machine-visual');
const heroMedia     = document.querySelector('.hero-media');

(function() {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const heroHeight = document.querySelector('.hero')?.offsetHeight || window.innerHeight;

      if (scrollY < heroHeight) {
        // Background image / video — slower scroll (parallax)
        if (heroMedia) {
          heroMedia.style.transform = `translateY(${scrollY * 0.3}px)`;
        }
        // Machine visual — slightly faster
        if (machineVisual) {
          const factor = scrollY / heroHeight;
          machineVisual.style.transform = `translateY(calc(-50% + ${factor * 70}px))`;
          machineVisual.style.opacity = Math.max(0, 1 - factor * 1.5);
        }
      }
      ticking = false;
    });
  }, { passive: true });
})();

/* ── Magnetic CTA Buttons ────────────────────────────────────── */
document.querySelectorAll('.btn-cta').forEach(btn => {
  let leaveTimeout;

  btn.addEventListener('mousemove', e => {
    clearTimeout(leaveTimeout);
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width  / 2) * 0.28;
    const y = (e.clientY - rect.top  - rect.height / 2) * 0.28;
    btn.style.transition = 'transform 0.1s ease';
    btn.style.transform  = `translate(${x}px, ${y}px)`;
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    btn.style.transform  = '';
    leaveTimeout = setTimeout(() => { btn.style.transition = ''; }, 650);
  });
});

/* ── Word-by-word headline split ─────────────────────────────── */
(function() {
  const headlines = document.querySelectorAll('.hero-headline');
  headlines.forEach(headline => {
    // Preserve <em> tags — split around them
    const rawHtml = headline.innerHTML;
    let wordIndex = 0;

    const wrapped = rawHtml
      .split(/(<[^>]+>)/g)
      .map(part => {
        if (part.startsWith('<')) return part;
        return part.replace(/([\w\u00C0-\u017E''\-]+)/g, (match) => {
          const delay = wordIndex * 65;
          wordIndex++;
          return `<span class="word-wrap"><span class="split-word" style="--wd:${delay}ms">${match}</span></span>`;
        });
      })
      .join('');

    headline.innerHTML = wrapped;

    // Trigger when hero reveals
    setTimeout(() => {
      headline.querySelectorAll('.split-word').forEach(w => w.classList.add('is-visible'));
    }, 400);
  });
})();

/* ── Counter: pop animation at end ──────────────────────────── */
/* (enhances existing counter in animateCounter) */

/* ── Cursor: custom subtle dot ───────────────────────────────── */
(function() {
  const dot = document.createElement('div');
  dot.style.cssText = `
    position: fixed;
    width: 6px;
    height: 6px;
    background: #0F6B3A;
    border-radius: 50%;
    pointer-events: none;
    z-index: 99999;
    transform: translate(-50%, -50%);
    transition: transform 0.1s ease, opacity 0.3s ease, width 0.2s ease, height 0.2s ease;
    opacity: 0;
    mix-blend-mode: multiply;
  `;
  document.body.appendChild(dot);

  document.addEventListener('mousemove', (e) => {
    dot.style.left = e.clientX + 'px';
    dot.style.top  = e.clientY + 'px';
    dot.style.opacity = '1';
  });

  document.querySelectorAll('a, button, .service-card, .tip-card, .why-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.style.width = '14px';
      dot.style.height = '14px';
      dot.style.opacity = '0.5';
    });
    el.addEventListener('mouseleave', () => {
      dot.style.width = '6px';
      dot.style.height = '6px';
      dot.style.opacity = '1';
    });
  });
})();

/* ── Process step: highlight on scroll ─────────────────────── */
const processSteps = document.querySelectorAll('.process-step');
if (processSteps.length) {
  const stepObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.borderTopColor = 'rgba(15,107,58,0.8)';
      } else {
        entry.target.style.borderTopColor = '';
      }
    });
  }, { threshold: 0.6 });

  processSteps.forEach(step => stepObserver.observe(step));
}

/* ── Init: Set hero reveal elements visible early ────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Immediately show above-fold hero content with stagger
  document.querySelectorAll('.hero .reveal-up').forEach((el, i) => {
    const delay = parseInt(el.dataset.delay || '0', 10) + i * 30;
    setTimeout(() => el.classList.add('is-visible'), 200 + delay);
  });
});
