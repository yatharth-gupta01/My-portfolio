/* ===================================================================
   ULTRA-MODERN PORTFOLIO — MASTER JAVASCRIPT
   =================================================================== */

'use strict';

// ─────────────────────────────────────────────────────────────────────
// 1. UTILITIES
// ─────────────────────────────────────────────────────────────────────
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

// ─────────────────────────────────────────────────────────────────────
// 2. LOADER
// ─────────────────────────────────────────────────────────────────────
(function initLoader() {
  const loader = $('#loader');
  const bar    = $('#loader-bar');
  const text   = $('#loader-text');
  const msgs   = ['Initializing...', 'Loading assets...', 'Rendering UI...', 'Almost ready...'];
  let progress = 0;
  let msgIdx   = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18 + 5;
    if (progress >= 100) { progress = 100; clearInterval(interval); }

    bar.style.width = Math.min(progress, 100) + '%';
    const targetMsg = Math.floor((progress / 100) * msgs.length);
    if (targetMsg !== msgIdx && msgs[targetMsg]) {
      msgIdx = targetMsg;
      text.textContent = msgs[msgIdx];
    }

    if (progress >= 100) {
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        initHeroAnimations();
      }, 400);
    }
  }, 80);

  document.body.style.overflow = 'hidden';
})();

// ─────────────────────────────────────────────────────────────────────
// 3. CUSTOM CURSOR
// ─────────────────────────────────────────────────────────────────────
(function initCursor() {
  const dot  = $('#cursor-dot');
  const ring = $('#cursor-ring');

  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;
  let raf;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left  = mouseX + 'px';
    dot.style.top   = mouseY + 'px';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    raf = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Grow ring on hoverable elements
  const hoverEls = 'a, button, .skill-card, .project-card, .tab-btn, .filter-btn, .social-icon, .c-social, .nav-link';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverEls)) ring.classList.add('hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverEls)) ring.classList.remove('hover');
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
})();

// ─────────────────────────────────────────────────────────────────────
// 4. THREE.JS HERO BACKGROUND
// ─────────────────────────────────────────────────────────────────────
function initThreeJS() {
  const canvas = $('#hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 4;

  // --- Glowing Sphere (wireframe / icosahedron) ---
  const geoSphere = new THREE.IcosahedronGeometry(1.2, 4);
  const matSphere = new THREE.MeshPhongMaterial({
    color: 0x6366f1,
    emissive: 0x2d2fa8,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const sphere = new THREE.Mesh(geoSphere, matSphere);
  scene.add(sphere);

  // Inner solid sphere
  const geoInner = new THREE.IcosahedronGeometry(1.0, 2);
  const matInner = new THREE.MeshPhongMaterial({
    color: 0x22d3ee,
    emissive: 0x0d7a8a,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
  });
  const inner = new THREE.Mesh(geoInner, matInner);
  scene.add(inner);

  // --- Particle field ---
  const particleCount = 1800;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 20;
  }
  const geoParticles = new THREE.BufferGeometry();
  geoParticles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const matParticles = new THREE.PointsMaterial({
    color: 0x6366f1,
    size: 0.03,
    transparent: true,
    opacity: 0.5,
  });
  const particles = new THREE.Points(geoParticles, matParticles);
  scene.add(particles);

  // --- Lights ---
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
  scene.add(ambientLight);

  const light1 = new THREE.PointLight(0x6366f1, 2, 10);
  light1.position.set(3, 3, 3);
  scene.add(light1);

  const light2 = new THREE.PointLight(0x22d3ee, 1.5, 10);
  light2.position.set(-3, -3, 2);
  scene.add(light2);

  // --- Mouse tracking ---
  let targetRotX = 0, targetRotY = 0;
  let currentRotX = 0, currentRotY = 0;

  document.addEventListener('mousemove', e => {
    targetRotY = ((e.clientX / window.innerWidth) - 0.5) * 0.8;
    targetRotX = ((e.clientY / window.innerHeight) - 0.5) * 0.5;
  });

  // --- Resize ---
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Animation loop ---
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // Smooth mouse follow
    currentRotX += (targetRotX - currentRotX) * 0.05;
    currentRotY += (targetRotY - currentRotY) * 0.05;

    sphere.rotation.x = currentRotX + frame * 0.002;
    sphere.rotation.y = currentRotY + frame * 0.003;
    inner.rotation.x  = -currentRotX + frame * 0.001;
    inner.rotation.y  = -currentRotY + frame * 0.002;

    particles.rotation.y = frame * 0.0005;
    particles.rotation.x = frame * 0.0002;

    // Pulse glow
    const pulse = Math.sin(frame * 0.03) * 0.5 + 0.5;
    matSphere.opacity  = 0.35 + pulse * 0.2;
    light1.intensity   = 1.5 + pulse * 1;

    renderer.render(scene, camera);
  }
  animate();
}

// ─────────────────────────────────────────────────────────────────────
// 5. TYPING ANIMATION
// ─────────────────────────────────────────────────────────────────────
function initTypingAnimation() {
  const el = $('#typed-text');
  if (!el) return;

  const roles = [
    'Full-Stack Developer',
    'React.js Developer',
    'Java Developer',
    'Problem Solver',
    'Web Application Builder',
    'B.Tech CS Student',
  ];

  let roleIdx = 0, charIdx = 0, isDeleting = false;

  function type() {
    const current = roles[roleIdx];
    if (isDeleting) {
      el.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) { isDeleting = false; roleIdx = (roleIdx + 1) % roles.length; setTimeout(type, 400); return; }
      setTimeout(type, 60);
    } else {
      el.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) { isDeleting = true; setTimeout(type, 1800); return; }
      setTimeout(type, 90);
    }
  }
  setTimeout(type, 600);
}

// ─────────────────────────────────────────────────────────────────────
// 6. HERO REVEAL ANIMATIONS
// ─────────────────────────────────────────────────────────────────────
function initHeroAnimations() {
  const heroEls = $$('.hero-content .reveal-up');
  heroEls.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), i * 120 + 100);
  });
  initThreeJS();
  initTypingAnimation();
}

// ─────────────────────────────────────────────────────────────────────
// 7. INTERSECTION OBSERVER — SCROLL REVEAL
// ─────────────────────────────────────────────────────────────────────
function initScrollReveal() {
  const revealEls = $$('.reveal-up, .reveal-left, .reveal-right, .reveal-timeline');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Don't unobserve — let it stay visible
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => {
    // Skip hero elements — they're handled separately
    if (!el.closest('.hero-section')) observer.observe(el);
  });
}

// ─────────────────────────────────────────────────────────────────────
// 8. NAVBAR — SCROLL + ACTIVE SECTION
// ─────────────────────────────────────────────────────────────────────
function initNavbar() {
  const navbar   = $('#navbar');
  const navLinks = $$('.nav-link');
  const backTop  = $('#back-to-top');
  const sections = $$('section[id]');

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;

        // Solid on scroll
        navbar.classList.toggle('scrolled', scrollY > 60);

        // Back to top visibility
        backTop.classList.toggle('visible', scrollY > 400);

        // Active nav link
        let current = '';
        sections.forEach(section => {
          if (scrollY >= section.offsetTop - 200) current = section.id;
        });
        navLinks.forEach(link => {
          link.classList.toggle('active', link.dataset.section === current);
        });

        ticking = false;
      });
      ticking = true;
    }
  });

  // Smooth scroll nav links
  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(link.dataset.section);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Back to top
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ─────────────────────────────────────────────────────────────────────
// 9. MOBILE MENU
// ─────────────────────────────────────────────────────────────────────
function initMobileMenu() {
  const hamburger  = $('#hamburger');
  const mobileMenu = $('#mobile-menu');
  const closeBtn   = $('#mobile-close');
  const mobileLinks = $$('.mobile-link');

  function openMenu() {
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      closeMenu();
      const href = link.getAttribute('href');
      const target = document.querySelector(href);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 300);
    });
  });

  // Close on overlay click
  mobileMenu.addEventListener('click', e => { if (e.target === mobileMenu) closeMenu(); });
}

// ─────────────────────────────────────────────────────────────────────
// 10. THEME TOGGLE
// ─────────────────────────────────────────────────────────────────────
function initThemeToggle() {
  const toggle = $('#theme-toggle');
  const icon   = $('#theme-icon');
  const html   = document.documentElement;

  // Persist theme
  const saved  = localStorage.getItem('portfolio-theme') || 'dark';
  html.setAttribute('data-theme', saved);
  icon.className = saved === 'dark' ? 'fas fa-moon' : 'fas fa-sun';

  toggle.addEventListener('click', () => {
    const isDark = html.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    icon.className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    localStorage.setItem('portfolio-theme', newTheme);
  });
}

// ─────────────────────────────────────────────────────────────────────
// 11. ANIMATED STAT COUNTERS
// ─────────────────────────────────────────────────────────────────────
function initCounters() {
  const counters = $$('.stat-num');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const step   = target / (duration / 16);
      let current  = 0;

      const update = () => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current).toLocaleString();
        if (current < target) requestAnimationFrame(update);
        else el.textContent = target.toLocaleString();
      };
      update();
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

// ─────────────────────────────────────────────────────────────────────
// 12. SKILL BARS ANIMATION
// ─────────────────────────────────────────────────────────────────────
function initSkillBars() {
  const bars = $$('.skill-bar');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bar = entry.target;
      const width = bar.dataset.width;
      setTimeout(() => { bar.style.width = width + '%'; }, 200);
      observer.unobserve(bar);
    });
  }, { threshold: 0.3 });

  bars.forEach(b => observer.observe(b));
}

// ─────────────────────────────────────────────────────────────────────
// 13. SKILLS TAB FILTER
// ─────────────────────────────────────────────────────────────────────
function initSkillTabs() {
  const tabs   = $$('.tab-btn');
  const cards  = $$('.skill-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const filter = tab.dataset.tab;
      cards.forEach(card => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !matches);
        if (matches) {
          // Re-trigger reveal
          card.classList.remove('visible');
          setTimeout(() => card.classList.add('visible'), 50);
        }
      });
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// 14. PROJECT FILTER TABS
// ─────────────────────────────────────────────────────────────────────
function initProjectFilters() {
  const btns    = $$('.filter-btn');
  const cards   = $$('.project-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.dataset.filter;
      cards.forEach((card, i) => {
        const matches = filter === 'all' || card.dataset.type === filter;
        card.classList.toggle('hidden', !matches);
        if (matches) {
          card.style.setProperty('--delay', (i * 0.07) + 's');
          card.classList.remove('visible');
          setTimeout(() => card.classList.add('visible'), 60 + i * 60);
        }
      });
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// 15. VANILLA TILT (PROFILE CARD)
// ─────────────────────────────────────────────────────────────────────
function initTilt() {
  if (typeof VanillaTilt === 'undefined') return;
  VanillaTilt.init(document.querySelectorAll('.profile-card'), {
    max: 12,
    speed: 400,
    glare: true,
    'max-glare': 0.15,
    scale: 1.02,
  });
}

// ─────────────────────────────────────────────────────────────────────
// 16. MAGNETIC BUTTONS
// ─────────────────────────────────────────────────────────────────────
function initMagneticButtons() {
  const magnets = $$('.magnetic');

  magnets.forEach(magnet => {
    magnet.addEventListener('mousemove', e => {
      const rect   = magnet.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) * 0.3;
      const dy     = (e.clientY - cy) * 0.3;
      magnet.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    magnet.addEventListener('mouseleave', () => {
      magnet.style.transform = '';
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// 17. CONTACT FORM
// ─────────────────────────────────────────────────────────────────────
function initContactForm() {
  const form    = $('#contact-form');
  const submit  = $('#contact-submit');
  const success = $('#form-success');
  if (!form) return;

  // ─────────────────────────────────────────────────────
  // FORMSPREE SETUP:
  // 1. Go to https://formspree.io and sign up (free)
  // 2. Click "New Form" → name it "Portfolio Contact"
  // 3. Copy the endpoint ID (the part after /f/)
  // 4. Replace YOUR_FORMSPREE_ID below with that ID
  // ─────────────────────────────────────────────────────
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mgoryrla';

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const btnText    = submit.querySelector('.btn-text');
    const btnLoading = submit.querySelector('.btn-loading');

    // Show loading spinner
    btnText.style.display    = 'none';
    btnLoading.style.display = 'inline-flex';
    submit.disabled          = true;

    try {
      const data = new FormData(form);

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method:  'POST',
        body:    data,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        // Success — show confirmation, reset form
        success.style.display = 'flex';
        form.reset();
        setTimeout(() => { success.style.display = 'none'; }, 6000);
      } else {
        const json = await response.json();
        const msg  = json.errors ? json.errors.map(e => e.message).join(', ') : 'Something went wrong. Please try again.';
        alert('Message not sent: ' + msg);
      }
    } catch (err) {
      alert('Network error. Please check your connection and try again.');
    } finally {
      btnText.style.display    = 'inline-flex';
      btnLoading.style.display = 'none';
      submit.disabled          = false;
    }
  });
}

// ─────────────────────────────────────────────────────────────────────
// 18. FOOTER YEAR
// ─────────────────────────────────────────────────────────────────────
function initFooterYear() {
  const el = $('#footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

// ─────────────────────────────────────────────────────────────────────
// 19. HERO PARTICLES (CSS-based fallback)
// ─────────────────────────────────────────────────────────────────────
function initHeroParticles() {
  const container = $('#hero-particles');
  if (!container) return;

  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.style.cssText = `
      position: absolute;
      width: ${Math.random() * 3 + 1}px;
      height: ${Math.random() * 3 + 1}px;
      background: ${Math.random() > 0.5 ? '#6366f1' : '#22d3ee'};
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      opacity: ${Math.random() * 0.5 + 0.1};
      animation: float-particle ${Math.random() * 8 + 6}s ease-in-out infinite alternate;
      animation-delay: ${Math.random() * 5}s;
    `;
    container.appendChild(p);
  }

  // Inject keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes float-particle {
      0%   { transform: translateY(0) translateX(0); }
      100% { transform: translateY(-40px) translateX(20px); }
    }
  `;
  document.head.appendChild(style);
}

// ─────────────────────────────────────────────────────────────────────
// 20. SMOOTH SCROLL FOOTER LINKS
// ─────────────────────────────────────────────────────────────────────
function initFooterLinks() {
  $$('.footer-links a').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// 21. PROJECT CARD TILT (LIGHT)
// ─────────────────────────────────────────────────────────────────────
function initProjectCardHover() {
  $$('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-8px) scale(1.01) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ─────────────────────────────────────────────────────────────────────
// 22. WHATSAPP WIDGET
// ─────────────────────────────────────────────────────────────────────
function initWhatsApp() {
  const fab     = $('#wa-fab');
  const popup   = $('#wa-popup');
  const closeBtn= $('#wa-close');
  const sendBtn = $('#wa-send');
  const phoneEl = $('#wa-phone');
  const msgEl   = $('#wa-message');
  const errorEl = $('#wa-error');
  const badge   = $('#wa-badge');

  // ── Your WhatsApp number (country code + number, no + or spaces) ──
  const MY_WA_NUMBER = '917617787544';

  if (!fab || !popup) return;

  let isOpen = false;

  function openPopup() {
    isOpen = true;
    popup.classList.add('open');
    fab.setAttribute('aria-expanded', 'true');
    // Remove badge once opened
    if (badge) {
      badge.style.animation = 'none';
      badge.style.transform = 'scale(0)';
      badge.style.opacity   = '0';
      setTimeout(() => badge.remove(), 300);
    }
    // Focus first input for accessibility
    setTimeout(() => phoneEl && phoneEl.focus(), 350);
  }

  function closePopup() {
    isOpen = false;
    popup.classList.remove('open');
    fab.setAttribute('aria-expanded', 'false');
    hideError();
  }

  function showError() {
    errorEl.style.display = 'flex';
    phoneEl.style.borderColor = '#f87171';
    msgEl.style.borderColor   = '#f87171';
  }

  function hideError() {
    errorEl.style.display = 'none';
    phoneEl.style.borderColor = '';
    msgEl.style.borderColor   = '';
  }

  // ── Build WhatsApp URL and open in new tab ──
  function sendWhatsApp() {
    const phone   = phoneEl.value.trim();
    const message = msgEl.value.trim();

    if (!phone || !message) {
      showError();
      return;
    }
    hideError();

    const prefilledText =
      `Hi Yatharth, I visited your portfolio. My number is ${phone}. Message: ${message}`;

    const url = `https://wa.me/${MY_WA_NUMBER}?text=${encodeURIComponent(prefilledText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    // Reset after send
    phoneEl.value = '';
    msgEl.value   = '';
    setTimeout(closePopup, 400);
  }

  // Event listeners
  fab.addEventListener('click', () => isOpen ? closePopup() : openPopup());
  closeBtn.addEventListener('click', closePopup);
  sendBtn.addEventListener('click', sendWhatsApp);

  // Clear error on typing
  phoneEl.addEventListener('input', hideError);
  msgEl.addEventListener('input', hideError);

  // Send on Enter (Ctrl + Enter in textarea)
  phoneEl.addEventListener('keydown', e => { if (e.key === 'Enter') sendWhatsApp(); });
  msgEl.addEventListener('keydown',   e => { if (e.key === 'Enter' && e.ctrlKey) sendWhatsApp(); });

  // Close when clicking outside
  document.addEventListener('click', e => {
    if (isOpen && !e.target.closest('#wa-widget')) closePopup();
  });

  // Close on Escape
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) closePopup(); });
}

// ─────────────────────────────────────────────────────────────────────
// 23. INIT ALL
// ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initNavbar();
  initMobileMenu();
  initThemeToggle();
  initCounters();
  initSkillBars();
  initSkillTabs();
  initProjectFilters();
  initTilt();
  initMagneticButtons();
  initContactForm();
  initFooterYear();
  initHeroParticles();
  initFooterLinks();
  initProjectCardHover();
  initWhatsApp();

  // Mark all project cards visible initially
  setTimeout(() => {
    $$('.project-card').forEach((card, i) => {
      setTimeout(() => card.classList.add('visible'), i * 100);
    });
  }, 200);
});

