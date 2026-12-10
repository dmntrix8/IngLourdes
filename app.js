(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  /* ======================================================
     TEXTOS (cámbialos aquí)
  ====================================================== */
  const DATE_TEXT = '¡Hoy es tu día!';
  const LETTER_TITLE = 'Para usted, Inge';
  const LETTER_TEXT =
    'Gracias, Inge Lourdes, por cada enseñanza, por su paciencia y por el corazón que pone al guiarnos. ' +
    'Es usted una de las personas que más admiro, respeto y quiero; su entrega y su forma tan suya de ' +
    'transmitir conocimientos marcaron mi camino de una manera que no voy a olvidar. ' +
    'A la distancia le envío este pequeño detalle con mucho cariño, deseándole de corazón un año lleno de ' +
    'cosas bonitas, nuevos motivos para sonreír, tranquilidad y muchas alegrías tanto en lo personal como en lo profesional. ' +
    'Pido a Dios que la cuide, la bendiga cada día, le dé mucha salud y paz, y que hoy pase un cumpleaños ' +
    'muy bonito rodeada de las personas que más ama. ¡Feliz cumpleaños, querida Inge Lourdes! 🎉';

  /* ======================================================
     LLUVIA MATRIX + PARTÍCULAS
  ====================================================== */
  const canvas = $('#rain');
  const ctx = canvas.getContext('2d');
  const PALETTE = [
    '#ff8a5c', '#ff8a5c', '#ff8a5c', '#ff7a4d', '#ff9d78', // naranja coral (principal)
    '#4682b4', '#4682b4', '#5b9bd5',                       // azul acero
    '#87ceeb', '#9fd8f5',                                  // azul celeste
    '#ffffff',                                             // blanco
    '#ff3b3b',                                             // rojo
  ];
  const BURST_COLORS = ['#ff8a5c', '#ffb08f', '#ff7a4d', '#ffffff', '#87ceeb', '#4682b4', '#ff3b3b'];
  const PHRASES = [
    'FELIZ CUMPLEAÑOS INGE LOURDES',
    'GRACIAS INGE POR SU DEDICACION',
    'QUE DIOS LA BENDIGA Y LA PROTEJA',
    'MUCHAS FELICIDADES INGE',
    'UN DIA MUY BONITO PARA USTED',
    'CON MUCHO CARIÑO Y RESPETO',
    'QUE CUMPLA MUCHOS AÑOS MAS',
    'GRACIAS POR TODA SU ENSEÑANZA',
  ];

  let W = 0, H = 0, fs = 18, cols = 0;
  let drops = [], speeds = [], colors = [], phr = [], idx = [], lastCh = [];
  let particles = [], rings = [], flash = 0;
  let running = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    fs = W < 600 ? 15 : 18;
    const newCols = Math.ceil(W / fs);
    for (let i = drops.length; i < newCols; i++) {
      drops[i] = -rand(0, (H / fs) * 1.1);
      speeds[i] = rand(0.2, 0.5);
      colors[i] = pick(PALETTE);
      phr[i] = pick(PHRASES);
      idx[i] = 0;
      lastCh[i] = '';
    }
    cols = newCols;
  }

  function burst(count = 80, power = 1) {
    const cx = W / 2, cy = H / 2;
    const k = (W < 600 ? 0.7 : 1) * power;
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(2, 10) * k;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1, decay: rand(0.012, 0.03),
        size: rand(2, 5.5), color: pick(BURST_COLORS),
      });
    }
    rings.push({ r: 8, life: 1, color: '#ff8a5c', w: 3 });
    rings.push({ r: 2, life: 1, color: '#87ceeb', w: 2, v: 7 });
    flash = 0.35;
  }

  function drawFrame() {
    ctx.fillStyle = 'rgba(0,0,0,0.055)';
    ctx.fillRect(0, 0, W, H);

    ctx.font = fs + 'px "Courier New", monospace';
    ctx.textBaseline = 'top';
    for (let i = 0; i < cols; i++) {
      const prev = Math.floor(drops[i]);
      drops[i] += speeds[i];
      const row = Math.floor(drops[i]);
      if (row !== prev && row >= 0) {
        const ch = idx[i] < phr[i].length ? phr[i][idx[i]] : ' ';
        idx[i]++;
        if (ch !== ' ') {
          const c = colors[i];
          ctx.shadowColor = c;
          ctx.shadowBlur = 8;
          ctx.fillStyle = c;
          ctx.fillText(ch, i * fs, row * fs);
        }
      }
      if (drops[i] * fs > H && Math.random() > 0.975) {
        drops[i] = -rand(0, 20);
        speeds[i] = rand(0.2, 0.5);
        lastCh[i] = '';
        phr[i] = pick(PHRASES); idx[i] = 0;
        if (Math.random() < 0.3) colors[i] = pick(PALETTE);
      }
    }

    // destello central
    if (flash > 0.01) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.55);
      g.addColorStop(0, `rgba(255,150,100,${flash})`);
      g.addColorStop(1, 'rgba(255,150,100,0)');
      ctx.shadowBlur = 0;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      flash *= 0.84;
    }

    // ondas
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += r.v || 11;
      r.life -= 0.035;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      ctx.shadowBlur = 10;
      ctx.shadowColor = r.color;
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.life;
      ctx.lineWidth = r.w;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // partículas
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.955; p.vy = p.vy * 0.955 + 0.06;
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
    }
    ctx.shadowBlur = 0;
  }

  let last = 0;
  function loop(t) {
    if (!running) return;
    requestAnimationFrame(loop);
    if (t - last < 33) return; // ~30 fps: se ve más "código" y gasta menos batería
    last = t;
    drawFrame();
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);

  /* ======================================================
     TEXTOS CENTRALES
  ====================================================== */
  const wordEl = $('#word');
  const subEl = $('#sub');

  function fit(maxSize, targetW) {
    wordEl.style.fontSize = '100px';
    const w = wordEl.scrollWidth || 1;
    const size = Math.min(maxSize, (100 * targetW) / w);
    wordEl.style.fontSize = size + 'px';
  }

  async function show(text, { sub = '', hold = 1400, number = false, lines = null } = {}) {
    if (lines && W < 600) wordEl.innerHTML = lines.join('<br>');
    else wordEl.textContent = text;
    wordEl.style.whiteSpace = lines && W < 600 ? 'normal' : 'nowrap';
    if (number) fit(Math.min(H * 0.42, W * 0.5, 340), W * 0.6);
    else fit(Math.min(H * 0.3, 230), W * 0.88);

    subEl.textContent = sub;
    wordEl.classList.remove('out'); subEl.classList.remove('out', 'in');
    void wordEl.offsetWidth; // reinicia la animación
    wordEl.classList.add('in');
    if (sub) subEl.classList.add('in');
    burst(number ? 90 : 110, number ? 1 : 1.15);

    await sleep(hold);
    wordEl.classList.remove('in'); wordEl.classList.add('out');
    if (sub) { subEl.classList.remove('in'); subEl.classList.add('out'); }
    await sleep(280);
  }

  /* ======================================================
     MÚSICA
  ====================================================== */
  const music = $('#music');
  const btnMute = $('#btnMute');
  let muted = false;

  function startMusic() {
    music.volume = 0;
    const p = music.play();
    if (p && p.catch) p.catch(() => {});
    let v = 0;
    const iv = setInterval(() => {
      v = Math.min(0.9, v + 0.06);
      music.volume = v;
      if (v >= 0.9) clearInterval(iv);
    }, 120);
    btnMute.hidden = false;
  }

  btnMute.addEventListener('click', () => {
    muted = !muted;
    music.muted = muted;
    btnMute.innerHTML = muted
      ? '<i class="fa-solid fa-volume-xmark"></i>'
      : '<i class="fa-solid fa-volume-high"></i>';
  });

  // pausar al salir de la pestaña / bloquear el celular y retomar al volver
  let wasPlaying = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlaying = !music.paused;
      music.pause();
    } else if (wasPlaying) {
      music.play().catch(() => {});
    }
  });

  /* ======================================================
     CARGA
  ====================================================== */
  const loader = $('#loader');
  const ldFg = $('#ldFg');
  const ldPct = $('#ldPct');
  const CIRC = 2 * Math.PI * 52;

  (function makeLoaderHearts() {
    const box = loader.querySelector('.ld-hearts');
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      s.style.background = pick(['#ff7882', '#ffd54a', '#87ceeb', '#4682b4', '#ff8a5c', '#b39ddb']);
      s.style.left = rand(2, 96) + '%';
      s.style.width = rand(7, 12) + 'px'; s.style.height = rand(12, 22) + 'px';
      s.style.setProperty('--d', rand(5, 9) + 's');
      s.style.setProperty('--w', -rand(0, 8) + 's');
      s.style.setProperty('--x', rand(-40, 40) + 'px');
      box.appendChild(s);
    }
  })();

  function preloadImages() {
    const urls = [...document.querySelectorAll('#wrapper img')]
      .map((i) => i.getAttribute('src'))
      .filter((u) => u && !u.startsWith('http'));
    const uniq = [...new Set(urls)];
    let done = 0;
    return {
      total: uniq.length,
      get done() { return done; },
      promise: Promise.all(uniq.map((u) => new Promise((res) => {
        const im = new Image();
        im.onload = im.onerror = () => { done++; res(); };
        im.src = u;
      }))),
    };
  }

  async function runLoader() {
    loader.classList.add('show');
    const pre = preloadImages();
    const MIN = 4200;
    const t0 = performance.now();
    await new Promise((resolve) => {
      (function tick() {
        const tp = Math.min(1, (performance.now() - t0) / MIN);
        const ip = pre.total ? pre.done / pre.total : 1;
        const eased = 1 - Math.pow(1 - tp, 2.2);
        const p = Math.min(eased, ip);
        ldFg.style.strokeDashoffset = CIRC * (1 - p);
        ldPct.textContent = Math.round(p * 100) + '%';
        if (p >= 1) return resolve();
        requestAnimationFrame(tick);
      })();
    });
    ldPct.textContent = '¡Listo! 🎁';
    await sleep(700);
  }

  /* ======================================================
     SECUENCIA DE LA INTRO
  ====================================================== */
  async function runIntro() {
    await show('3', { number: true, hold: 1000 });
    await show('2', { number: true, hold: 1000 });
    await show('1', { number: true, hold: 1000 });
    await sleep(150);
    await show('FELIZ', { sub: 'Que hoy tenga muchos motivos para sonreír', hold: 1700 });
    await show('CUMPLEAÑOS', { sub: 'Que venga un año excelente, con nuevos logros y metas cumplidas', hold: 1700 });
    await show('INGE LOURDES', { sub: 'Con mucho aprecio, Inge, le deseo todo lo mejor', hold: 2300, lines: ['INGE', 'LOURDES'] });
    // ← aquí termina el bloque Matrix
    await runLoader();
    revealMain();
  }

  $('#btnStart').addEventListener('click', () => {
    $('#start').classList.add('hide');
    startMusic();
    runIntro();
  }, { once: true });

  /* ======================================================
     PÁGINA PRINCIPAL
  ====================================================== */
  let trailOn = false;

  function revealMain() {
    $('#wrapper').classList.add('play');
    document.body.classList.remove('locked');
    loader.classList.remove('show');
    loader.classList.add('hide');
    $('#intro').classList.add('gone');
    trailOn = true;
    setTimeout(typeDate, 6200);
    setTimeout(() => {
      running = false;
      $('#intro').remove();
      loader.remove();
    }, 1400);
  }

  function typeDate() {
    const holder = $('.date__of__birth');
    const span = holder.querySelector('span');
    let i = 0;
    const iv = setInterval(() => {
      if (i < DATE_TEXT.length) {
        span.textContent += DATE_TEXT[i++];
      } else {
        clearInterval(iv);
        const star = document.createElement('i');
        star.className = 'fa-solid fa-star';
        holder.prepend(star);
        holder.appendChild(star.cloneNode(true));
      }
    }, 90);
  }

  /* ---------- carta ---------- */
  const box = $('#boxLetter');
  const border = $('#letterBorder');
  const titleEl = $('.title__letter');
  const textEl = $('.text__letter p');
  const boxText = $('.text__letter');
  let letterTimers = [];
  let letterIv = [];

  function clearLetter() {
    letterTimers.forEach(clearTimeout);
    letterIv.forEach(clearInterval);
    letterTimers = []; letterIv = [];
  }

  function typeInto(el, text, speed) {
    let i = 0;
    const iv = setInterval(() => {
      if (i < text.length) {
        // Array.from para no partir emojis
        el.textContent += text[i++];
      } else clearInterval(iv);
    }, speed);
    letterIv.push(iv);
  }

  $('#btn__letter').addEventListener('click', () => {
    clearLetter();
    titleEl.textContent = ''; textEl.textContent = '';
    box.classList.add('open');
    const t = (fn, ms) => letterTimers.push(setTimeout(fn, ms));
    t(() => border.classList.add('show'), 300);
    t(() => typeInto(titleEl, Array.from(LETTER_TITLE + ' 🎉'), 110), 1300);
    t(() => {
      ['#heart__letter', '.love__img', '#mewmew'].forEach((s) => $(s).classList.add('animationOp'));
    }, 2000);
    t(() => document.querySelectorAll('.heart').forEach((h) => h.classList.add('animation')), 2700);
    t(() => {
      const chars = Array.from(LETTER_TEXT);
      let i = 0;
      const iv = setInterval(() => {
        if (i < chars.length) { textEl.textContent += chars[i++]; boxText.scrollTop = boxText.scrollHeight; }
        else clearInterval(iv);
      }, 28);
      letterIv.push(iv);
    }, 4000);
  });

  $('#btnClose').addEventListener('click', () => {
    clearLetter();
    border.classList.remove('show');
    setTimeout(() => {
      box.classList.remove('open');
      titleEl.textContent = ''; textEl.textContent = '';
      ['#heart__letter', '.love__img', '#mewmew'].forEach((s) => $(s).classList.remove('animationOp'));
      document.querySelectorAll('.heart').forEach((h) => h.classList.remove('animation'));
    }, 350);
  });

  /* ---------- confeti / serpentinas ----------
     Mouse (PC): deja confeti al mover el cursor.
     Celular: confeti al tocar la pantalla. */
  const CONF_COLORS = ['#ff7882', '#ffd54a', '#87ceeb', '#4682b4', '#ff8a5c', '#b39ddb', '#7fd6a8', '#ffffff'];
  let lastX = -999, lastY = -999, lastT = 0;

  function confetto(x, y, spread, fall) {
    const el = document.createElement('span');
    el.className = 'confetti';
    const streamer = Math.random() < 0.4;
    const w = streamer ? rand(3, 5) : rand(6, 10);
    const h = streamer ? rand(18, 34) : rand(8, 14);
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.background = pick(CONF_COLORS);
    el.style.borderRadius = streamer ? '3px' : '1px';
    el.style.setProperty('--dx', rand(-spread, spread) + 'px');
    el.style.setProperty('--dy', rand(-spread * 0.6, spread * 0.6) + fall + 'px');
    el.style.setProperty('--rot', rand(-540, 540) + 'deg');
    el.style.setProperty('--dur', rand(0.9, 1.6) + 's');
    el.addEventListener('animationend', () => el.remove());
    document.body.appendChild(el);
  }

  window.addEventListener('pointermove', (e) => {
    if (!trailOn || e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - lastT < 40 || Math.hypot(e.clientX - lastX, e.clientY - lastY) < 12) return;
    lastT = now; lastX = e.clientX; lastY = e.clientY;
    for (let i = 0; i < 2; i++) confetto(e.clientX, e.clientY, 30, 70);
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (!trailOn) return;
    const n = e.pointerType === 'mouse' ? 10 : 18;
    for (let i = 0; i < n; i++) confetto(e.clientX, e.clientY, 90, 60);
  }, { passive: true });
})();
