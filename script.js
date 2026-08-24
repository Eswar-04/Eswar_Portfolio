/* ============================================================
   ESWAR PORTFOLIO — ADVANCED 3D INTERACTIONS & ANIMATIONS
   ============================================================ */

'use strict';

/* ============================================================
   1. LOADER
   ============================================================ */
window.addEventListener('load', () => {
  document.body.classList.add('loading');
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hidden');
    document.body.classList.remove('loading');
    initHeroAnimations();
  }, 2000);
});

/* ============================================================
   2. CUSTOM CURSOR
   ============================================================ */
const cursorDot  = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

window.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left  = mouseX + 'px';
  cursorDot.style.top   = mouseY + 'px';
});

// Smooth ring follow
function animateCursor() {
  const dx = mouseX - ringX;
  const dy = mouseY - ringY;
  ringX += dx * 0.12;
  ringY += dy * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Hide on leave, show on enter
document.addEventListener('mouseleave', () => {
  cursorDot.style.opacity  = '0';
  cursorRing.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorDot.style.opacity  = '1';
  cursorRing.style.opacity = '1';
});

/* ============================================================
   3. THREE.JS PARTICLE BACKGROUND
   ============================================================ */
(function initParticles() {
  const canvas   = document.getElementById('bgCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  // Geometry — scattered points
  const count    = 2200;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors    = new Float32Array(count * 3);
  const sizes     = new Float32Array(count);

  const palette = [
    new THREE.Color('#7c3aed'),
    new THREE.Color('#a855f7'),
    new THREE.Color('#ec4899'),
    new THREE.Color('#06b6d4'),
    new THREE.Color('#c084fc'),
  ];

  for (let i = 0; i < count; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 120;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = Math.random() * 2.5 + 0.5;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    size: 0.25,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // Mouse influence
  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Animate
  let t = 0;
  function renderParticles() {
    requestAnimationFrame(renderParticles);
    t += 0.0004;

    particles.rotation.y = t + mx * 0.08;
    particles.rotation.x = t * 0.4 + my * 0.04;

    // Breathe effect
    const scale = 1 + Math.sin(t * 3) * 0.015;
    particles.scale.set(scale, scale, scale);

    renderer.render(scene, camera);
  }
  renderParticles();
})();

/* ============================================================
   4. NAVBAR — scroll behaviour + active link
   ============================================================ */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  // Sticky style
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link highlight
  let current = '';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) current = sec.getAttribute('id');
  });
  navLinks.forEach(a => {
    a.classList.remove('active');
    if (a.getAttribute('href') === '#' + current) a.classList.add('active');
  });
});

/* ============================================================
   5. HAMBURGER MOBILE MENU
   ============================================================ */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mob-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* ============================================================
   6. TYPED TEXT EFFECT (Hero Role)
   ============================================================ */
const phrases = [
  'Full-Stack Applications.',
  'Microservices Platforms.',
  'AI-Powered Systems.',
  'RAG & GenAI Pipelines.',
  'Cloud-Native Solutions.',
  'Event-Driven Backends.',
];

let phraseIdx = 0, charIdx = 0, deleting = false;
const typedEl = document.getElementById('typedText');

function typeLoop() {
  if (!typedEl) return;
  const current = phrases[phraseIdx];

  if (!deleting) {
    typedEl.textContent = current.slice(0, ++charIdx);
    if (charIdx === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1800);
      return;
    }
    setTimeout(typeLoop, 65);
  } else {
    typedEl.textContent = current.slice(0, --charIdx);
    if (charIdx === 0) {
      deleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      setTimeout(typeLoop, 400);
      return;
    }
    setTimeout(typeLoop, 35);
  }
}

function initHeroAnimations() {
  typeLoop();
  triggerRevealOnLoad();
}

/* ============================================================
   7. 3D TILT ON HERO CARD
   ============================================================ */
const hero3dCard = document.getElementById('hero3dCard');
if (hero3dCard) {
  const heroVisual = hero3dCard.parentElement;
  heroVisual.addEventListener('mousemove', e => {
    const rect   = heroVisual.getBoundingClientRect();
    const xRel   = (e.clientX - rect.left) / rect.width  - 0.5;
    const yRel   = (e.clientY - rect.top)  / rect.height - 0.5;
    const rotX   = -yRel * 22;
    const rotY   =  xRel * 22;
    hero3dCard.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.04,1.04,1.04)`;
  });
  heroVisual.addEventListener('mouseleave', () => {
    hero3dCard.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    hero3dCard.style.transition = 'transform 0.6s cubic-bezier(0.4,0,0.2,1)';
    setTimeout(() => { hero3dCard.style.transition = 'transform 0.1s ease-out'; }, 600);
  });
}

/* ============================================================
   8. 3D TILT ON ABOUT CARD
   ============================================================ */
const aboutCard = document.getElementById('aboutCard');
if (aboutCard) {
  const inner = aboutCard.querySelector('.about-card-inner');
  aboutCard.addEventListener('mousemove', e => {
    const rect = aboutCard.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width  - 0.5;
    const yRel = (e.clientY - rect.top)  / rect.height - 0.5;
    inner.style.transform = `perspective(700px) rotateX(${-yRel * 14}deg) rotateY(${xRel * 14}deg)`;
  });
  aboutCard.addEventListener('mouseleave', () => {
    inner.style.transition = 'transform 0.5s ease';
    inner.style.transform  = 'perspective(700px) rotateX(0) rotateY(0)';
    setTimeout(() => { inner.style.transition = ''; }, 500);
  });
}

/* ============================================================
   9. 3D TILT ON PROJECT CARDS
   ============================================================ */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width  - 0.5;
    const yRel = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `translateY(-12px) rotateX(${-yRel * 10}deg) rotateY(${xRel * 10}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transition = 'transform 0.5s ease';
    card.style.transform  = 'translateY(0) rotateX(0) rotateY(0) scale(1)';
    setTimeout(() => { card.style.transition = ''; }, 500);
  });
});

/* ============================================================
   10. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Stagger siblings
      const siblings = entry.target.parentElement.querySelectorAll(
        '.reveal-up:not(.visible), .reveal-left:not(.visible), .reveal-right:not(.visible)'
      );
      siblings.forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 120);
      });
    }
  });
}, { threshold: 0.12 });

function observeRevealElements() {
  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });
}

function triggerRevealOnLoad() {
  // Immediately reveal hero elements
  document.querySelectorAll('#hero .reveal-up, #hero .reveal-left, #hero .reveal-right').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), i * 150);
  });
  observeRevealElements();
}

/* ============================================================
   11. COUNTER ANIMATION (About Stats)
   ============================================================ */
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.qstat-num').forEach(el => {
        const target = parseInt(el.getAttribute('data-target'));
        animateCounter(el, target);
      });
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const aboutQuickStats = document.querySelector('.about-quick-stats');
if (aboutQuickStats) counterObserver.observe(aboutQuickStats);

function animateCounter(el, target) {
  let start = 0;
  const duration = 1500;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

/* ============================================================
   12. SKILL PILL ENTRANCE STAGGER
   ============================================================ */
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const pills = entry.target.querySelectorAll('.skill-pill');
      pills.forEach((pill, i) => {
        pill.style.opacity   = '0';
        pill.style.transform = 'translateY(20px) scale(0.9)';
        setTimeout(() => {
          pill.style.transition = `opacity 0.4s ease ${i * 0.06}s, transform 0.4s ease ${i * 0.06}s`;
          pill.style.opacity   = '1';
          pill.style.transform = 'translateY(0) scale(1)';
        }, i * 60 + 200);
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.skill-category').forEach(cat => skillObserver.observe(cat));

/* ============================================================
   13. PROJECT CARD ENTRANCE
   ============================================================ */
const projectObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = parseFloat(getComputedStyle(entry.target).getPropertyValue('--delay')) || 0;
      setTimeout(() => {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
      }, delay * 1000);
      projectObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.project-card').forEach(card => {
  card.style.opacity   = '0';
  card.style.transform = 'translateY(60px)';
  card.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.4,0,0.2,1)';
  projectObserver.observe(card);
});

/* ============================================================
   14. TIMELINE CARD ANIMATION
   ============================================================ */
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateX(0)';
      timelineObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.timeline-item').forEach(item => {
  item.style.opacity   = '0';
  item.style.transform = 'translateX(-40px)';
  item.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.4,0,0.2,1)';
  timelineObserver.observe(item);
});

/* ============================================================
   15. EDU CARD ANIMATION
   ============================================================ */
const eduObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 150);
      eduObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.edu-card, .ach-card').forEach(card => {
  card.style.opacity   = '0';
  card.style.transform = 'translateY(40px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.4,0,0.2,1)';
  eduObserver.observe(card);
});

/* ============================================================
   16. CONTACT FORM — submit handler (EmailJS)
   ============================================================ */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn  = contactForm.querySelector('.form-submit');
    const span = btn.querySelector('span');
    const icon = btn.querySelector('i');

    btn.disabled     = true;
    span.textContent = 'Sending...';
    icon.className   = 'fas fa-spinner fa-spin';

    const templateParams = {
      from_name:  document.getElementById('name').value,
      from_email: document.getElementById('email').value,
      title:      document.getElementById('subject').value,
      message:    document.getElementById('message').value,
    };

    emailjs.send('service_5dbiqja', 'template_neci2jh', templateParams)
      .then(() => {
        span.textContent = 'Message Sent!';
        icon.className   = 'fas fa-check';
        btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
        btn.style.boxShadow  = '0 0 30px rgba(34,197,94,0.4)';

        setTimeout(() => {
          span.textContent     = 'Send Message';
          icon.className       = 'fas fa-paper-plane';
          btn.disabled         = false;
          btn.style.background = '';
          btn.style.boxShadow  = '';
          contactForm.reset();
        }, 3000);
      })
      .catch(() => {
        span.textContent     = 'Failed. Try again.';
        icon.className       = 'fas fa-exclamation-triangle';
        btn.style.background = 'linear-gradient(135deg,#ef4444,#dc2626)';

        setTimeout(() => {
          span.textContent     = 'Send Message';
          icon.className       = 'fas fa-paper-plane';
          btn.disabled         = false;
          btn.style.background = '';
        }, 3000);
      });
  });
}

/* ============================================================
   17. SMOOTH SCROLL for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================================
   18. PARALLAX HERO CONTENT on scroll
   ============================================================ */
const heroContent = document.querySelector('.hero-content');
const heroVisualEl = document.querySelector('.hero-visual');
let isTiltingHero = false;

document.querySelector('.hero-visual')?.addEventListener('mouseenter', () => { isTiltingHero = true; });
document.querySelector('.hero-visual')?.addEventListener('mouseleave', () => { isTiltingHero = false; });

window.addEventListener('scroll', () => {
  const scrollY = window.pageYOffset;
  if (scrollY < window.innerHeight) {
    if (heroContent) heroContent.style.transform = `translateY(${scrollY * 0.18}px)`;
    if (heroVisualEl && !isTiltingHero) {
      heroVisualEl.style.transform = `translateY(${scrollY * 0.1}px)`;
    }
  }
}, { passive: true });

/* ============================================================
   19. GLOWING CURSOR TRAIL
   ============================================================ */
const trailColors = ['#7c3aed', '#a855f7', '#ec4899', '#c084fc', '#06b6d4'];
let trailIdx = 0;

function createTrailDot(x, y) {
  const dot = document.createElement('div');
  dot.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${trailColors[trailIdx % trailColors.length]};
    pointer-events: none;
    z-index: 9998;
    transform: translate(-50%,-50%) scale(1);
    opacity: 0.8;
    transition: opacity 0.6s ease, transform 0.6s ease;
  `;
  document.body.appendChild(dot);
  trailIdx++;

  requestAnimationFrame(() => {
    dot.style.opacity   = '0';
    dot.style.transform = 'translate(-50%,-50%) scale(2.5)';
  });

  setTimeout(() => dot.remove(), 700);
}

let lastTrailTime = 0;
window.addEventListener('mousemove', e => {
  const now = Date.now();
  if (now - lastTrailTime > 40) {
    createTrailDot(e.clientX, e.clientY);
    lastTrailTime = now;
  }
});

/* ============================================================
   20. SECTION BG GRADIENT SHIFT on scroll
   ============================================================ */
const sectionColors = {
  hero:       ['#060610', '#0a0a1a'],
  about:      ['#07071a', '#0c0c20'],
  skills:     ['#0a0a1a', '#0d0d22'],
  experience: ['#070714', '#0b0b1e'],
  projects:   ['#0a0a1a', '#0d0d22'],
  education:  ['#07071a', '#0c0c20'],
  contact:    ['#060610', '#0a0a1a'],
};

/* ============================================================
   21. MAGNETIC BUTTONS
   ============================================================ */
document.querySelectorAll('.btn-primary, .btn-secondary, .btn-hire, .social-icon').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const xRel = (e.clientX - rect.left - rect.width  / 2) * 0.3;
    const yRel = (e.clientY - rect.top  - rect.height / 2) * 0.3;
    btn.style.transform = `translate(${xRel}px, ${yRel}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform 0.4s cubic-bezier(0.4,0,0.2,1)';
    btn.style.transform  = 'translate(0,0)';
    setTimeout(() => { btn.style.transition = ''; }, 400);
  });
});

/* ============================================================
   22. SKILL PILL TOOLTIP (level indicator)
   ============================================================ */
document.querySelectorAll('.skill-pill[data-level]').forEach(pill => {
  const level = pill.getAttribute('data-level');
  const tooltip = document.createElement('div');
  tooltip.textContent = level + '%';
  tooltip.style.cssText = `
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%) scale(0.8);
    background: rgba(10,10,26,0.95);
    border: 1px solid rgba(124,58,237,0.4);
    color: #c084fc;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease, transform 0.2s ease;
    white-space: nowrap;
    z-index: 100;
    backdrop-filter: blur(10px);
  `;
  pill.style.position = 'relative';
  pill.appendChild(tooltip);

  pill.addEventListener('mouseenter', () => {
    tooltip.style.opacity   = '1';
    tooltip.style.transform = 'translateX(-50%) scale(1)';
  });
  pill.addEventListener('mouseleave', () => {
    tooltip.style.opacity   = '0';
    tooltip.style.transform = 'translateX(-50%) scale(0.8)';
  });
});

/* ============================================================
   23. FLOATING PARTICLE BURSTS on click
   ============================================================ */
document.addEventListener('click', e => {
  if (e.target.tagName === 'CANVAS') return;
  const colors = ['#7c3aed', '#ec4899', '#a855f7', '#06b6d4', '#f59e0b'];
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('div');
    const angle = (i / 10) * Math.PI * 2;
    const dist  = 40 + Math.random() * 40;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    p.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: ${4 + Math.random() * 4}px;
      height: ${4 + Math.random() * 4}px;
      border-radius: 50%;
      background: ${colors[i % colors.length]};
      pointer-events: none;
      z-index: 9997;
      transform: translate(-50%,-50%);
      transition: transform 0.6s cubic-bezier(0.4,0,0.2,1), opacity 0.6s ease;
    `;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`;
      p.style.opacity   = '0';
    });
    setTimeout(() => p.remove(), 700);
  }
});

/* ============================================================
   24. HIGHLIGHT ITEM hover sound-pulse (visual)
   ============================================================ */
document.querySelectorAll('.highlight-item').forEach(item => {
  item.addEventListener('mouseenter', () => {
    item.style.boxShadow = '0 0 20px rgba(124,58,237,0.2)';
  });
  item.addEventListener('mouseleave', () => {
    item.style.boxShadow = '';
  });
});

/* ============================================================
   25. ACHIEVEMENTS COUNTER on scroll
   ============================================================ */
const achObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.ach-card').forEach((card, i) => {
        card.style.transitionDelay = `${i * 0.15}s`;
      });
    }
  });
}, { threshold: 0.2 });

const achGrid = document.querySelector('.achievements-grid');
if (achGrid) achObserver.observe(achGrid);

/* ============================================================
   26. ORBIT ITEMS — counter-rotation fix via JS
   ============================================================ */
const orbitItems = document.querySelectorAll('.orbit-item');
// CSS handles orbiting; JS ensures individual item rotation stays readable
// (CSS animation handles this via keyframes, nothing extra needed)

/* ============================================================
   27. PAGE PROGRESS BAR
   ============================================================ */
const progressBar = document.createElement('div');
progressBar.style.cssText = `
  position: fixed;
  top: 0; left: 0;
  height: 3px;
  background: linear-gradient(90deg, #7c3aed, #ec4899, #06b6d4);
  z-index: 10001;
  transition: width 0.1s ease;
  width: 0%;
  box-shadow: 0 0 10px rgba(124,58,237,0.6);
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
  const doc = document.documentElement;
  const scrollTop    = window.pageYOffset;
  const scrollHeight = doc.scrollHeight - doc.clientHeight;
  const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  progressBar.style.width = pct + '%';
}, { passive: true });

/* ============================================================
   28. SECTION TAG GLITTER EFFECT
   ============================================================ */
document.querySelectorAll('.section-tag').forEach(tag => {
  tag.addEventListener('mouseenter', () => {
    tag.style.background = 'rgba(168,85,247,0.2)';
    tag.style.boxShadow  = '0 0 20px rgba(168,85,247,0.3)';
  });
  tag.addEventListener('mouseleave', () => {
    tag.style.background = '';
    tag.style.boxShadow  = '';
  });
});

/* ============================================================
   29. CONTACT FORM INPUT ANIMATIONS
   ============================================================ */
document.querySelectorAll('.form-group input, .form-group textarea').forEach(input => {
  const label = input.previousElementSibling;
  input.addEventListener('focus', () => {
    if (label) {
      label.style.color = '#a855f7';
      label.style.transition = 'color 0.3s';
    }
  });
  input.addEventListener('blur', () => {
    if (label) label.style.color = '';
  });
});

/* ============================================================
   30. PERFORMANCE — reduce motion support
   ============================================================ */
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.style.setProperty('--transition-speed', '0.01ms');
  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    el.style.opacity   = '1';
    el.style.transform = 'none';
  });
}

/* ============================================================
   31. INIT — run everything after DOM ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  observeRevealElements();

  // Greet in console
  console.log(
    '%c Muthu Eswar U — Portfolio ',
    'background: linear-gradient(135deg,#7c3aed,#ec4899); color:#fff; font-size:18px; font-weight:800; padding:10px 20px; border-radius:8px;'
  );
  console.log(
    '%c Software Engineer | Full-Stack | Microservices | AI/GenAI ',
    'color:#a855f7; font-size:12px;'
  );
  console.log('%c muthueswar04@gmail.com', 'color:#64748b;');
});

/* ============================================================
   32. ARCHITECTURE MODALS
   ============================================================ */
(function initModals() {
  // Open modal on Architecture button click
  document.querySelectorAll('.arch-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const modalId = btn.getAttribute('data-modal');
      const modal   = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      // Trap focus inside modal
      const focusable = modal.querySelectorAll('button, a, input, textarea, [tabindex]');
      if (focusable.length) focusable[0].focus();
    });
  });

  // Close modal on backdrop click
  document.querySelectorAll('.arch-modal-backdrop').forEach(bd => {
    bd.addEventListener('click', () => closeAllModals());
  });

  // Close modal on × button
  document.querySelectorAll('.arch-modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeAllModals());
  });

  // Close modal on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllModals();
  });

  function closeAllModals() {
    document.querySelectorAll('.arch-modal.open').forEach(m => {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }

  // Animate arch nodes on modal open (stagger entrance)
  const modalObserver = new MutationObserver(mutations => {
    mutations.forEach(m => {
      if (m.type === 'attributes' && m.attributeName === 'class') {
        const modal = m.target;
        if (modal.classList.contains('open')) {
          const nodes = modal.querySelectorAll('.arch-node, .arch-arrow-wrap, .arch-split-arrows');
          nodes.forEach((node, i) => {
            node.style.opacity   = '0';
            node.style.transform = 'translateY(16px)';
            node.style.transition = 'none';
            setTimeout(() => {
              node.style.transition = `opacity 0.4s ease ${i * 0.07}s, transform 0.4s ease ${i * 0.07}s`;
              node.style.opacity   = '1';
              node.style.transform = 'translateY(0)';
            }, 50);
          });
        }
      }
    });
  });

  document.querySelectorAll('.arch-modal').forEach(m => {
    modalObserver.observe(m, { attributes: true });
  });
})();

/* ============================================================
   33. RESUME MODAL (FAB + View/Download)
   ============================================================ */
(function initResumeModal() {
  const modal       = document.getElementById('resumeModal');
  const closeBtn    = modal ? modal.querySelector('.resume-modal-close') : null;
  const backdrop    = modal ? modal.querySelector('.resume-modal-backdrop') : null;

  function openResume() {
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeBtn && closeBtn.focus(), 350);
  }

  function closeResume() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeResume);
  if (backdrop) backdrop.addEventListener('click', closeResume);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeResume();
  });

  // Wire ALL [data-open-resume] triggers (nav button + contact button)
  document.querySelectorAll('[data-open-resume]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); openResume(); });
  });
})();

/* ============================================================
   34. RESUME DOWNLOAD (Direct PDF Download)
   ============================================================ */
(function initResumeDownload() {
  const printBtn = document.getElementById('resumePrintBtn');
  
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = './ESWAR_RESUME.pdf';
      link.download = 'Muthu_Eswar_U_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }
})();
