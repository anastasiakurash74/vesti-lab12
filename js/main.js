/* Vesti — ЛР10 + ЛР12. Ініціалізація плагінів з CDN: Swiper (відгуки), Fancybox (галерея), Typed.js (hero).
   ЛР12: бібліотеки більше не блокують сторінку. Swiper і Fancybox (CSS + JS) завантажуються, коли секція
   наближається до екрана; Typed.js і відео hero — після події load. Скрипт підключено з defer. */
(function () {
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const URL_SWIPER_CSS = CDN + 'swiper@11.2.10/swiper-bundle.min.css';
  const URL_SWIPER_JS = CDN + 'swiper@11.2.10/swiper-bundle.min.js';
  const URL_FANCY_CSS = CDN + '@fancyapps/ui@5.0.36/dist/fancybox/fancybox.css';
  const URL_FANCY_JS = CDN + '@fancyapps/ui@5.0.36/dist/fancybox/fancybox.umd.js';
  const URL_TYPED_JS = CDN + 'typed.js@2.0.12';
  const cache = {};

  /* Підключає файл один раз; повертає Promise, який виконується після завантаження (або відхиляється при помилці). */
  function load(url) {
    if (cache[url]) return cache[url];
    cache[url] = new Promise(function (resolve, reject) {
      const isCss = url.slice(-4) === '.css';
      const el = document.createElement(isCss ? 'link' : 'script');
      if (isCss) { el.rel = 'stylesheet'; el.href = url; } else { el.src = url; }
      el.onload = resolve;
      el.onerror = function () { delete cache[url]; reject(new Error('load ' + url)); };
      document.head.appendChild(el);
    });
    return cache[url];
  }

  /* Викликає run, коли елемент наближається до екрана (запас 600 px); без IntersectionObserver — одразу. */
  function onNear(el, run) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { run(); return; }
    const io = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      run();
    }, { rootMargin: '600px 0px' });
    io.observe(el);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Swiper: слайдер відгуків ---------- */
  function initSwiper() {
    if (typeof Swiper === 'undefined' || !document.querySelector('.reviews-swiper')) return;
    const reviewsSwiper = new Swiper('.reviews-swiper', {
      loop: true,                      // нескінченна прокрутка
      spaceBetween: 30,                // відстань між слайдами, px
      slidesPerView: 1,                // mobile-first: 1 слайд
      speed: 600,                      // тривалість анімації переходу, мс
      grabCursor: true,                // курсор-«рука» при наведенні
      autoplay: reduceMotion ? false : {
        delay: 3500,                   // пауза між автоперемиканнями, мс
        disableOnInteraction: false,   // після ручного перемикання автоплей триває
        pauseOnMouseEnter: true        // пауза при наведенні миші
      },
      pagination: { el: '.reviews-controls .swiper-pagination', clickable: true },
      navigation: { nextEl: '.reviews-controls .swiper-button-next', prevEl: '.reviews-controls .swiper-button-prev' },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        prevSlideMessage: 'Попередній відгук',
        nextSlideMessage: 'Наступний відгук',
        firstSlideMessage: 'Це перший відгук',
        lastSlideMessage: 'Це останній відгук',
        paginationBulletMessage: 'Перейти до відгуку {{index}}'
      },
      breakpoints: {                   // адаптивність: кількість слайдів залежить від ширини екрана
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });

    /* Кнопка «Пауза/Відтворити»: автоперемикання довше за 5 с має зупинятися (WCAG 2.2.2) */
    const toggle = document.querySelector('.reviews-toggle');
    if (toggle) {
      if (reduceMotion) { toggle.hidden = true; }
      toggle.addEventListener('click', function () {
        const paused = toggle.getAttribute('aria-pressed') === 'true';
        if (paused) { reviewsSwiper.autoplay.start(); } else { reviewsSwiper.autoplay.stop(); }
        toggle.setAttribute('aria-pressed', String(!paused));
        toggle.textContent = paused ? 'Пауза' : 'Відтворити';
        toggle.setAttribute('aria-label', paused ? 'Пауза автоперемикання відгуків' : 'Відтворити автоперемикання відгуків');
      });
    }
  }

  onNear(document.querySelector('.reviews-swiper'), function () {
    Promise.all([load(URL_SWIPER_CSS), load(URL_SWIPER_JS)]).then(initSwiper).catch(function () {});
  });

  /* ---------- Fancybox v5: галерея ---------- */
  function initFancybox() {
    if (typeof Fancybox === 'undefined') return;
    Fancybox.bind("[data-fancybox='vesti-gallery']", {
      Carousel: { transition: 'fade' },          // плавне згасання між зображеннями
      Images: { zoom: true, Panzoom: { maxScale: 3 } },  // зум та максимальне збільшення ×3
      Thumbs: { type: 'classic' },               // мініатюри внизу
      Toolbar: { display: { left: ['infobar'], middle: [], right: ['zoomIn', 'zoomOut', 'slideshow', 'fullscreen', 'close'] } },
      l10n: {                                    // українські підписи кнопок
        CLOSE: 'Закрити', NEXT: 'Далі', PREV: 'Назад',
        ZOOMIN: 'Збільшити', ZOOMOUT: 'Зменшити', ERROR: 'Не вдалося завантажити зображення', TOGGLE_FULLSCREEN: 'На весь екран',
        TOGGLE_SLIDESHOW: 'Слайд-шоу', TOGGLE_THUMBS: 'Мініатюри', DOWNLOAD: 'Завантажити'
      }
    });
  }

  onNear(document.querySelector("[data-fancybox='vesti-gallery']"), function () {
    Promise.all([load(URL_FANCY_CSS), load(URL_FANCY_JS)]).then(initFancybox).catch(function () {});
  });

  /* ---------- Typed.js: ефект друку в hero ---------- */
  function initTyped() {
    const typedEl = document.getElementById('typed-text');
    if (!typedEl || typeof Typed === 'undefined' || reduceMotion) return;
    new Typed('#typed-text', {
      strings: ['Гардероб під контролем', 'Образи за секунди', 'Знижки без пошуку'],
      typeSpeed: 50,                  // швидкість набору, мс/символ
      backSpeed: 30,                  // швидкість стирання
      backDelay: 1500,                // пауза перед стиранням
      loop: true
    });
  }
  /* Якщо Typed.js не завантажився або користувач вимкнув анімацію — лишається статичний перший слоган з HTML. */

  /* ---------- Після події load: Typed.js і фонове відео hero (не заважають першому показу) ---------- */
  function afterLoad() {
    if (!reduceMotion) load(URL_TYPED_JS).then(initTyped).catch(function () {});
    const video = document.querySelector('video source[data-src]');
    if (video && !reduceMotion) {
      video.src = video.dataset.src;
      video.removeAttribute('data-src');
      const v = video.parentElement;
      v.load();
      const p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
  if (document.readyState === 'complete') { setTimeout(afterLoad, 0); } else { window.addEventListener('load', function () { setTimeout(afterLoad, 0); }); }
})();
