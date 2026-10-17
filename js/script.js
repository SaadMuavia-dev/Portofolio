/* ===================================================
   CyberNest — Main JavaScript
   =================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', function () {
    setTimeout(() => preloader && preloader.classList.add('loaded'), 300);
  });
  // fallback in case 'load' already fired
  if (document.readyState === 'complete') {
    setTimeout(() => preloader && preloader.classList.add('loaded'), 300);
  }

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById('mainNavbar');
  function handleNavScroll() {
    if (!navbar) return;
    window.scrollY > 40 ? navbar.classList.add('scrolled') : navbar.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleNavScroll);
  handleNavScroll();

  /* Close mobile menu on link click */
  document.querySelectorAll('.navbar-collapse .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const collapse = document.querySelector('.navbar-collapse.show');
      if (collapse && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(collapse).hide();
      }
    });
  });

  /* ---------- Scroll-to-top button ---------- */
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      window.scrollY > 400 ? scrollTopBtn.classList.add('show') : scrollTopBtn.classList.remove('show');
    });
    scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }


  /* ---------- Scroll Reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('active'));
  }

  /* ---------- Animated Counters ---------- */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => counterIO.observe(c));
  }
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-counter'), 10) || 0;
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Animated Skill Bars ---------- */
  const skillBars = document.querySelectorAll('.skill-bar-fill');
  if (skillBars.length) {
    const skillIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const fill = entry.target;
          fill.style.width = fill.getAttribute('data-percent') + '%';
          skillIO.unobserve(fill);
        }
      });
    }, { threshold: 0.4 });
    skillBars.forEach(b => skillIO.observe(b));
  }

  /* ---------- Typing Animation (hero) ---------- */
  const typedEl = document.getElementById('heroTyped');
  if (typedEl) {
    const words = JSON.parse(typedEl.getAttribute('data-words') || '[]');
    let wordIndex = 0, charIndex = 0, deleting = false;
    function typeLoop() {
      const current = words[wordIndex % words.length];
      if (!deleting) {
        charIndex++;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(typeLoop, 1500);
          return;
        }
      } else {
        charIndex--;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex++;
        }
      }
      setTimeout(typeLoop, deleting ? 45 : 90);
    }
    if (words.length) typeLoop();
  }

  /* ---------- Clay Ball Background (Canvas) ---------- */
  const canvas = document.getElementById('particle-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // [light, base, dark, shadow] tints for each clay colour
    const palette = [
      ['#d9d2ff', '#a99bff', '#7c6cf2', 'rgba(124,108,242,0.35)'],
      ['#ffd0e2', '#ff9dc2', '#e8649a', 'rgba(255,127,174,0.35)'],
      ['#c8f7e6', '#7fe0bd', '#3fb48a', 'rgba(79,209,165,0.35)'],
      ['#d3ebff', '#8fc7fa', '#4a97e0', 'rgba(94,176,245,0.35)'],
      ['#fff0bd', '#ffd36e', '#f0a830', 'rgba(255,191,77,0.38)']
    ];
    let balls = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    function initBalls() {
      const count = Math.max(6, Math.min(14, Math.floor(window.innerWidth / 110)));
      balls = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 28 + 16,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        c: palette[i % palette.length]
      }));
    }
    function drawBall(b) {
      const [light, base, dark, shadow] = b.c;
      ctx.save();
      ctx.shadowColor = shadow;
      ctx.shadowBlur = b.r * 0.9;
      ctx.shadowOffsetX = b.r * 0.35;
      ctx.shadowOffsetY = b.r * 0.35;
      const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, light);
      g.addColorStop(0.55, base);
      g.addColorStop(1, dark);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
      // soft white highlight blob on top-left, like glossy clay
      ctx.beginPath();
      ctx.ellipse(b.x - b.r * 0.38, b.y - b.r * 0.42, b.r * 0.28, b.r * 0.18, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fill();
    }
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      balls.forEach(b => {
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r || b.x > canvas.width - b.r) b.vx *= -1;
        if (b.y < b.r || b.y > canvas.height - b.r) b.vy *= -1;
        drawBall(b);
      });
      if (!prefersReduced) requestAnimationFrame(draw);
    }
    resize();
    initBalls();
    draw();
    window.addEventListener('resize', () => { resize(); initBalls(); if (prefersReduced) draw(); });
  }

  /* ---------- Testimonial Auto-Slide (Bootstrap Carousel) ---------- */
  const testimonialCarouselEl = document.getElementById('testimonialCarousel');
  if (testimonialCarouselEl && window.bootstrap) {
    new bootstrap.Carousel(testimonialCarouselEl, {
      interval: 2000,
      pause: 'hover',
      ride: 'carousel',
      wrap: true
    });
  }

  /* ---------- Contact Form (static-site friendly demo handler) ---------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin me-2"></i>Sending...';
      btn.disabled = true;
      setTimeout(() => {
        const successBox = document.getElementById('formSuccess');
        if (successBox) successBox.classList.remove('d-none');
        contactForm.reset();
        btn.innerHTML = originalText;
        btn.disabled = false;
        setTimeout(() => successBox && successBox.classList.add('d-none'), 5000);
      }, 1200);
    });
  }

  /* ---------- Set active nav link based on current page ---------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-premium .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) link.classList.add('active');
  });

  /* ---------- Lazy-load images already handled via loading="lazy" attribute ---------- */

});
/* ---------- Hero Carousel Auto-Slide (2s) ---------- */
const heroCarouselEl = document.getElementById('heroCarousel');
if (heroCarouselEl && window.bootstrap) {
  new bootstrap.Carousel(heroCarouselEl, {
    interval: 4000,
    pause: 'hover',
    ride: 'carousel',
    wrap: true
  });
}
