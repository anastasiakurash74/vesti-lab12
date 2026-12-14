/* Vesti — Look Builder: власні фото речей, додавання на полотно тапом, перетягування (Pointer Events + стрілки),
   прибирання однотонного фону, збереження на пристрої (localStorage). Без бібліотек. */
(function () {
  'use strict';
  const root = document.getElementById('look-builder');
  if (!root) return;

  const $ = (id) => document.getElementById(id);
  const list = $('lb-items'), stage = $('lb-stage'), sample = $('lb-sample'), caption = $('lb-caption');
  const status = $('lb-status'), fileInput = $('lb-file'), addBtn = $('lb-add'), catSel = $('lb-cat');
  const cutBox = $('lb-cut'), clearBtn = $('lb-clear'), saveBtn = $('lb-save'), chips = root.querySelectorAll('[data-filter]');
  if (!list || !stage || !fileInput || !addBtn) return;

  const LIB_KEY = 'vesti.lb.items.v1', LOOK_KEY = 'vesti.lb.look.v1';
  const MAX_UPLOADS = 12, MAX_SIDE = 520;
  const SAMPLES = [
    { id: 't1', name: 'Біла футболка', cat: 'Верх', note: 'Базовий', sample: true, ar: 1.161, src: 'assets/images/items/tee_white.webp' },
    { id: 't2', name: 'Кардиган', cat: 'Верх', note: 'Осінь', sample: true, ar: 1.15, src: 'assets/images/items/cardigan_brown.webp' },
    { id: 't3', g: 'f', name: 'Топ приталений', cat: 'Верх', note: 'Офіс', sample: true, ar: 1.009, src: 'assets/images/items/top_white.webp' },
    { id: 'd1', g: 'f', name: 'Твідова сукня', cat: 'Сукні', note: 'Вечір', sample: true, ar: 3.355, src: 'assets/images/items/dress_tweed.webp' },
    { id: 'b1', name: 'Чорні штани', cat: 'Низ', note: 'Всесезон', sample: true, ar: 2.64, src: 'assets/images/items/trousers_black.webp' },
    { id: 'b2', name: 'Сірі штани', cat: 'Низ', note: 'Офіс', sample: true, ar: 2.122, src: 'assets/images/items/trousers_grey.webp' },
    { id: 's1', g: 'f', name: 'Балетки Mary Jane', cat: 'Взуття', note: 'Осінь', sample: true, ar: 1.235, src: 'assets/images/items/flats_brown.webp' },
    { id: 's2', g: 'f', name: 'Туфлі-шпильки', cat: 'Взуття', note: 'Вечір', sample: true, ar: 0.356, src: 'assets/images/items/heels_black.webp' },
    { id: 'a1', g: 'f', name: 'Замшева сумка', cat: 'Аксесуари', note: 'Осінь', sample: true, ar: 1.436, src: 'assets/images/items/bag_brown.webp' },
    { id: 'a2', g: 'f', name: 'Сіра сумка', cat: 'Аксесуари', note: 'Офіс', sample: true, ar: 1.126, src: 'assets/images/items/bag_grey.webp' },
    { id: 'a3', g: 'f', name: 'Чорна сумка', cat: 'Аксесуари', note: 'Вечір', sample: true, ar: 0.648, src: 'assets/images/items/bag_black.webp' },
    { id: 'a4', g: 'f', name: 'Тонкий ремінь', cat: 'Аксесуари', note: 'Офіс', sample: true, ar: 0.268, src: 'assets/images/items/belt_black.webp' },
    { id: 'a5', g: 'f', name: 'Твідовий обідок', cat: 'Аксесуари', note: 'Вечір', sample: true, ar: 2.033, src: 'assets/images/items/headband_tweed.webp' },
    { id: 'm1', g: 'm', name: 'Поло темно-синє', cat: 'Верх', note: 'Smart', sample: true, ar: 1.247, src: 'assets/images/items/m_polo_navy.webp' },
    { id: 'm2', g: 'm', name: 'Чорний світшот', cat: 'Верх', note: 'Street', sample: true, ar: 1.081, src: 'assets/images/items/m_sweat_black.webp' },
    { id: 'm3', g: 'm', name: 'Пуховик чорний', cat: 'Верхній одяг', note: 'Зима', sample: true, ar: 1.16, src: 'assets/images/items/m_puffer_black.webp' },
    { id: 'm4', g: 'm', name: 'Чінос бежеві', cat: 'Низ', note: 'Smart', sample: true, ar: 1.877, src: 'assets/images/items/m_chinos_beige.webp' },
    { id: 'm5', g: 'm', name: 'Джинси широкі', cat: 'Низ', note: 'Street', sample: true, ar: 1.739, src: 'assets/images/items/m_jeans_blue.webp' },
    { id: 'm6', g: 'm', name: 'Лофери темно-сині', cat: 'Взуття', note: 'Smart', sample: true, ar: 0.507, src: 'assets/images/items/m_loafers_navy.webp' },
    { id: 'm7', g: 'm', name: 'Білі кросівки', cat: 'Взуття', note: 'Street', sample: true, ar: 0.746, src: 'assets/images/items/m_sneakers_white.webp' },
    { id: 'm8', g: 'm', name: 'Годинник', cat: 'Аксесуари', note: 'Smart', sample: true, ar: 1.459, src: 'assets/images/items/m_watch.webp' },
    { id: 'm9', g: 'm', name: 'Парфуми', cat: 'Аксесуари', note: 'Вечір', sample: true, ar: 2.109, src: 'assets/images/items/m_perfume.webp' }
  ];
  const POP_F = { smart: ['t1', 't2', 'b1', 's1', 'a1'], office: ['t3', 'b2', 'a2', 'a4'], evening: ['d1', 's2', 'a3', 'a5'] };
  const POP_M = { smart: ['m1', 'm4', 'm6', 'm8'], office: ['m2', 'm3', 'm5', 'm7'] };
  const POP_U = { smart: ['t1', 'b1', 'm7', 'm8'], office: ['t1', 'b2', 'm6'] };
  // тексти карток капсул залежно від режиму
  const CAPTXT = {
    m: { smart: ['Smart Casual', 'Поло, чінос і лофери: охайно для роботи, побачень і вечері.', 'Осінь'], office: ['Street', 'Світшот, пуховик і широкі джинси: теплий повсякденний образ.', 'Зима'] },
    u: { smart: ['Smart Casual', 'Базові речі без поділу на чоловіче й жіноче.', 'Всесезон'], office: ['Office', 'Стримані речі для роботи та навчання.', 'Всесезон'] }
  };
  const GKEY = 'vesti.gender.v1';
  let gender = 'u';
  try { const g = localStorage.getItem(GKEY); if (g === 'f' || g === 'm' || g === 'u') gender = g; } catch (e) { /* ignore */ }
  const popSet = () => (gender === 'f' ? POP_F : gender === 'm' ? POP_M : POP_U);
  const POPULAR = { get smart() { return popSet().smart; }, get office() { return popSet().office; }, get evening() { return popSet().evening; } };
  // Розкладка на полотні (проценти): висоту й ширину рахуємо з пропорцій зображення (ar = висота/ширина), полотно має відношення 3:4
  const ASPECT = 0.75;
  const ACC = [{ x: 2, y: 58, w: 34 }, { x: 64, y: 8, w: 34 }, { x: 64, y: 58, w: 34 }];
  let uploads = [];       // [{id,name,cat,src}]
  let placed = [];        // [{id,x,y,w}] x,y,w — у відсотках полотна
  let filter = 'Усі';
  let demo = false;   // показуємо приклад образу, поки користувач нічого не додав

  const allRaw = () => SAMPLES.concat(uploads);
  const visible = (i) => gender === 'u' || !i.g || i.g === gender;
  const all = () => allRaw().filter(visible);
  const byId = (id) => allRaw().find((i) => i.id === id);
  const say = (t) => { if (status) status.textContent = t; };

  function loadStore() {
    try { uploads = JSON.parse(localStorage.getItem(LIB_KEY) || '[]').filter((i) => i && i.src && i.id); } catch (e) { uploads = []; }
    try { placed = JSON.parse(localStorage.getItem(LOOK_KEY) || '[]').filter((p) => byId(p.id)); } catch (e) { placed = []; }
  }
  function saveLib() {
    try { localStorage.setItem(LIB_KEY, JSON.stringify(uploads)); return true; } catch (e) { return false; }
  }

  /* ---------- список речей ---------- */
  function renderList() {
    list.textContent = '';
    all().filter((i) => filter === 'Усі' || i.cat === filter).forEach((it) => {
      const on = placed.some((p) => p.id === it.id);
      const li = document.createElement('li');
      li.className = 'flex flex-col gap-2 rounded-lg border border-rule bg-cream p-2';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'focus-ring flex min-h-12 w-full flex-col items-center gap-1 rounded-md p-1 text-center ' + (on ? 'ring-2 ring-wine' : '');
      b.setAttribute('aria-pressed', String(on));
      b.dataset.id = it.id;
      const im = document.createElement('img');
      im.src = it.src; im.alt = ''; im.width = 64; im.height = 64;
      im.className = 'h-16 w-16 object-contain';
      const n = document.createElement('span'); n.className = 'text-sm font-semibold text-ink'; n.textContent = it.name;
      const c = document.createElement('span'); c.className = 'text-xs text-muted';
      c.textContent = it.cat + (it.note ? ' · ' + it.note : '') + (on ? ' · на полотні' : '');
      b.append(im, n, c);
      li.append(b);
      if (!it.sample) {
        const d = document.createElement('button');
        d.type = 'button'; d.dataset.del = it.id;
        d.className = 'focus-ring min-h-12 rounded-md border border-line px-2 text-xs font-semibold text-ink hover:bg-linen';
        d.textContent = 'Видалити річ';
        d.setAttribute('aria-label', 'Видалити річ «' + it.name + '»');
        li.append(d);
      }
      list.append(li);
    });
    if (!list.children.length) {
      const li = document.createElement('li'); li.className = 'col-span-2 text-sm text-muted';
      li.textContent = 'У цій категорії ще немає речей. Додай фото кнопкою вище.'; list.append(li);
    }
  }

  /* ---------- полотно ---------- */
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function renderStage() {
    stage.querySelectorAll('[data-placed]').forEach((n) => n.remove());
    placed.forEach((p) => {
      const it = byId(p.id); if (!it) return;
      const im = document.createElement('img');
      im.src = it.src; im.alt = it.name + ' на полотні';
      im.dataset.placed = p.id; im.draggable = false;
      im.tabIndex = 0; im.setAttribute('role', 'button');
      im.setAttribute('aria-label', 'Перемістити: ' + it.name + '. Стрілками змінюй положення');
      im.className = 'focus-ring absolute cursor-grab select-none object-contain';
      im.style.cssText = 'left:' + p.x + '%;top:' + p.y + '%;width:' + p.w + '%;touch-action:none;';
      stage.append(im);
    });
    if (sample) sample.classList.toggle('hidden', placed.length > 0);
    if (caption) caption.textContent = demo
      ? 'Приклад образу (Smart Casual). Торкнись речей зліва, щоб скласти свій.'
      : placed.length
        ? 'Речей на полотні: ' + placed.length + '. Перетягуй пальцем або мишею.'
        : 'Полотно порожнє — торкнись речі зліва, і вона з’явиться тут';
    if (clearBtn) clearBtn.disabled = placed.length === 0;
  }
  function toggle(id) {
    if (demo) { demo = false; placed = []; }
    const i = placed.findIndex((p) => p.id === id);
    if (i >= 0) { placed.splice(i, 1); say('Річ прибрано з полотна.'); }
    else {
      const next = layout(placed.map((p) => p.id).concat(id)); placed.push(next[next.length - 1]);
      say('Річ «' + (byId(id) || {}).name + '» додано на полотно.');
    }
    renderStage(); renderList();
  }

  /* перетягування */
  let drag = null, z = 10;
  stage.addEventListener('pointerdown', (e) => {
    const im = e.target.closest('[data-placed]'); if (!im) return;
    const p = placed.find((q) => q.id === im.dataset.placed); if (!p) return;
    if (demo) { demo = false; if (caption) caption.textContent = 'Речей на полотні: ' + placed.length + '. Перетягуй пальцем або мишею.'; }
    const r = stage.getBoundingClientRect();
    drag = { p: p, el: im, dx: e.clientX - (r.left + p.x / 100 * r.width), dy: e.clientY - (r.top + p.y / 100 * r.height), r: r };
    im.setPointerCapture(e.pointerId); im.classList.add('cursor-grabbing');
    placed.splice(placed.indexOf(p), 1); placed.push(p); im.style.zIndex = String(++z);
    e.preventDefault();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const r = drag.r, w = drag.p.w;
    drag.p.x = clamp((e.clientX - drag.dx - r.left) / r.width * 100, -w * 0.4, 100 - w * 0.6);
    drag.p.y = clamp((e.clientY - drag.dy - r.top) / r.height * 100, -10, 90);
    drag.el.style.left = drag.p.x + '%'; drag.el.style.top = drag.p.y + '%';
  });
  const endDrag = () => { if (drag) { drag.el.classList.remove('cursor-grabbing'); drag = null; } };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', (e) => {
    const im = e.target.closest('[data-placed]'); if (!im) return;
    const p = placed.find((q) => q.id === im.dataset.placed); if (!p) return;
    const step = e.shiftKey ? 5 : 2; let ok = true;
    if (e.key === 'ArrowLeft') p.x -= step; else if (e.key === 'ArrowRight') p.x += step;
    else if (e.key === 'ArrowUp') p.y -= step; else if (e.key === 'ArrowDown') p.y += step;
    else if (e.key === 'Delete' || e.key === 'Backspace') { toggle(p.id); ok = true; return e.preventDefault(); }
    else ok = false;
    if (!ok) return;
    p.x = clamp(p.x, -p.w * 0.4, 100 - p.w * 0.6); p.y = clamp(p.y, -10, 90);
    im.style.left = p.x + '%'; im.style.top = p.y + '%'; e.preventDefault();
  });

  /* ---------- завантаження фото ---------- */
  function removeBackground(ctx, w, h) {
    // однотонний фон: колір кутів, заливка від країв у межах допуску
    const d = ctx.getImageData(0, 0, w, h), px = d.data;
    const at = (x, y) => (y * w + x) * 4;
    const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
    let r = 0, g = 0, b = 0;
    corners.forEach((o) => { r += px[o]; g += px[o + 1]; b += px[o + 2]; });
    r /= 4; g /= 4; b /= 4;
    for (let k = 0; k < 4; k++) { // кути мають бути схожими, інакше фон не однотонний
      const o = corners[k];
      if (Math.abs(px[o] - r) + Math.abs(px[o + 1] - g) + Math.abs(px[o + 2] - b) > 90) return false;
    }
    const TOL = 60, seen = new Uint8Array(w * h), stack = [];
    const near = (o) => Math.abs(px[o] - r) + Math.abs(px[o + 1] - g) + Math.abs(px[o + 2] - b) < TOL;
    const push = (x, y) => { const i = y * w + x; if (!seen[i] && near(i * 4)) { seen[i] = 1; stack.push(i); } };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    let cleared = 0;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i / w) | 0;
      px[i * 4 + 3] = 0; cleared++;
      if (x > 0) push(x - 1, y); if (x < w - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1); if (y < h - 1) push(x, y + 1);
    }
    if (cleared < w * h * 0.08 || cleared > w * h * 0.92) return false; // нічого не вирізано або з'їли все
    ctx.putImageData(d, 0, 0); return true;
  }
  function processFile(file) {
    return new Promise((resolve, reject) => {
      if (!/^image\//.test(file.type)) return reject(new Error('Це не зображення: ' + file.name));
      if (file.size > 20 * 1024 * 1024) return reject(new Error('Файл завеликий (понад 20 МБ): ' + file.name));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        let cut = false;
        if (cutBox && cutBox.checked) { try { cut = removeBackground(ctx, w, h); } catch (e) { cut = false; } }
        resolve({ src: cut ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.82), cut: cut, ar: h / w });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Не вдалося відкрити фото: ' + file.name)); };
      img.src = url;
    });
  }
  async function addFiles(files) {
    const msgs = []; let added = 0, nocut = 0;
    for (const f of files) {
      if (uploads.length >= MAX_UPLOADS) { msgs.push('Ліміт ' + MAX_UPLOADS + ' власних речей.'); break; }
      try {
        const r = await processFile(f);
        const base = f.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Річ';
        const it = { id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), name: base, cat: catSel ? catSel.value : 'Верх', note: '', ar: r.ar, src: r.src };
        uploads.push(it); added++; if (cutBox && cutBox.checked && !r.cut) nocut++;
        toggle(it.id);
      } catch (e) { msgs.push(e.message); }
    }
    const saved = saveLib();
    renderList();
    say((added ? 'Додано речей: ' + added + '. ' : '') + (nocut ? 'Фон не вдалося вирізати автоматично (потрібен однотонний світлий фон) — річ додано як є. ' : '') +
      (added && !saved ? 'Фото не збережено після перезавантаження (мало місця в браузері). ' : '') + msgs.join(' '));
  }

  /* ---------- капсули ---------- */
  const CAP_KEY = 'vesti.lb.caps.v1';
  let caps = [];
  try { caps = JSON.parse(localStorage.getItem(CAP_KEY) || '[]').filter((c) => c && c.id && Array.isArray(c.items)); } catch (e) { caps = []; }
  const capList = $('cap-list'), capName = $('cap-name'), capSave = $('cap-save');
  function sizeBox(it, hMax, wMax) {
    const ar = it.ar || 1.2;
    const w = Math.min(wMax, hMax / (ar * ASPECT));
    return { w: w, h: w * ar * ASPECT };
  }
  function layout(ids) {
    const cnt = {};
    const outer = ids.some((x) => { const t = byId(x); return t && t.cat === 'Верхній одяг'; });
    return ids.map((id) => {
      const it = byId(id); if (!it) return null;
      const n = cnt[it.cat] = (cnt[it.cat] || 0) + 1;
      let top = 4, hMax = 44, wMax = outer ? 46 : 58, x;
      if (it.cat === 'Верхній одяг') { const bo = sizeBox(it, 44, 46); return { id: id, x: +(98 - bo.w).toFixed(1), y: 4, w: +bo.w.toFixed(1) }; }
      if (it.cat === 'Низ') { top = 38; hMax = 54; wMax = 50; }
      else if (it.cat === 'Сукні') { top = 3; hMax = 74; wMax = 50; }
      else if (it.cat === 'Взуття') { top = 80; hMax = 18; wMax = 50; }
      else if (it.cat === 'Аксесуари') { const a = ACC[(n - 1) % ACC.length]; top = a.y; hMax = 30; wMax = a.w; x = a.x + (a.w > 0 ? 0 : 0); }
      const b = sizeBox(it, hMax, wMax);
      if (it.cat === 'Аксесуари') { const a = ACC[(n - 1) % ACC.length]; return { id: id, x: a.x, y: clamp(a.y, 0, 98 - b.h), w: +b.w.toFixed(1) }; }
      if (n === 1 && outer && it.cat === 'Верх') return { id: id, x: 2, y: clamp(top, 0, 98 - b.h), w: +b.w.toFixed(1) };
      if (n === 1) return { id: id, x: +(50 - b.w / 2).toFixed(1), y: clamp(top, 0, 98 - b.h), w: +b.w.toFixed(1) };
      const bs = sizeBox(it, hMax * 0.8, wMax * 0.7); // наступні речі цієї категорії — збоку, як «розкладка»
      return { id: id, x: (n % 2 === 0) ? 2 : +(98 - bs.w).toFixed(1), y: clamp(top + 6 * (n - 1), 0, 98 - bs.h), w: +bs.w.toFixed(1) };
    }).filter(Boolean);
  }
  function applyCapsule(ids, title) {
    demo = false; placed = layout(ids); renderStage(); renderList();
    say('Капсулу «' + title + '» розміщено на полотні (' + placed.length + ' речей). Переміщуй речі пальцем.');
    const t = $('lb-stage'); if (t) t.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  }
  function renderQuick() {
    const q = $('lb-quick'); if (!q) return; q.textContent = '';
    caps.forEach((c) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.capApply = c.id;
      b.className = 'inline-flex min-h-12 items-center rounded-full border border-wine px-4 text-sm font-semibold text-wine hover:bg-wine hover:text-white focus-ring'; b.textContent = '★ ' + c.name; b.setAttribute('aria-label', 'Примірити мою капсулу «' + c.name + '» на полотні');
      const e = document.createElement('button'); e.type = 'button'; e.dataset.capEdit = c.id;
      e.className = 'inline-flex min-h-12 min-w-12 items-center justify-center rounded-full border border-line px-3 text-sm font-semibold text-ink hover:bg-linen focus-ring'; e.textContent = '✎'; e.setAttribute('aria-label', 'Редагувати капсулу «' + c.name + '»'); e.title = 'Редагувати';
      q.append(b, e);
    });
    const n = $('nav-cap-count'); if (n) { n.textContent = String(caps.length); n.classList.toggle('hidden', !caps.length); }
  }
  let editId = null;
  const ed = { box: $('lb-edit'), title: $('lb-edit-title'), name: $('lb-edit-name'), save: $('lb-edit-save'), cancel: $('lb-edit-cancel') };
  function store(out) { try { localStorage.setItem(CAP_KEY, JSON.stringify(caps)); } catch (er) { if (out) out('Зміни не збережено після перезавантаження (мало місця).'); } }
  function endEdit() { editId = null; if (ed.box) { ed.box.classList.add('hidden'); ed.box.classList.remove('flex'); } }
  function startEdit(id) {
    const c = caps.find((x) => x.id === id); if (!c || !ed.box) return;
    editId = id; demo = false; placed = layout(c.items); renderStage(); renderList();
    ed.name.value = c.name; ed.title.textContent = 'Редагуєш капсулу «' + c.name + '». Додавай чи прибирай речі, переміщуй їх на полотні й натисни «Оновити».';
    ed.box.classList.remove('hidden'); ed.box.classList.add('flex');
    say('Капсулу «' + c.name + '» відкрито для редагування.');
    const t = $('lb-look-builder-anchor') || $('look-builder'); if (t) t.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    ed.name.focus({ preventScroll: true });
  }
  if (ed.save) ed.save.addEventListener('click', () => {
    const c = caps.find((x) => x.id === editId); if (!c) return;
    const name = (ed.name.value || '').trim();
    if (name.length < 2) { say('Назва капсули — щонайменше 2 символи.'); ed.name.focus(); return; }
    if (placed.length < 2) { say('У капсулі має бути щонайменше 2 речі.'); return; }
    c.name = name.slice(0, 30); c.items = placed.map((p) => p.id);
    store(say); renderCaps(); endEdit(); say('Капсулу «' + c.name + '» оновлено.');
    const m = $('cap-status'); if (m) m.textContent = 'Капсулу «' + c.name + '» оновлено.';
  });
  if (ed.cancel) ed.cancel.addEventListener('click', () => { endEdit(); say('Редагування скасовано.'); });
  function renderCaps() {
    renderQuick();
    if (!capList) return;
    capList.textContent = '';
    if (!caps.length) {
      const li = document.createElement('li'); li.className = 'text-sm text-muted sm:col-span-2 lg:col-span-3';
      li.textContent = 'У тебе ще немає власних капсул. Збери образ у Look Builder і збережи його кнопкою вище.'; capList.append(li); return;
    }
    caps.forEach((c) => {
      const items = c.items.filter(byId);
      const li = document.createElement('li'); li.className = 'flex flex-col gap-3 rounded-2xl border border-rule bg-cream p-4';
      const h = document.createElement('h4'); h.className = 'font-display text-lg font-semibold text-ink'; h.textContent = c.name;
      const row = document.createElement('div'); row.className = 'flex gap-2';
      items.slice(0, 4).forEach((id) => { const im = document.createElement('img'); im.src = byId(id).src; im.alt = ''; im.width = 48; im.height = 48; im.className = 'h-12 w-12 rounded-md bg-surface object-contain'; row.append(im); });
      const m = document.createElement('p'); m.className = 'text-sm text-muted'; m.textContent = 'Речей: ' + items.length;
      const b1 = document.createElement('button'); b1.type = 'button'; b1.dataset.capApply = c.id; b1.className = 'btn-outline w-full'; b1.textContent = 'Примірити на полотні';
      const b3 = document.createElement('button'); b3.type = 'button'; b3.dataset.capEdit = c.id; b3.className = 'btn-primary w-full'; b3.textContent = 'Редагувати'; b3.setAttribute('aria-label', 'Редагувати капсулу «' + c.name + '»');
      const b2 = document.createElement('button'); b2.type = 'button'; b2.dataset.capDel = c.id; b2.className = 'btn w-full border border-line text-ink hover:bg-linen'; b2.textContent = 'Видалити капсулу';
      b2.setAttribute('aria-label', 'Видалити капсулу «' + c.name + '»');
      li.append(h, row, m, b1, b3, b2); capList.append(li);
    });
  }
  function buildBands() { document.querySelectorAll('[data-apply]').forEach((b) => {
    const card = b.closest('article'); if (card) card.hidden = !POPULAR[b.dataset.apply];
    if (card) {
      const h3 = card.querySelector('h3'), dp = h3 && h3.nextElementSibling, sp = card.querySelector('[data-cap-count]');
      const meta = card.querySelector('p.text-wine');
      if (!card.dataset.orig && h3 && dp && meta) card.dataset.orig = JSON.stringify([h3.textContent, dp.textContent, meta.lastChild.textContent]);
      if (card.dataset.orig && h3 && dp && meta) {
        const o = JSON.parse(card.dataset.orig), t = (CAPTXT[gender] || {})[b.dataset.apply] || [o[0], o[1], o[2]];
        h3.textContent = t[0]; dp.textContent = t[1]; meta.lastChild.textContent = ' · ' + (t === (CAPTXT[gender] || {})[b.dataset.apply] ? t[2] : o[2].replace(/^ · /, ''));
        b.dataset.title = t[0];
      }
    }
    const band = card && card.firstElementChild; // смуга з мініатюрами речей капсули
    if (band) band.textContent = '';
    if (band && POPULAR[b.dataset.apply]) {
      const THEME = {
        smart: 'bg-gradient-to-br from-[#f3e3c8] to-[#d9b887]',
        office: 'bg-gradient-to-br from-[#e6ebf3] to-[#b9c6dc]',
        evening: 'bg-gradient-to-br from-[#4e1422] to-[#9a3a52]'
      };
      const TILT = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-6'];
      band.className = 'flex h-32 items-center justify-center gap-2 px-3 md:h-36 ' + THEME[b.dataset.apply];
      POPULAR[b.dataset.apply].forEach((id, i) => {
        const w = document.createElement('span'); w.className = 'flex h-20 w-[4.5rem] items-center justify-center rounded-xl bg-surface shadow-lg ' + TILT[i % 4];
        const im = document.createElement('img'); im.src = byId(id).src; im.alt = ''; im.width = 56; im.height = 64; im.className = 'h-16 w-14 object-contain';
        w.append(im); band.append(w);
      });
      const cnt = card.querySelector('[data-cap-count]'); if (cnt) cnt.textContent = POPULAR[b.dataset.apply].length + (POPULAR[b.dataset.apply].length > 4 ? ' речей' : ' речі');
    }
  }); }
  buildBands();
  document.querySelectorAll('[data-apply]').forEach((b) => b.addEventListener('click', () => {
    const ids = POPULAR[b.dataset.apply]; if (ids) applyCapsule(ids, b.dataset.title || 'Капсула');
  }));
  if (capSave) capSave.addEventListener('click', () => {
    const msg = $('cap-status'), out = (t) => { if (msg) msg.textContent = t; };
    const name = (capName && capName.value || '').trim();
    if (placed.length < 2) { out('Спочатку постав на полотно щонайменше 2 речі в Look Builder.'); return; }
    if (name.length < 2) { out('Введи назву капсули (щонайменше 2 символи).'); if (capName) capName.focus(); return; }
    caps.push({ id: 'k' + Date.now(), name: name.slice(0, 30), items: placed.map((p) => p.id) });
    try { localStorage.setItem(CAP_KEY, JSON.stringify(caps)); out('Капсулу «' + name + '» збережено на цьому пристрої.'); }
    catch (e) { out('Капсулу додано, але не збережено після перезавантаження (мало місця).'); }
    if (capName) capName.value = ''; renderCaps();
  });
  [capList, $('lb-quick')].forEach((root) => root && root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-cap-apply]'), d = e.target.closest('[data-cap-del]'), ee = e.target.closest('[data-cap-edit]');
    if (ee) { startEdit(ee.dataset.capEdit); return; }
    if (a) { const c = caps.find((x) => x.id === a.dataset.capApply); if (c) applyCapsule(c.items, c.name); }
    if (d) {
      if (editId === d.dataset.capDel) endEdit();
      caps = caps.filter((x) => x.id !== d.dataset.capDel);
      try { localStorage.setItem(CAP_KEY, JSON.stringify(caps)); } catch (er) { /* ignore */ }
      renderCaps(); const msg = $('cap-status'); if (msg) msg.textContent = 'Капсулу видалено.';
    }
  }));

  /* ---------- події ---------- */
  list.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const id = del.dataset.del; uploads = uploads.filter((u) => u.id !== id); placed = placed.filter((p) => p.id !== id);
      saveLib(); renderStage(); renderList(); say('Річ видалено.'); return;
    }
    const b = e.target.closest('button[data-id]'); if (b) toggle(b.dataset.id);
  });
  addBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => { const fs = Array.from(fileInput.files || []); fileInput.value = ''; if (fs.length) addFiles(fs); });
  chips.forEach((c) => c.addEventListener('click', () => {
    filter = c.dataset.filter;
    chips.forEach((x) => {
      const on = x === c; x.setAttribute('aria-pressed', String(on));
      x.classList.toggle('border-wine', on); x.classList.toggle('bg-wine', on); x.classList.toggle('text-white', on);
      x.classList.toggle('border-line', !on); x.classList.toggle('bg-surface', !on); x.classList.toggle('text-ink', !on);
    });
    renderList();
  }));
  if (clearBtn) clearBtn.addEventListener('click', () => { demo = false; placed = []; renderStage(); renderList(); say('Полотно очищено.'); });
  if (saveBtn) saveBtn.addEventListener('click', () => {
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(placed)); say('Образ збережено на цьому пристрої (' + placed.length + ' речей).'); }
    catch (e) { say('Не вдалося зберегти образ: браузер не дає місця.'); }
  });

  const shareBtn = $('lb-share');
  if (shareBtn) shareBtn.addEventListener('click', async () => {
    if (!placed.length) { say('Спочатку додай речі на полотно.'); return; }
    const names = placed.map((p) => (byId(p.id) || {}).name).filter(Boolean).join(', ');
    const text = 'Мій образ у Vesti: ' + names + '. ' + location.origin + '/';
    try {
      if (navigator.share) { await navigator.share({ title: 'Образ у Vesti', text: text }); say('Образ надіслано.'); }
      else { await navigator.clipboard.writeText(text); say('Опис образу скопійовано в буфер обміну.'); }
    } catch (e) { if (e && e.name !== 'AbortError') say('Не вдалося поділитися. Спробуй ще раз.'); }
  });

  loadStore();
  if (!placed.length) { placed = layout(POPULAR.smart); demo = true; }
  /* ---------- стать: «для кого підбираємо» ---------- */
  const GLABEL = { f: 'Жінка', m: 'Чоловік', u: 'Універсально' };
  function applyGender(g, store) {
    gender = g;
    if (store) { try { localStorage.setItem(GKEY, g); } catch (e) { /* ignore */ } }
    if (filter !== 'Усі' && !all().some((i) => i.cat === filter)) filter = 'Усі';
    document.querySelectorAll('[data-filter]').forEach((b) => { const c = b.dataset.filter; const li = b.closest('li'); if (li && c !== 'Усі') li.hidden = !all().some((i) => i.cat === c); });
    document.querySelectorAll('[data-gender-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.genderSet === g)));
    const cur = $('gender-current'); if (cur) cur.textContent = 'Режим: ' + GLABEL[g];
    const note = $('gender-note'); if (note) note.hidden = true;
    
    placed = placed.filter((p) => { const it = byId(p.id); return it && visible(it); });
    if (demo || !placed.length) { placed = layout(POPULAR.smart); demo = true; }
    buildBands(); renderStage(); renderList(); renderCaps();
  }
  function initGender() {
    document.querySelectorAll('[data-gender-set]').forEach((b) => b.addEventListener('click', () => {
      applyGender(b.dataset.genderSet, true);
      const dlg = $('gender-dlg'); if (dlg && dlg.open) dlg.close();
      say('Режим «' + GLABEL[gender] + '»: показую відповідні речі та капсули.');
    }));
    applyGender(gender, false);
    let saved = null; try { saved = localStorage.getItem(GKEY); } catch (e) { saved = 'x'; }
    const dlg = $('gender-dlg');
    if (!saved && dlg && typeof dlg.showModal === 'function') setTimeout(() => { if (!dlg.open) dlg.showModal(); }, 900);
  }
  renderStage(); renderList(); renderCaps();
  initGender();
  if (placed.length && !demo) say('Відновлено збережений образ.');
})();
