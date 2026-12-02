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
  'Дорожная карта',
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

/* ============================================
   DEPENDENCY POPOVER (слайд «Зависимости реализации»)
   Карточка-облачко с описанием юзер-истории появляется
   над нажатым кубиком схемы. Тексты — в словаре
   DEPENDENCY_STORIES ниже.
   ============================================ */

// Словарь текстов для кубиков схемы: ключ = data-us у <rect>.
// tone: 'must' | 'should' | 'wont' — цвет акцента (как в MoSCoW-бейджах).
const DEPENDENCY_STORIES = {
  'US-01': {
    badge: 'US-01',
    title: 'Регистрация и вход',
    text: 'Как преподаватель, я хочу зарегистрироваться и войти в личный кабинет, чтобы управлять своими материалами.',
    tone: 'must'
  },
  'US-02': {
    badge: 'US-02',
    title: 'Загрузка методичек',
    text: 'Как преподаватель, я хочу загружать методички в общую базу, чтобы делиться ими с коллегами.',
    tone: 'must'
  },
  'US-03': {
    badge: 'US-03',
    title: 'Отправка материала коллеге',
    text: 'Как преподаватель, я хочу отправлять материал конкретному коллеге напрямую, чтобы не искать его в общей базе.  ',
    tone: 'wont'
  },
  'US-04': {
    badge: 'US-04',
    title: 'Умный поиск',
    text: 'Зависит от US-02. Фильтры по языку, классу, теме и типу файла; в результатах — автор и тип материала.',
    tone: 'must'
  },
  'US-05': {
    badge: 'US-05',
    title: 'Интерактивные карточки и тесты',
    text: 'Релиз 2: карточки и мини-тесты для школьников. Появляются после базовой загрузки материалов и поиска.',
    tone: 'should'
  },
  'US-06': {
    badge: 'US-06',
    title: 'Автор и рейтинг материала',
    text: 'Зависит от US-02. Карточка материала показывает автора и оценки коллег — проще выбрать проверенную методичку.',
    tone: 'should'
  },
  'US-07': {
    badge: 'US-07',
    title: 'Тесты с мгновенной проверкой',
    text: 'Зависит от US-02: вопросы с вариантами ответа, мгновенная проверка и итог с процентом верных ответов.',
    tone: 'should'
  },
  'US-08-09': {
    badge: 'US-08 / US-09',
    title: 'Аудиоматериалы и прогресс',
    text: 'Перспектива: аудиозаписи с произношением для тренировки восприятия на слух и отслеживание прогресса ученика по курсам.',
    tone: 'wont'
  }
};

(function initDependencyPopover() {
  const CARD_GAP = 16;        // отступ между кубиком и карточкой
  const VIEWPORT_MARGIN = 10; // минимальный отступ от края окна
  const ARROW_INSET = 20;     // хвостик не подъезжает к самому краю карточки

  let popoverEl = null;
  let activeNode = null;

  function getPopover() {
    if (popoverEl && document.body.contains(popoverEl)) return popoverEl;

    const el = document.createElement('div');
    el.className = 'dep-popover';
    el.setAttribute('role', 'tooltip');
    el.innerHTML =
      '<div class="dep-popover__head">' +
        '<span class="dep-popover__badge"></span>' +
        '<span class="dep-popover__dot"></span>' +
      '</div>' +
      '<div class="dep-popover__title"></div>' +
      '<div class="dep-popover__text"></div>' +
      '<span class="dep-popover__arrow"></span>';

    document.body.appendChild(el);
    popoverEl = el;
    return el;
  }

  // Позиционирование над кубиком (или под ним / со сдвигом у краёв окна)
  function positionPopover(node) {
    const card = getPopover();
    const rect = node.getBoundingClientRect();
    if (!rect.width && !rect.height) return false;

    const cardW = card.offsetWidth;
    const cardH = card.offsetHeight;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
    // По умолчанию — над кубиком; если сверху не хватает места, уходим вниз
    const placeAbove = spaceAbove >= cardH + CARD_GAP || spaceAbove >= spaceBelow;

    const topRaw = placeAbove ? rect.top - CARD_GAP - cardH : rect.bottom + CARD_GAP;
    // Держим карточку внутри окна по обеим осям
    const top = Math.max(VIEWPORT_MARGIN, Math.min(topRaw, window.innerHeight - cardH - VIEWPORT_MARGIN));
    let left = rect.left + rect.width / 2 - cardW / 2;
    left = Math.max(VIEWPORT_MARGIN, Math.min(left, window.innerWidth - cardW - VIEWPORT_MARGIN));

    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
    card.classList.toggle('dep-popover--below', !placeAbove);

    // Хвостик смотрит ровно в центр нажатого кубика
    const arrowX = rect.left + rect.width / 2 - left;
    const arrowPos = Math.max(ARROW_INSET, Math.min(arrowX, cardW - ARROW_INSET));
    card.style.setProperty('--dep-popover-arrow-x', Math.round(arrowPos) + 'px');

    return true;
  }

  function openPopover(node) {
    const story = DEPENDENCY_STORIES[node.getAttribute('data-us')];
    if (!story) return;

    const card = getPopover();
    card.querySelector('.dep-popover__badge').textContent = story.badge || '';
    card.querySelector('.dep-popover__title').textContent = story.title || '';
    card.querySelector('.dep-popover__text').textContent = story.text || '';

    const tone = story.tone || 'must';
    card.classList.toggle('dep-popover--tone-must', tone === 'must');
    card.classList.toggle('dep-popover--tone-should', tone === 'should');
    card.classList.toggle('dep-popover--tone-wont', tone === 'wont');

    // Меряем размеры до показа, чтобы карточка нигде не обрезалась
    if (!positionPopover(node)) return;

    card.classList.add('dep-popover--visible');
    activeNode = node;
  }

  function closePopover() {
    if (!popoverEl || !activeNode) return;
    popoverEl.classList.remove('dep-popover--visible');
    activeNode = null;
  }

  // Клик по другому кубику — карточка переезжает к нему,
  // клик по тому же кубику или в пустое место — закрывается
  document.addEventListener('click', function (e) {
    const cube = e.target && e.target.closest ? e.target.closest('rect[data-us]') : null;

    if (cube) {
      if (cube === activeNode) closePopover();
      else openPopover(cube);
      return;
    }

    closePopover();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePopover();
  });

  window.addEventListener('resize', function () {
    if (activeNode) positionPopover(activeNode);
  });

  // При смене слайда карточка не должна «висеть» над другим контентом
  if (typeof goToSlide === 'function') {
    const originalGoToSlide = goToSlide;
    goToSlide = function (index) {
      closePopover();
      return originalGoToSlide.apply(this, arguments);
    };
  }
})();

// Init
updateHUD();
triggerCounters();