/* ==========================================================================
   THE RUSTY SUITE — Interactive Engine (Zero dependencies, 60-120fps)
   ========================================================================== */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. LIVING AMBIENT OKLAB CANVAS BACKDROP
     Subtle, atmospheric copper/emerald hardware glow that drifts smoothly
     and reacts softly to pointer position. Pauses automatically when hidden.
     ------------------------------------------------------------------------ */
  const ambientCanvas = document.getElementById('ambient-canvas');
  if (ambientCanvas && !prefersReduced) {
    const ctx = ambientCanvas.getContext('2d', { alpha: false });
    let w = 0, h = 0, dpr = 1;
    let mx = 0.5, my = 0.25, tx = 0.5, ty = 0.25;
    let running = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.ceil(window.innerWidth * 0.5);
      h = Math.ceil(window.innerHeight * 0.5);
      ambientCanvas.width = w;
      ambientCanvas.height = h;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX / Math.max(1, window.innerWidth);
      ty = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => { running = !document.hidden; });

    const drawAmbient = (now) => {
      if (running) {
        const t = now * 0.00022;
        mx += (tx - mx) * 0.04;
        my += (ty - my) * 0.04;

        ctx.fillStyle = '#040507';
        ctx.fillRect(0, 0, w, h);

        // Orb 1: Molten Copper Forge Glow
        const x1 = w * (0.28 + Math.sin(t * 1.1) * 0.14 + (mx - 0.5) * 0.14);
        const y1 = h * (0.14 + Math.cos(t * 0.9) * 0.09 + (my - 0.5) * 0.1);
        const g1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, Math.max(w, h) * 0.68);
        g1.addColorStop(0, 'rgba(249, 115, 22, 0.28)');
        g1.addColorStop(0.45, 'rgba(194, 65, 12, 0.105)');
        g1.addColorStop(1, 'rgba(4, 5, 7, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        // Orb 2: Lumen Emerald / Cyan Drift
        const x2 = w * (0.80 + Math.cos(t * 0.85) * 0.12 - (mx - 0.5) * 0.1);
        const y2 = h * (0.48 + Math.sin(t * 1.05) * 0.15);
        const g2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, Math.max(w, h) * 0.58);
        g2.addColorStop(0, 'rgba(16, 185, 129, 0.18)');
        g2.addColorStop(0.5, 'rgba(6, 182, 212, 0.075)');
        g2.addColorStop(1, 'rgba(4, 5, 7, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);

        // Orb 3: Soft Pointer Specular Halo
        const px = w * mx;
        const py = h * my;
        const g3 = ctx.createRadialGradient(px, py, 0, px, py, Math.max(w, h) * 0.36);
        g3.addColorStop(0, 'rgba(251, 146, 60, 0.11)');
        g3.addColorStop(1, 'rgba(4, 5, 7, 0)');
        ctx.fillStyle = g3;
        ctx.fillRect(0, 0, w, h);
      }
      requestAnimationFrame(drawAmbient);
    };
    requestAnimationFrame(drawAmbient);
  }

  /* ------------------------------------------------------------------------
     2. LIVING SPLIT DYNAMIC ISLAND NAVBAR + UNIVERSAL MORPH API
     ------------------------------------------------------------------------ */
  const navIsland = document.getElementById('nav-island');
  const navToastText = document.getElementById('nav-toast-text');
  const navToastDot = document.getElementById('nav-toast-dot');
  const scrollBar = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.island-nav a[data-sec]'));
  const islandClock = document.getElementById('island-clock');
  const simClock = document.getElementById('sim-clock');

  const updateClocks = () => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const txt = `${hh}:${mm}`;
    if (islandClock) islandClock.textContent = txt;
    if (simClock) simClock.textContent = txt;
  };
  updateClocks();
  setInterval(updateClocks, 15000);

  let navToastTimer = null;
  const toneColors = {
    copper: '#fb923c',
    emerald: '#34d399',
    crimson: '#f87171',
    amber: '#fbbf24'
  };

  function notchNotify(text, tone = 'copper', duration = 2200) {
    if (!navIsland || !navToastText) return;
    navToastText.textContent = text;
    if (navToastDot) navToastDot.style.background = toneColors[tone] || toneColors.copper;
    navIsland.classList.remove('tone-copper', 'tone-emerald', 'tone-crimson', 'tone-amber');
    navIsland.classList.add('notifying', `tone-${tone}`);
    clearTimeout(navToastTimer);
    navToastTimer = setTimeout(() => {
      navIsland.classList.remove('notifying');
    }, duration);
  }

  // Scroll Progress + Active Section Spy
  const trackedSections = ['rustynotch', 'lumenrgb', 'rustystreams', 'calculator', 'install']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollBar) scrollBar.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    if (navIsland) navIsland.classList.toggle('scrolled', y > 36);

    let current = '';
    for (const sec of trackedSections) {
      if (y + 220 >= sec.offsetTop) current = sec.id;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.sec === current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     3. CURSOR SPOTLIGHT BORDERS + SCROLL REVEAL + ANIMATED COUNTERS
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.spot-card').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  });

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // Count-up hero metrics once visible
  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    if (!target) return;
    if (prefersReduced) {
      el.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
      return;
    }
    const start = performance.now();
    const dur = 1100;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = `${prefix}${Math.round(target * eased).toLocaleString()}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  document.querySelectorAll('[data-count]').forEach(animateCount);

  /* ------------------------------------------------------------------------
     4. HERO 3D PERSPECTIVE STAGE + AUTO-CYCLE SWITCHER
     ------------------------------------------------------------------------ */
  const heroTiltWrap = document.getElementById('hero-tilt-wrap');
  const heroStageShell = document.getElementById('hero-stage-shell');
  if (heroTiltWrap && heroStageShell && !prefersReduced) {
    heroTiltWrap.addEventListener('pointermove', (e) => {
      const r = heroTiltWrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      heroStageShell.style.transform = `rotateY(${nx * 8}deg) rotateX(${-ny * 6}deg)`;
    });
    heroTiltWrap.addEventListener('pointerleave', () => {
      heroStageShell.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  const stageMeta = {
    notch: {
      title: 'RustyNotch · Velvet Glass Studio',
      sub: 'Direct2D + DirectComposition · 1.9 MB EXE',
      fps: '60–360 HZ',
      pills: ['~15 MB RAM', '0% Game CPU']
    },
    lumen: {
      title: 'LumenRGB · 2D Oklab Spatial Studio',
      sub: '708+ native USB HID models + PawnIO DDR5 SMBus',
      fps: '60 FPS OKLAB',
      pills: ['~2–5 MB Tray', '0.0% Static CPU']
    },
    streams: {
      title: 'RustyStreams · Native Slint + lazy libmpv',
      sub: 'Zero-login Stremio addon client · v1.0.11',
      fps: '17 MS INIT',
      pills: ['~100–155 MB 1080p', 'GPL-3.0']
    }
  };

  const stageTabs = Array.from(document.querySelectorAll('.stage-tab'));
  const stageSlides = Array.from(document.querySelectorAll('.stage-slide'));
  const stageCapTitle = document.getElementById('stage-cap-title');
  const stageCapSub = document.getElementById('stage-cap-sub');
  const stageFps = document.getElementById('stage-fps');
  const stagePills = document.getElementById('stage-pills');
  const stageOrder = ['notch', 'lumen', 'streams'];
  let stageIdx = 0;
  let stagePaused = false;

  const setHeroStage = (key) => {
    const info = stageMeta[key];
    if (!info) return;
    stageIdx = stageOrder.indexOf(key);
    stageTabs.forEach(t => {
      const on = t.dataset.stage === key;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    stageSlides.forEach(s => s.classList.toggle('active', s.dataset.slide === key));
    if (stageCapTitle) stageCapTitle.textContent = info.title;
    if (stageCapSub) stageCapSub.textContent = info.sub;
    if (stageFps) stageFps.textContent = info.fps;
    if (stagePills) {
      stagePills.innerHTML = info.pills.map(p => `<span class="spec-pill">${p}</span>`).join('');
    }
  };

  stageTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      stagePaused = true;
      setHeroStage(btn.dataset.stage);
    });
  });

  if (!prefersReduced) {
    setInterval(() => {
      if (!stagePaused && !document.hidden) {
        setHeroStage(stageOrder[(stageIdx + 1) % stageOrder.length]);
      }
    }, 5200);
  }

  /* ------------------------------------------------------------------------
     5. RUSTYNOTCH LIVE SPLIT ISLAND SIMULATOR + SCREENSHOT TABS
     ------------------------------------------------------------------------ */
  let micMuted = false;
  let caffeineOn = false;
  const wingMute = document.getElementById('wing-mute');
  const wingCaffeine = document.getElementById('wing-caffeine');
  const simMuteBtn = document.getElementById('sim-mute-btn');
  const simCaffeineBtn = document.getElementById('sim-caffeine-btn');
  const simPillLeft = document.getElementById('sim-pill-left');
  const simMorphMsg = document.getElementById('sim-morph-msg');
  let simTimer = null;

  const triggerSimMorph = (msg, tone) => {
    if (simPillLeft && simMorphMsg) {
      simMorphMsg.textContent = msg;
      simPillLeft.classList.remove('tone-crimson', 'tone-amber', 'tone-cyan');
      simPillLeft.classList.add('morphing', `tone-${tone}`);
      clearTimeout(simTimer);
      simTimer = setTimeout(() => simPillLeft.classList.remove('morphing'), 2300);
    }
    notchNotify(msg, tone === 'cyan' ? 'copper' : tone, 2300);
  };

  const toggleMic = () => {
    micMuted = !micMuted;
    wingMute?.classList.toggle('muted-on', micMuted);
    simMuteBtn?.classList.toggle('active-mute', micMuted);
    triggerSimMorph(micMuted ? 'All Microphones Muted' : 'Microphones Active', micMuted ? 'crimson' : 'emerald');
  };

  const toggleCaffeine = () => {
    caffeineOn = !caffeineOn;
    wingCaffeine?.classList.toggle('caffeine-on', caffeineOn);
    simCaffeineBtn?.classList.toggle('active-caffeine', caffeineOn);
    triggerSimMorph(caffeineOn ? 'Caffeine Active · Display Awake' : 'Caffeine Disabled', caffeineOn ? 'amber' : 'copper');
  };

  wingMute?.addEventListener('click', toggleMic);
  simMuteBtn?.addEventListener('click', toggleMic);
  wingCaffeine?.addEventListener('click', toggleCaffeine);
  simCaffeineBtn?.addEventListener('click', toggleCaffeine);

  const notchTabs = Array.from(document.querySelectorAll('[data-notch-tab]'));
  const notchImgs = Array.from(document.querySelectorAll('[data-notch-img]'));
  notchTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.notchTab;
      notchTabs.forEach(b => b.classList.toggle('active', b === btn));
      notchImgs.forEach(i => i.classList.toggle('active', i.dataset.notchImg === k));
    });
  });

  /* ------------------------------------------------------------------------
     6. LUMENRGB LIVE REAL-TIME 2D OKLAB SPATIAL SHADER CANVAS
     Renders 3 intake fans, 3 AIO fans, mobo LEDs, 4 DDR5 RAM sticks & a
     65% mechanical keyboard reacting at 60fps in real spatial coordinates!
     ------------------------------------------------------------------------ */
  const lumenViewBtns = Array.from(document.querySelectorAll('[data-lumen-view]'));
  const lumenPanes = Array.from(document.querySelectorAll('[data-lumen-pane]'));
  let lumenLiveVisible = true;

  lumenViewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.lumenView;
      lumenLiveVisible = (k === 'live');
      lumenViewBtns.forEach(b => b.classList.toggle('active', b === btn));
      lumenPanes.forEach(p => p.classList.toggle('active', p.dataset.lumenPane === k));
    });
  });

  const lumenCanvas = document.getElementById('lumen-canvas');
  if (lumenCanvas) {
    const lctx = lumenCanvas.getContext('2d');
    let shader = 'aurora';
    let brightness = 1.0;
    let speed = 0.52;
    let blackout = false;
    let canvasInView = true;

    const shaderTag = document.getElementById('lumen-shader-tag');
    const readout = document.getElementById('lumen-live-readout');
    const brightInput = document.getElementById('lumen-bright');
    const speedInput = document.getElementById('lumen-speed');
    const valBright = document.getElementById('val-bright');
    const valSpeed = document.getElementById('val-speed');
    const blackoutBtn = document.getElementById('lumen-blackout');

    const updateReadout = () => {
      if (!readout) return;
      readout.textContent = blackout
        ? '2.8 MB TRAY · 0.0% CPU (CONDVAR PARKED) · BLACKOUT'
        : `3.4 MB TRAY · 60 FPS · OKLAB GAMMA 2.2 · ${Math.round(brightness * 100)}%`;
    };

    document.querySelectorAll('#shader-grid .shader-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        shader = btn.dataset.shader;
        blackout = false;
        blackoutBtn?.classList.remove('is-off');
        if (blackoutBtn) blackoutBtn.textContent = '● INSTANT BLACKOUT (0.0% CPU PARK)';
        document.querySelectorAll('#shader-grid .shader-btn').forEach(b => b.classList.toggle('active', b === btn));
        if (shaderTag) shaderTag.textContent = `SHADER: ${btn.textContent.trim().toUpperCase()}`;
        updateReadout();
        notchNotify(`LumenRGB Shader → ${btn.textContent.trim()}`, 'emerald', 1800);
      });
    });

    brightInput?.addEventListener('input', () => {
      brightness = Number(brightInput.value) / 100;
      if (valBright) valBright.textContent = `${brightInput.value}%`;
      updateReadout();
    });

    speedInput?.addEventListener('input', () => {
      speed = Number(speedInput.value) / 100;
      if (valSpeed) valSpeed.textContent = `${speedInput.value}%`;
    });

    blackoutBtn?.addEventListener('click', () => {
      blackout = !blackout;
      blackoutBtn.classList.toggle('is-off', blackout);
      blackoutBtn.textContent = blackout
        ? '○ LIGHTS OFF — CLICK TO WAKE ENGINE'
        : '● INSTANT BLACKOUT (0.0% CPU PARK)';
      updateReadout();
      notchNotify(blackout ? 'LumenRGB Blackout · 0.0% CPU' : 'LumenRGB Engine Active', blackout ? 'crimson' : 'emerald', 1900);
    });

    const visObs = new IntersectionObserver(entries => {
      canvasInView = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.05 });
    visObs.observe(lumenCanvas);

    // Smooth perceptual color interpolation helpers
    const mixRGB = (a, b, f) => [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f
    ];

    const samplePalette = (stops, v) => {
      const clamped = Math.max(0, Math.min(0.9999, v));
      const scaled = clamped * (stops.length - 1);
      const i = Math.floor(scaled);
      return mixRGB(stops[i], stops[i + 1], scaled - i);
    };

    const palettes = {
      aurora: [[6, 30, 38], [16, 185, 129], [34, 211, 238], [139, 92, 246], [16, 185, 129]],
      jade: [[4, 14, 16], [6, 95, 70], [52, 211, 153], [147, 51, 234], [6, 78, 59]],
      ember: [[18, 6, 4], [154, 52, 18], [249, 115, 22], [251, 191, 36], [194, 65, 12]],
      nebula: [[15, 23, 42], [6, 182, 212], [236, 72, 153], [99, 102, 241], [34, 211, 238]],
      bio: [[3, 18, 28], [13, 148, 136], [56, 189, 248], [167, 243, 208], [6, 78, 95]],
      sunset: [[28, 10, 36], [124, 58, 237], [219, 39, 119], [249, 115, 22], [251, 191, 36]]
    };

    const evalShader = (nx, ny, t) => {
      if (blackout) return [12, 15, 20];
      let rgb;
      if (shader === 'visor') {
        const sweep = 0.5 + 0.48 * Math.sin(t * 2.2);
        const d = Math.abs(nx - sweep);
        const core = Math.exp(-d * d * 42);
        const trail = Math.exp(-d * d * 9) * 0.45;
        rgb = [255 * (core + trail), 42 * core + 18 * trail, 85 * core + 30 * trail];
      } else if (shader === 'audio') {
        const band = Math.floor(nx * 14);
        const energy = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(t * 3.8 + band * 0.72) * Math.cos(t * 1.9 - band * 0.45)), 1.2);
        const hNorm = 1 - ny;
        const lit = hNorm < energy ? 1 : Math.max(0.08, 1 - (hNorm - energy) * 6);
        const base = samplePalette(palettes.aurora, hNorm);
        rgb = [base[0] * lit, base[1] * lit, base[2] * lit];
      } else if (shader === 'bio') {
        const dx = nx - 0.5, dy = ny - 0.5;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const wave = 0.5 + 0.5 * Math.sin(dist * 14 - t * 2.8);
        rgb = samplePalette(palettes.bio, wave);
      } else if (shader === 'ember') {
        const rise = (1 - ny) * 0.85 + Math.sin(nx * 8 + t * 2.1) * 0.14 + Math.cos(ny * 6 + t * 3.1) * 0.12;
        rgb = samplePalette(palettes.ember, (rise + 10) % 1);
      } else {
        const wave = 0.5 + 0.5 * Math.sin(nx * 4.4 + t * 1.6 + Math.cos(ny * 3.2 - t * 1.1) * 1.15);
        rgb = samplePalette(palettes[shader] || palettes.aurora, wave);
      }
      return [
        Math.min(255, Math.round(rgb[0] * brightness)),
        Math.min(255, Math.round(rgb[1] * brightness)),
        Math.min(255, Math.round(rgb[2] * brightness))
      ];
    };

    const drawChassisFrame = (now) => {
      if (canvasInView && lumenLiveVisible && !document.hidden) {
        const t = now * 0.001 * (0.4 + speed * 1.9);
        const W = lumenCanvas.width;
        const H = lumenCanvas.height;

        // Matte obsidian canvas background
        lctx.fillStyle = '#040609';
        lctx.fillRect(0, 0, W, H);

        // Subtle ambient spatial aura wash behind hardware
        if (!blackout) {
          const [r0, g0, b0] = evalShader(0.5, 0.4, t);
          const bgWash = lctx.createRadialGradient(W * 0.5, H * 0.42, 10, W * 0.5, H * 0.42, W * 0.55);
          bgWash.addColorStop(0, `rgba(${r0},${g0},${b0},0.16)`);
          bgWash.addColorStop(1, 'rgba(4,6,9,0)');
          lctx.fillStyle = bgWash;
          lctx.fillRect(0, 0, W, H);
        }

        // Helper for crisp architectural hardware box
        const drawZone = (x, y, w, h, label) => {
          lctx.strokeStyle = 'rgba(255,255,255,0.09)';
          lctx.fillStyle = 'rgba(10,13,19,0.72)';
          lctx.lineWidth = 1;
          lctx.beginPath();
          lctx.roundRect(x, y, w, h, 8);
          lctx.fill();
          lctx.stroke();
          lctx.fillStyle = 'rgba(148,163,184,0.68)';
          lctx.font = '600 9.5px "JetBrains Mono", monospace';
          lctx.fillText(label, x + 10, y + 15);
        };

        // Zones layout matching real LumenRGB Studio!
        drawZone(14, 12, 106, 250, 'FRONT INTAKE x3');
        drawZone(132, 12, 344, 78, '360MM AIO RADIATOR');
        drawZone(132, 100, 198, 162, 'ASUS ROG X870E AURA');
        drawZone(342, 100, 134, 162, 'DDR5 SMBUS x4');
        drawZone(488, 12, 258, 250, 'REAR + DESK STRIP');
        drawZone(14, 274, 732, 144, 'WOOTING 80HE / 65% MECHANICAL · SYNCED');

        // Helper for LED dot with crisp optical bloom + bright physical core
        const drawLed = (x, y, r, nx, ny) => {
          const [cr, cg, cb] = evalShader(nx, ny, t);
          if (!blackout) {
            lctx.fillStyle = `rgba(${cr},${cg},${cb},0.34)`;
            lctx.beginPath();
            lctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
            lctx.fill();
          }
          lctx.fillStyle = `rgb(${cr},${cg},${cb})`;
          lctx.beginPath();
          lctx.arc(x, y, r, 0, Math.PI * 2);
          lctx.fill();
          if (!blackout && (cr + cg + cb) > 260) {
            lctx.fillStyle = 'rgba(255,255,255,0.45)';
            lctx.beginPath();
            lctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
            lctx.fill();
          }
        };

        // 1. 3 Front Intake Fans (left column)
        for (let f = 0; f < 3; f++) {
          const cx = 67, cy = 62 + f * 74, rad = 25;
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            const lx = cx + Math.cos(ang) * rad;
            const ly = cy + Math.sin(ang) * rad;
            drawLed(lx, ly, 2.7, lx / W, ly / H);
          }
        }

        // 2. 3 Top AIO Fans
        for (let f = 0; f < 3; f++) {
          const cx = 194 + f * 110, cy = 53, rad = 21;
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            const lx = cx + Math.cos(ang) * rad;
            const ly = cy + Math.sin(ang) * rad;
            drawLed(lx, ly, 2.4, lx / W, ly / H);
          }
        }

        // 3. Motherboard Aura Row + VRM
        for (let i = 0; i < 7; i++) {
          const lx = 156 + i * 25;
          const ly = 190;
          drawLed(lx, ly, 4.2, lx / W, ly / H);
        }
        // Subtle glowing motherboard heatsink bar
        for (let i = 0; i < 5; i++) {
          const lx = 152, ly = 132 + i * 16;
          drawLed(lx, ly, 2.8, lx / W, ly / H);
        }

        // 4. 4 DDR5 SMBus RAM DIMMs (8 segments each)
        for (let stick = 0; stick < 4; stick++) {
          const sx = 358 + stick * 28;
          for (let seg = 0; seg < 8; seg++) {
            const sy = 126 + seg * 15.5;
            const [cr, cg, cb] = evalShader(sx / W, sy / H, t);
            lctx.fillStyle = `rgb(${cr},${cg},${cb})`;
            lctx.beginPath();
            lctx.roundRect(sx, sy, 18, 11.5, 2.5);
            lctx.fill();
          }
        }

        // 5. Rear Exhaust Fan + Desk ARGB Strip
        const rcx = 562, rcy = 104, rrad = 36;
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const lx = rcx + Math.cos(ang) * rrad;
          const ly = rcy + Math.sin(ang) * rrad;
          drawLed(lx, ly, 3.1, lx / W, ly / H);
        }
        // Vertical Desk Strip
        for (let i = 0; i < 14; i++) {
          const lx = 668, ly = 44 + i * 14.5;
          const [cr, cg, cb] = evalShader(lx / W, ly / H, t);
          lctx.fillStyle = `rgb(${cr},${cg},${cb})`;
          lctx.beginPath();
          lctx.roundRect(lx, ly, 54, 9.5, 3);
          lctx.fill();
        }
        // Horizontal underglow strip inside Rear box
        for (let i = 0; i < 10; i++) {
          const lx = 504 + i * 15, ly = 216;
          drawLed(lx, ly, 3.2, lx / W, ly / H);
        }

        // 6. 65% Mechanical Keyboard Matrix (5 rows × 15 cols)
        const kbX = 32, kbY = 298, keyW = 42, keyH = 16.8, gapX = 4.6, gapY = 4.4;
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 15; col++) {
            let x = kbX + col * (keyW + gapX);
            let w = keyW;
            if (row === 4 && col >= 4 && col <= 8) {
              if (col > 4) continue;
              w = keyW * 5 + gapX * 4; // Spacebar!
            }
            const y = kbY + row * (keyH + gapY);
            const [cr, cg, cb] = evalShader((x + w * 0.5) / W, (y + keyH * 0.5) / H, t);
            lctx.fillStyle = blackout ? '#0e1118' : `rgba(${cr},${cg},${cb},0.86)`;
            lctx.beginPath();
            lctx.roundRect(x, y, w, keyH, 4);
            lctx.fill();
            lctx.strokeStyle = 'rgba(0,0,0,0.45)';
            lctx.lineWidth = 1;
            lctx.stroke();
          }
        }
      }
      if (!prefersReduced) requestAnimationFrame(drawChassisFrame);
    };
    requestAnimationFrame(drawChassisFrame);
  }

  /* ------------------------------------------------------------------------
     7. RUSTYSTREAMS INTERACTIVE BENCHMARK SHOWDOWN + v1.0.11 UI SANDBOX
     ------------------------------------------------------------------------ */
  const benchData = {
    playback: {
      rustyVal: '~100–155 MB',
      rustyPct: 21,
      otherVal: '~639 MB',
      otherPct: 100,
      summary: '<strong>4× to 6× lower RAM during live 1080p playback</strong> — embedded torrent server stays completely off for Debrid/HTTP streams and tears down in ~20 ms on exit.'
    },
    idle: {
      rustyVal: '~3–15 MB',
      rustyPct: 3,
      otherVal: '~600–814 MB',
      otherPct: 100,
      summary: '<strong>~96% less idle memory</strong> — Slint native UI keeps libmpv, OpenGL video surfaces, and thumbnail decoders completely unloaded until you press Play.'
    },
    init: {
      rustyVal: '17 ms',
      rustyPct: 3,
      otherVal: '~7,400 ms',
      otherPct: 100,
      summary: '<strong>Instant 17 ms libmpv engine init</strong> (down from 7,477 ms cold startup) with automatic hardware decode fallback, Anime4K + AMD FSR shaders, and Smart Skip.'
    }
  };

  const sdRustyVal = document.getElementById('sd-rusty-val');
  const sdRustyBar = document.getElementById('sd-rusty-bar');
  const sdOtherVal = document.getElementById('sd-other-val');
  const sdOtherBar = document.getElementById('sd-other-bar');
  const sdSummary = document.getElementById('sd-summary');

  document.querySelectorAll('[data-bench]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = benchData[btn.dataset.bench];
      if (!d) return;
      document.querySelectorAll('[data-bench]').forEach(b => b.classList.toggle('active', b === btn));
      if (sdRustyVal) sdRustyVal.textContent = d.rustyVal;
      if (sdRustyBar) sdRustyBar.style.width = `${d.rustyPct}%`;
      if (sdOtherVal) sdOtherVal.textContent = d.otherVal;
      if (sdOtherBar) sdOtherBar.style.width = `${d.otherPct}%`;
      if (sdSummary) sdSummary.innerHTML = d.summary;
    });
  });

  // Spoiler Blur Toggle
  const eyeBtn = document.getElementById('spoiler-eye-btn');
  const eyeLabel = document.getElementById('spoiler-eye-label');
  const epArt = document.getElementById('episode-art-inner');
  const spoilerBadge = document.getElementById('spoiler-badge');
  let spoilerBlurred = true;

  eyeBtn?.addEventListener('click', () => {
    spoilerBlurred = !spoilerBlurred;
    epArt?.classList.toggle('is-blurred', spoilerBlurred);
    spoilerBadge?.classList.toggle('hidden', !spoilerBlurred);
    if (eyeLabel) eyeLabel.textContent = spoilerBlurred ? 'Peek Episode' : 'Hide Spoiler';
    notchNotify(spoilerBlurred ? 'Next-episode spoiler blur enabled' : 'Spoiler revealed · Toggle in Settings', 'copper', 2100);
  });

  // Live Check-for-Updates Micro-Interaction
  const checkBtn = document.getElementById('forge-check-btn');
  const updaterTxt = document.getElementById('updater-status-text');
  checkBtn?.addEventListener('click', () => {
    if (checkBtn.disabled) return;
    checkBtn.disabled = true;
    checkBtn.textContent = 'Checking…';
    if (updaterTxt) updaterTxt.textContent = 'Querying GitHub Releases (HANDOFLORDD/rustystreams)…';
    setTimeout(() => {
      const d = new Date();
      const ts = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
      if (updaterTxt) updaterTxt.textContent = `You are up to date (v1.0.11) · Checked at ${ts}`;
      checkBtn.textContent = 'Check again';
      checkBtn.disabled = false;
      notchNotify('RustyStreams v1.0.11 is up to date', 'emerald', 2200);
    }, 650);
  });

  // Animated Star Capsule Celebration Preview
  const starCap = document.getElementById('star-capsule-demo');
  const starCapBtn = document.getElementById('star-cap-btn');
  const starCapTitle = document.getElementById('star-cap-title');
  const starCapSub = document.getElementById('star-cap-sub');
  let starResetTimer = null;

  starCapBtn?.addEventListener('click', () => {
    if (!starCap) return;
    starCap.classList.add('celebrated');
    if (starCapTitle) starCapTitle.textContent = 'Thank you for the support! ★';
    if (starCapSub) starCapSub.textContent = 'Stops prompting forever once starred';
    starCapBtn.textContent = '✓ Starred';
    notchNotify('★ Starred on GitHub — Thank you!', 'emerald', 2200);
    clearTimeout(starResetTimer);
    starResetTimer = setTimeout(() => {
      starCap.classList.remove('celebrated');
      if (starCapTitle) starCapTitle.textContent = 'Enjoying RustyStreams?';
      if (starCapSub) starCapSub.textContent = 'Zero telemetry · Star on GitHub';
      starCapBtn.textContent = '★ Test Animation';
    }, 2600);
  });

  /* ------------------------------------------------------------------------
     8. INTERACTIVE WINDOWS RAM BLOAT CALCULATOR
     ------------------------------------------------------------------------ */
  const bloatBtns = Array.from(document.querySelectorAll('#bloat-grid .bloat-toggle'));
  const gaugeArc = document.getElementById('gauge-arc');
  const calcSavedGb = document.getElementById('calc-saved-gb');
  const calcPct = document.getElementById('calc-pct');
  const calcBloatMb = document.getElementById('calc-bloat-mb');
  const calcRustyMb = document.getElementById('calc-rusty-mb');
  const calcSvcs = document.getElementById('calc-svcs');

  const recomputeCalc = () => {
    let bloat = 0;
    let svcs = 0;
    const appsNeeded = new Set();
    bloatBtns.forEach(btn => {
      if (btn.classList.contains('selected')) {
        bloat += Number(btn.dataset.mb || 0);
        svcs += Number(btn.dataset.svcs || 0);
        appsNeeded.add(btn.dataset.app);
      }
    });

    let rusty = 0;
    if (appsNeeded.has('lumen')) rusty += 3;
    if (appsNeeded.has('notch')) rusty += 15;
    if (appsNeeded.has('streams')) rusty += 120;

    const saved = Math.max(0, bloat - rusty);
    const pct = bloat > 0 ? Math.round((saved / bloat) * 100) : 0;

    if (calcSavedGb) {
      calcSavedGb.textContent = saved >= 1000
        ? `${(saved / 1024).toFixed(2)} GB`
        : `${saved} MB`;
    }
    if (calcPct) calcPct.textContent = `${pct}% LESS RAM`;
    if (calcBloatMb) calcBloatMb.textContent = `${bloat.toLocaleString()} MB`;
    if (calcRustyMb) calcRustyMb.textContent = `~${rusty} MB`;
    if (calcSvcs) calcSvcs.textContent = `${svcs} daemons`;

    if (gaugeArc) {
      const circ = 477.5;
      gaugeArc.style.strokeDashoffset = String(circ * (1 - pct / 100));
    }
  };

  bloatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('selected');
      recomputeCalc();
    });
  });
  recomputeCalc();

  /* ------------------------------------------------------------------------
     9. INTERACTIVE CLICK-THROUGH HITBOX DEMO (SetWindowRgn visualizer)
     ------------------------------------------------------------------------ */
  const hitboxDemo = document.getElementById('hitbox-demo');
  const hitboxPill = document.getElementById('hitbox-pill');
  const hitboxReadout = document.getElementById('hitbox-readout');

  hitboxDemo?.addEventListener('pointermove', (e) => {
    if (!hitboxReadout) return;
    if (e.target === hitboxPill) {
      hitboxReadout.textContent = '● INSIDE ROUNDED RGN → ISLAND CAPTURES INPUT';
      hitboxReadout.style.color = '#fb923c';
    } else {
      hitboxReadout.textContent = '○ OUTSIDE PILL → CLICK PASSES THROUGH TO BROWSER TABS';
      hitboxReadout.style.color = '#34d399';
    }
  });
  hitboxDemo?.addEventListener('pointerleave', () => {
    if (!hitboxReadout) return;
    hitboxReadout.textContent = 'HOVER AREA TO TEST CLICK-THROUGH';
    hitboxReadout.style.color = '#34d399';
  });

  /* ------------------------------------------------------------------------
     10. TABBED INSTALL TERMINAL + COPY WITH DYNAMIC ISLAND NOTIFICATION
     ------------------------------------------------------------------------ */
  const termTabs = Array.from(document.querySelectorAll('[data-term]'));
  const termPanes = Array.from(document.querySelectorAll('[data-term-pane]'));

  termTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.term;
      termTabs.forEach(b => b.classList.toggle('active', b === btn));
      termPanes.forEach(p => p.classList.toggle('active', p.dataset.termPane === k));
    });
  });

  document.querySelectorAll('.copy-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy') || '';
      navigator.clipboard?.writeText(text).then(() => {
        const prev = btn.textContent;
        btn.textContent = 'Copied ✓';
        notchNotify('✓ Install command copied to clipboard', 'emerald', 2200);
        setTimeout(() => { btn.textContent = prev; }, 1600);
      }).catch(() => {
        notchNotify('Select and copy command manually', 'amber', 2000);
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. LIVE GITHUB STARS & DOWNLOADS HYDRATION (Zero backend, graceful)
     ------------------------------------------------------------------------ */
  (async () => {
    const repos = ['rustynotch', 'lumenrgb', 'rustystreams'];
    let totalStars = 0;
    let totalDownloads = 0;
    try {
      await Promise.all(repos.map(async (r) => {
        const [metaRes, relRes] = await Promise.all([
          fetch(`https://api.github.com/repos/HANDOFLORDD/${r}`),
          fetch(`https://api.github.com/repos/HANDOFLORDD/${r}/releases?per_page=15`)
        ]);
        if (metaRes.ok) {
          const meta = await metaRes.json();
          const stars = Number(meta.stargazers_count || 0);
          totalStars += stars;
          if (stars >= 10) {
            const stEl = document.getElementById(`card-stat-${r}`);
            const lbEl = document.getElementById(`card-lbl-${r}`);
            if (stEl) stEl.textContent = `★ ${stars.toLocaleString()}`;
            if (lbEl) lbEl.textContent = 'GitHub stars';
          }
        }
        if (relRes.ok) {
          const rels = await relRes.json();
          if (Array.isArray(rels)) {
            for (const rel of rels) {
              for (const a of (rel.assets || [])) totalDownloads += Number(a.download_count || 0);
            }
          }
        }
      }));
      const navStars = document.getElementById('nav-stars-label');
      if (navStars && totalStars >= 5) navStars.textContent = `${totalStars.toLocaleString()} ★`;
      const heroDl = document.getElementById('hero-downloads');
      if (heroDl && totalDownloads > 0) heroDl.textContent = `${totalDownloads.toLocaleString()}+`;
    } catch (_) {
      // Quietly keep verified static metrics when offline or API rate-limited
    }
  })();
})();
