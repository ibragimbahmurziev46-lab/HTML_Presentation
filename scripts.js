(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let w, h;
  const PARTICLE_COUNT = 60;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.1
    };
  }

  function init() {
    resize();
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 229, 255, ${p.alpha})`;
      ctx.fill();
    }

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124, 77, 255, ${0.06 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();

const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let currentSlide = 0;
let isTransitioning = false;
const TRANSITION_DURATION = 900;

const progressBar = document.getElementById('progressBar');
const counterText = document.getElementById('counterText');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

const slideTitles = [
  'ingurok.ing',
  'Проблема',
  'Решение',
  'Product Vision',
  'Целевая аудитория',
  'Эпики',
  'Пользовательские истории',
  'Критерии приёмки',
  'Зависимости',
  'Приоритизация',
  'Финал'
];

// Build TOC
const tocList = document.getElementById('tocList');
slideTitles.forEach((title, i) => {
  const li = document.createElement('li');
  li.className = 'toc-item' + (i === 0 ? ' current' : '');
  li.innerHTML = `<span class="toc-num">${String(i + 1).padStart(2, '0')}</span><span>${title}</span>`;
  li.addEventListener('click', () => {
    goToSlide(i);
    closeTOC();
  });
  tocList.appendChild(li);
});

function updateHUD() {
  const pct = ((currentSlide + 1) / totalSlides) * 100;
  progressBar.style.width = pct + '%';
  counterText.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
  prevBtn.disabled = currentSlide === 0;
  nextBtn.disabled = currentSlide === totalSlides - 1;

  // Update TOC current
  document.querySelectorAll('.toc-item').forEach((el, i) => {
    el.classList.toggle('current', i === currentSlide);
  });
}

function goToSlide(index) {
  if (index === currentSlide || isTransitioning || index < 0 || index >= totalSlides) return;
  isTransitioning = true;

  const direction = index > currentSlide ? 'up' : 'down';
  const oldSlide = slides[currentSlide];
  const newSlide = slides[index];

  // Exit old
  oldSlide.classList.remove('active');
  oldSlide.classList.add(direction === 'up' ? 'exit-up' : 'exit-down');

  // Enter new
  newSlide.classList.remove('exit-up', 'exit-down');
  newSlide.classList.add('active');

  currentSlide = index;
  updateHUD();
  triggerCounters();

  setTimeout(() => {
    oldSlide.classList.remove('exit-up', 'exit-down');
    isTransitioning = false;
  }, TRANSITION_DURATION);
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

// Button clicks
prevBtn.addEventListener('click', prevSlide);
nextBtn.addEventListener('click', nextSlide);

// Keyboard
document.addEventListener('keydown', (e) => {
  if (document.getElementById('tocOverlay').classList.contains('open')) {
    if (e.key === 'Escape') closeTOC();
    return;
  }
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'ArrowDown') {
    e.preventDefault();
    nextSlide();
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    prevSlide();
  }
  if (e.key === 'Escape') closeTOC();
});

// Mouse wheel with debounce
let wheelTimeout = null;
document.addEventListener('wheel', (e) => {
  if (wheelTimeout) return;
  wheelTimeout = setTimeout(() => { wheelTimeout = null; }, 1000);
  if (e.deltaY > 0) nextSlide();
  else if (e.deltaY < 0) prevSlide();
}, { passive: true });

// Touch swipe
let touchStartX = 0, touchStartY = 0;
document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].screenX - touchStartX;
  const dy = e.changedTouches[0].screenY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
    if (dx < 0) nextSlide();
    else prevSlide();
  } else if (Math.abs(dy) > 50) {
    if (dy < 0) nextSlide();
    else prevSlide();
  }
}, { passive: true });

// TOC
counterText.addEventListener('click', () => {
  document.getElementById('tocOverlay').classList.add('open');
});
document.getElementById('tocClose').addEventListener('click', closeTOC);
document.getElementById('tocOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeTOC();
});
function closeTOC() {
  document.getElementById('tocOverlay').classList.remove('open');
}

// Fullscreen
document.getElementById('fsBtn').addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
});

/* ============================================
   CARD TILT EFFECT
   ============================================ */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
  });
});

/* ============================================
   ANIMATED COUNTERS
   ============================================ */
let countersAnimated = false;

function triggerCounters() {
  const activeSlide = slides[currentSlide];
  const counters = activeSlide.querySelectorAll('.stat-number[data-target]');
  if (counters.length === 0) return;

  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target'));
    const suffix = counter.getAttribute('data-suffix') || '';
    let current = 0;
    const increment = target / 40;
    const duration = 1200;
    const stepTime = duration / 40;

    counter.textContent = '0' + suffix;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      counter.textContent = Math.floor(current) + suffix;
    }, stepTime);
  });
}

// Init
updateHUD();
triggerCounters();