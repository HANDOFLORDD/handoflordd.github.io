/* ==========================================================================
   THE RUSTY SUITE v2 — Kinetic Motion, Volumetric Aurora & 12 Live Themes
   Zero dependencies · 60-120fps · Respects prefers-reduced-motion
   ========================================================================== */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. VOLUMETRIC AURORA SILK RIBBONS + INTERACTIVE FLOATING EMBER PARTICLES
     ------------------------------------------------------------------------ */
  const auroraCanvas = document.getElementById('aurora-canvas');
  if (auroraCanvas) {
    const ctx = auroraCanvas.getContext('2d', { alpha: false });
    let W = 0, H = 0;
    let mx = 0.5, my = 0.3, tx = 0.5, ty = 0.3;
    let paused = false;

    const particles = Array.from({ length: 46 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00022,
      r: 1.0 + Math.random() * 1.9,
      hue: i % 3 === 0 ? '#fb923c' : i % 3 === 1 ? '#34d399' : '#7dd3fc',
      phase: Math.random() * Math.PI * 2
    }));

    const resize = () => {
      W = Math.min(window.innerWidth, 1600);
      H = Math.min(window.innerHeight, 1000);
      auroraCanvas.width = W;
      auroraCanvas.height = H;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX / Math.max(1, window.innerWidth);
      ty = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => { paused = document.hidden; });

    const renderAurora = (now) => {
      if (!paused) {
        const t = now * 0.00034;
        mx += (tx - mx) * 0.05;
        my += (ty - my) * 0.05;

        // Deep luminous midnight indigo-obsidian base (never flat dead black!)
        const base = ctx.createLinearGradient(0, 0, 0, H);
        base.addColorStop(0, '#090d19');
        base.addColorStop(0.5, '#070912');
        base.addColorStop(1, '#05070e');
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, W, H);

        // Flowing volumetric silk aurora blobs (rich studio luminance)
        const orbs = [
          { x: 0.24 + Math.sin(t * 1.1) * 0.14 + (mx - 0.5) * 0.12, y: 0.16 + Math.cos(t * 0.9) * 0.08, rad: 0.60, c0: 'rgba(249,115,22,0.32)', c1: 'rgba(234,88,12,0.095)' },
          { x: 0.78 + Math.cos(t * 0.85) * 0.12 - (mx - 0.5) * 0.1, y: 0.22 + Math.sin(t * 1.05) * 0.1, rad: 0.56, c0: 'rgba(56,189,248,0.25)', c1: 'rgba(99,102,241,0.08)' },
          { x: 0.52 + Math.sin(t * 0.7) * 0.16, y: 0.62 + Math.cos(t * 0.8) * 0.12, rad: 0.56, c0: 'rgba(16,185,129,0.20)', c1: 'rgba(168,85,247,0.08)' },
          { x: mx, y: my, rad: 0.30, c0: 'rgba(251,146,60,0.16)', c1: 'rgba(251,191,36,0.03)' }
        ];

        for (const o of orbs) {
          const cx = o.x * W, cy = o.y * H, rr = Math.max(W, H) * o.rad;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
          g.addColorStop(0, o.c0);
          g.addColorStop(0.5, o.c1);
          g.addColorStop(1, 'rgba(7,9,18,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }

        // Flowing translucent silk aurora ribbon waves
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 2; r++) {
          ctx.beginPath();
          const yBase = H * (0.24 + r * 0.18);
          for (let x = 0; x <= W; x += 28) {
            const nx = x / W;
            const y = yBase + Math.sin(nx * 4.5 + t * (1.8 + r * 0.5) + r * 2) * 38
              + Math.cos(nx * 2.4 - t * 1.2) * 22;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineTo(W, yBase + 110);
          ctx.lineTo(0, yBase + 110);
          ctx.closePath();
          const rg = ctx.createLinearGradient(0, yBase - 40, W, yBase + 90);
          if (r === 0) {
            rg.addColorStop(0, 'rgba(249,115,22,0)');
            rg.addColorStop(0.35, 'rgba(251,146,60,0.105)');
            rg.addColorStop(0.7, 'rgba(56,189,248,0.085)');
            rg.addColorStop(1, 'rgba(168,85,247,0)');
          } else {
            rg.addColorStop(0, 'rgba(16,185,129,0)');
            rg.addColorStop(0.45, 'rgba(52,211,153,0.085)');
            rg.addColorStop(0.8, 'rgba(167,139,250,0.075)');
            rg.addColorStop(1, 'rgba(249,115,22,0)');
          }
          ctx.fillStyle = rg;
          ctx.fill();
        }
        ctx.restore();

        // Floating glowing motes that gently swirl near cursor
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;

          const dx = p.x - mx, dy = p.y - my;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.14 && dist > 0.001) {
            p.x += (dx / dist) * 0.0005;
            p.y += (dy / dist) * 0.0005;
          }

          const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(now * 0.002 + p.phase));
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.hue;
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (!reduced) requestAnimationFrame(renderAurora);
    };
    requestAnimationFrame(renderAurora);
  }

  /* ------------------------------------------------------------------------
     2. LIVING SPLIT ISLAND NAVBAR + GLIDING HIGHLIGHT PILL + MORPH API
     ------------------------------------------------------------------------ */
  const navIsland = document.getElementById('nav-island');
  const navToastText = document.getElementById('nav-toast-text');
  const navToastDot = document.getElementById('nav-toast-dot');
  const scrollBar = document.getElementById('scroll-bar');
  const navGlider = document.getElementById('nav-glider');
  const navLinks = Array.from(document.querySelectorAll('#island-nav a[data-sec]'));
  const islandClock = document.getElementById('island-clock');
  const simClock = document.getElementById('sim-clock');

  const updateClocks = () => {
    const d = new Date();
    const txt = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    if (islandClock) islandClock.textContent = txt;
    if (simClock) simClock.textContent = txt;
  };
  updateClocks();
  setInterval(updateClocks, 15000);

  const moveGlider = (el) => {
    if (!navGlider) return;
    if (!el) { navGlider.style.opacity = '0'; return; }
    navGlider.style.opacity = '1';
    navGlider.style.width = `${el.offsetWidth}px`;
    navGlider.style.transform = `translateX(${el.offsetLeft}px)`;
  };

  let navToastTimer = null;
  const toneHex = { copper: '#fb923c', emerald: '#34d399', crimson: '#fb7185', amber: '#fbbf24', violet: '#c084fc' };

  function notchNotify(text, tone = 'copper', duration = 2200) {
    if (!navIsland || !navToastText) return;
    navToastText.textContent = text;
    if (navToastDot) navToastDot.style.background = toneHex[tone] || toneHex.copper;
    navIsland.classList.remove('tone-copper', 'tone-emerald', 'tone-crimson', 'tone-amber', 'tone-violet');
    navIsland.classList.add('notifying', `tone-${tone}`);
    clearTimeout(navToastTimer);
    navToastTimer = setTimeout(() => navIsland.classList.remove('notifying'), duration);
  }

  const trackedSections = ['rustynotch', 'lumenrgb', 'rustystreams', 'calculator', 'install']
    .map(id => document.getElementById(id)).filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollBar) scrollBar.style.width = `${Math.min(100, (y / maxS) * 100)}%`;
    if (navIsland) navIsland.classList.toggle('scrolled', y > 36);

    let current = '';
    for (const sec of trackedSections) {
      if (y + 240 >= sec.offsetTop) current = sec.id;
    }
    let activeLink = null;
    navLinks.forEach(a => {
      const on = a.dataset.sec === current;
      a.classList.toggle('active', on);
      if (on) activeLink = a;
    });
    moveGlider(activeLink);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     3. MAGNETIC BUTTONS, CURSOR SPOTLIGHT GLASS, PARALLAX CHIPS & REVEALS
     ------------------------------------------------------------------------ */
  if (!reduced) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    const parallaxChips = Array.from(document.querySelectorAll('[data-parallax]'));
    window.addEventListener('pointermove', (e) => {
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      parallaxChips.forEach(el => {
        const d = Number(el.dataset.parallax || 12);
        el.style.marginLeft = `${nx * d}px`;
        el.style.marginTop = `${ny * d * 0.6}px`;
      });
    }, { passive: true });
  }

  document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  });

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in-view');
        revealObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // Count-up stats
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = Number(el.dataset.count || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    if (!target || reduced) { el.textContent = `${prefix}${target.toLocaleString()}${suffix}`; return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1150);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = `${prefix}${Math.round(target * eased).toLocaleString()}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  /* ------------------------------------------------------------------------
     4. HERO MACOS DOCK + 3D PERSPECTIVE MONITOR STAGE
     ------------------------------------------------------------------------ */
  const heroTiltWrap = document.getElementById('hero-tilt-wrap');
  const heroMonitor = document.getElementById('hero-monitor');
  if (heroTiltWrap && heroMonitor && !reduced) {
    heroTiltWrap.addEventListener('pointermove', (e) => {
      const r = heroTiltWrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      heroMonitor.style.transform = `rotateY(${nx * 6}deg) rotateX(${-ny * 4.5}deg)`;
    });
    heroTiltWrap.addEventListener('pointerleave', () => {
      heroMonitor.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  const stageInfo = {
    notch: {
      title: 'RustyNotch — Dynamic Island at 360 Hz',
      sub: '1.9 MB pure-Rust EXE · ~15 MB RAM · Auto-hides in games',
      dl: 'https://github.com/HANDOFLORDD/rustynotch/releases/latest',
      repo: 'https://github.com/HANDOFLORDD/rustynotch',
      isLumen: false
    },
    lumen: {
      title: 'LumenRGB — 24 Curated Oklab Lighting Themes',
      sub: '708+ native USB HID devices + PawnIO DDR5 RAM · ~2–5 MB tray RAM',
      dl: 'https://github.com/HANDOFLORDD/lumenrgb/releases/latest',
      repo: 'https://github.com/HANDOFLORDD/lumenrgb',
      isLumen: true
    },
    streams: {
      title: 'RustyStreams v1.0.11 — Cinema Without Chromium',
      sub: '~100–155 MB active 1080p playback · 17 ms libmpv init · Zero login wall',
      dl: 'https://github.com/HANDOFLORDD/rustystreams/releases/latest',
      repo: 'https://github.com/HANDOFLORDD/rustystreams',
      isLumen: false
    }
  };

  const dockItems = Array.from(document.querySelectorAll('.dock-item'));
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const stTitle = document.getElementById('stage-title');
  const stSub = document.getElementById('stage-sub');
  const stDl = document.getElementById('stage-dl');
  const stRepo = document.getElementById('stage-repo');
  const stageKeys = ['notch', 'lumen', 'streams'];
  let stageIdx = 0, stageManual = false;

  const setHeroStage = (key) => {
    const info = stageInfo[key];
    if (!info) return;
    stageIdx = stageKeys.indexOf(key);
    dockItems.forEach(d => {
      const on = d.dataset.stage === key;
      d.classList.toggle('active', on);
      d.setAttribute('aria-selected', String(on));
    });
    heroSlides.forEach(s => s.classList.toggle('active', s.dataset.slide === key));
    heroMonitor?.classList.toggle('theme-lumen', info.isLumen);
    if (stTitle) stTitle.textContent = info.title;
    if (stSub) stSub.textContent = info.sub;
    if (stDl) stDl.href = info.dl;
    if (stRepo) stRepo.href = info.repo;
  };

  dockItems.forEach((d, idx) => {
    d.addEventListener('click', () => {
      stageManual = true;
      setHeroStage(d.dataset.stage);
    });
    if (!reduced) {
      d.addEventListener('pointerenter', () => {
        dockItems.forEach((other, j) => {
          const dist = Math.abs(idx - j);
          if (dist === 0) other.style.transform = 'translateY(-9px) scale(1.13)';
          else if (dist === 1) other.style.transform = 'translateY(-4px) scale(1.05)';
          else other.style.transform = '';
        });
      });
      d.addEventListener('pointerleave', () => {
        dockItems.forEach(other => { other.style.transform = ''; });
      });
    }
  });

  if (!reduced) {
    setInterval(() => {
      if (!stageManual && !document.hidden) setHeroStage(stageKeys[(stageIdx + 1) % stageKeys.length]);
    }, 5400);
  }

  /* ------------------------------------------------------------------------
     5. RUSTYNOTCH LIVE SPLIT ISLAND + LIVE WAVY AUDIO SEEKBAR
     ------------------------------------------------------------------------ */
  let micMuted = false, caffeineOn = false;
  const wingMute = document.getElementById('wing-mute');
  const wingCaf = document.getElementById('wing-caffeine');
  const simMute = document.getElementById('sim-mute-btn');
  const simCaf = document.getElementById('sim-caffeine-btn');
  const simLeft = document.getElementById('sim-pill-left');
  const simMsg = document.getElementById('sim-morph-msg');
  let simT = null;

  const morphNotch = (msg, tone) => {
    if (simLeft && simMsg) {
      simMsg.textContent = msg;
      simLeft.classList.remove('tone-crimson', 'tone-amber', 'tone-emerald');
      simLeft.classList.add('morphing', `tone-${tone}`);
      clearTimeout(simT);
      simT = setTimeout(() => simLeft.classList.remove('morphing'), 2300);
    }
    notchNotify(msg, tone, 2300);
  };

  const toggleMic = () => {
    micMuted = !micMuted;
    wingMute?.classList.toggle('muted-on', micMuted);
    simMute?.classList.toggle('active-mute', micMuted);
    morphNotch(micMuted ? 'All Microphones Muted' : 'Microphones Active', micMuted ? 'crimson' : 'emerald');
  };

  const toggleCaf = () => {
    caffeineOn = !caffeineOn;
    wingCaf?.classList.toggle('caffeine-on', caffeineOn);
    simCaf?.classList.toggle('active-caffeine', caffeineOn);
    morphNotch(caffeineOn ? 'Caffeine Active · Display Awake' : 'Caffeine Disabled', caffeineOn ? 'amber' : 'copper');
  };

  wingMute?.addEventListener('click', toggleMic);
  simMute?.addEventListener('click', toggleMic);
  wingCaf?.addEventListener('click', toggleCaf);
  simCaf?.addEventListener('click', toggleCaf);

  // Notch studio screenshot switcher
  const notchTabs = Array.from(document.querySelectorAll('[data-notch-tab]'));
  const notchImgs = Array.from(document.querySelectorAll('[data-notch-img]'));
  notchTabs.forEach(btn => btn.addEventListener('click', () => {
    const k = btn.dataset.notchTab;
    notchTabs.forEach(b => b.classList.toggle('active', b === btn));
    notchImgs.forEach(i => i.classList.toggle('active', i.dataset.notchImg === k));
  }));

  // Live Interactive Wavy Audio Seekbar SVG (scrubbable + spring play/pause!)
  const wavySvg = document.getElementById('wavy-svg');
  const wavyPath = document.getElementById('wavy-path');
  const wavyKnob = document.getElementById('wavy-knob');
  const mpPlayBtn = document.getElementById('mp-play-btn');
  const mpCard = document.getElementById('mini-player-card');
  let playing = true, waveAmp = 5.4, playheadX = 232;

  mpPlayBtn?.addEventListener('click', () => {
    playing = !playing;
    mpPlayBtn.textContent = playing ? '❚❚' : '▶';
    mpCard?.classList.toggle('paused', !playing);
    notchNotify(playing ? 'Now Playing · Midnight City' : 'Playback Paused', 'copper', 1600);
  });

  wavySvg?.addEventListener('click', (e) => {
    const r = wavySvg.getBoundingClientRect();
    const frac = Math.max(0.06, Math.min(0.96, (e.clientX - r.left) / Math.max(1, r.width)));
    playheadX = frac * 360;
  });

  if (wavyPath) {
    const drawWave = (now) => {
      const targetAmp = playing ? 5.4 : 0.35;
      waveAmp += (targetAmp - waveAmp) * 0.12;
      const t = now * 0.0055;
      let d = 'M 0 13';
      const maxX = Math.max(12, Math.round(playheadX));
      for (let x = 0; x <= maxX; x += 4) {
        const edge = Math.min(1, x / 16, (maxX - x) / 16);
        const y = 13 + Math.sin(x * 0.18 - t) * waveAmp * edge;
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      wavyPath.setAttribute('d', d);
      if (wavyKnob) wavyKnob.setAttribute('cx', String(maxX));
      if (!reduced) requestAnimationFrame(drawWave);
    };
    requestAnimationFrame(drawWave);
  }

  /* ------------------------------------------------------------------------
     6. LUMENRGB LIVING 12-THEME GALLERY (REAL-TIME ANIMATED SHADER CARDS!)
     ------------------------------------------------------------------------ */
  const lumenThemes = [
    { id: 'jade', name: 'Jade Obsidian', desc: 'Deep obsidian shadows with luminous emerald & amethyst veins', accent: '#34d399', glow: 'rgba(16,185,129,0.34)', glow2: 'rgba(168,85,247,0.22)', tone: 'emerald', dots: ['#065f46', '#10b981', '#34d399', '#a855f7'], mode: 'ribbon', stops: [[4,16,20],[6,95,70],[52,211,153],[168,85,247],[6,78,59]] },
    { id: 'nebula', name: 'Neon Nebula', desc: 'Domain-warped cosmic clouds with electric cyan & magenta', accent: '#e879f9', glow: 'rgba(217,70,239,0.32)', glow2: 'rgba(6,182,212,0.24)', tone: 'violet', dots: ['#06b6d4', '#6366f1', '#ec4899', '#e879f9'], mode: 'plasma', stops: [[12,18,44],[6,182,212],[236,72,153],[139,92,246],[34,211,238]] },
    { id: 'galaxy', name: 'Galaxy Ripples', desc: 'Concentric deep-space interference rings in cobalt & violet', accent: '#818cf8', glow: 'rgba(99,102,241,0.34)', glow2: 'rgba(192,132,252,0.24)', tone: 'violet', dots: ['#1e1b4b', '#4f46e5', '#a855f7', '#e879f9'], mode: 'rings', stops: [[6,8,24],[49,46,129],[124,58,237],[217,70,239],[12,14,34]] },
    { id: 'darkmagic', name: 'Dark Magic', desc: 'Arcane ultraviolet currents pierced by crimson energy', accent: '#f43f5e', glow: 'rgba(244,63,94,0.32)', glow2: 'rgba(126,34,206,0.24)', tone: 'crimson', dots: ['#3b0764', '#9333ea', '#e11d48', '#fb7185'], mode: 'plasma', stops: [[14,5,18],[88,28,135],[225,29,72],[251,113,133],[22,8,20]] },
    { id: 'ember', name: 'Obsidian Ember', desc: 'Glowing furnace coal embers rising through smoldering slate', accent: '#fb923c', glow: 'rgba(249,115,22,0.36)', glow2: 'rgba(251,191,36,0.22)', tone: 'copper', dots: ['#431407', '#c2410c', '#f97316', '#fbbf24'], mode: 'ember', stops: [[14,6,5],[124,45,18],[249,115,22],[251,191,36],[46,16,8]] },
    { id: 'boreal', name: 'Boreal Curtain', desc: 'Northern lights rippling through cold teal and violet skies', accent: '#2dd4bf', glow: 'rgba(45,212,191,0.34)', glow2: 'rgba(99,102,241,0.22)', tone: 'emerald', dots: ['#042f2e', '#0d9488', '#2dd4bf', '#818cf8'], mode: 'curtain', stops: [[4,12,22],[13,148,136],[45,212,191],[129,140,248],[4,16,28]] },
    { id: 'storm', name: 'Neon Storm', desc: 'Electric storm cells crackling with cyan lightning arcs', accent: '#22d3ee', glow: 'rgba(34,211,238,0.34)', glow2: 'rgba(14,165,233,0.22)', tone: 'emerald', dots: ['#082f49', '#0284c7', '#22d3ee', '#cffafe'], mode: 'storm', stops: [[4,12,20],[8,65,92],[34,211,238],[186,230,253],[6,22,36]] },
    { id: 'sunset', name: 'Sunset Drive', desc: 'Synthwave horizon melting through magenta into molten gold', accent: '#f472b6', glow: 'rgba(244,114,182,0.34)', glow2: 'rgba(249,115,22,0.24)', tone: 'copper', dots: ['#4c1d95', '#db2777', '#f97316', '#fde047'], mode: 'horizon', stops: [[34,12,56],[190,24,93],[249,115,22],[253,224,71],[24,10,42]] },
    { id: 'tokyo', name: 'Tokyo Rain', desc: 'Neon rain streaks sliding across a midnight cyberpunk skyline', accent: '#fb7185', glow: 'rgba(251,113,133,0.32)', glow2: 'rgba(56,189,248,0.24)', tone: 'crimson', dots: ['#0f172a', '#06b6d4', '#f43f5e', '#fbcfe8'], mode: 'rain', stops: [[6,9,18],[6,182,212],[244,63,94],[251,207,232]] },
    { id: 'bio', name: 'Bioluminescence', desc: 'Abyssal ocean waves glowing with pulsing turquoise light', accent: '#38bdf8', glow: 'rgba(56,189,248,0.34)', glow2: 'rgba(20,184,166,0.22)', tone: 'emerald', dots: ['#042f2e', '#0891b2', '#38bdf8', '#a7f3d0'], mode: 'rings', stops: [[3,14,24],[8,145,178],[56,189,248],[167,243,208],[4,24,36]] },
    { id: 'visor', name: 'Visor Stealth', desc: 'Precision crimson scanner sweep across pure obsidian glass', accent: '#f43f5e', glow: 'rgba(244,63,94,0.36)', glow2: 'rgba(251,113,133,0.2)', tone: 'crimson', dots: ['#09090b', '#9f1239', '#f43f5e', '#fff1f2'], mode: 'visor', stops: [[6,6,10],[190,18,60],[255,241,242]] },
    { id: 'multizone', name: 'Multizone Studio', desc: 'Architectural full-spectrum color sweep calibrated in Oklab', accent: '#a78bfa', glow: 'rgba(167,139,250,0.34)', glow2: 'rgba(249,115,22,0.22)', tone: 'violet', dots: ['#f97316', '#ec4899', '#8b5cf6', '#06b6d4'], mode: 'prism', stops: [[249,115,22],[236,72,153],[139,92,246],[6,182,212],[16,185,129],[249,115,22]] }
  ];

  const themesWall = document.getElementById('themes-wall');
  const activeOrb = document.getElementById('active-orb');
  const activeSceneName = document.getElementById('active-scene-name');
  const activeSceneDesc = document.getElementById('active-scene-desc');
  const intSlider = document.getElementById('theme-intensity');
  const tmpSlider = document.getElementById('theme-tempo');
  const lblInt = document.getElementById('lbl-intensity');
  const lblTmp = document.getElementById('lbl-tempo');
  let themeIntensity = 0.9, themeTempo = 0.55;

  const mixRGB = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const sampleStops = (stops, v) => {
    const c = Math.max(0, Math.min(0.999, v));
    const sc = c * (stops.length - 1);
    const i = Math.floor(sc);
    return mixRGB(stops[i], stops[i + 1], sc - i);
  };

  const selectLumenTheme = (theme, announce = true) => {
    document.documentElement.style.setProperty('--lumen-accent', theme.accent);
    document.documentElement.style.setProperty('--lumen-glow', theme.glow);
    document.documentElement.style.setProperty('--lumen-glow-2', theme.glow2);
    if (activeOrb) activeOrb.style.background = `linear-gradient(135deg, ${theme.dots[1]}, ${theme.dots[2]}, ${theme.dots[3]})`;
    if (activeSceneName) activeSceneName.textContent = theme.name;
    if (activeSceneDesc) activeSceneDesc.textContent = theme.desc;
    document.querySelectorAll('.theme-card').forEach(c => c.classList.toggle('active', c.dataset.themeId === theme.id));
    if (announce) notchNotify(`LumenRGB Theme → ${theme.name}`, theme.tone, 1900);
  };

  const themeCanvases = [];
  if (themesWall) {
    lumenThemes.forEach((th, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `theme-card${idx === 0 ? ' active' : ''}`;
      card.dataset.themeId = th.id;
      card.style.setProperty('--card-accent', th.accent);
      card.style.setProperty('--card-glow', th.glow);
      card.innerHTML = `
        <div class="theme-canvas-wrap">
          <canvas width="96" height="54"></canvas>
          <span class="theme-active-badge">ACTIVE</span>
        </div>
        <div class="theme-meta-row">
          <span class="theme-title">${th.name}</span>
          <span class="theme-dots">${th.dots.map(c => `<i style="background:${c}"></i>`).join('')}</span>
        </div>
        <div class="theme-sub">${th.desc}</div>
      `;
      card.addEventListener('click', () => selectLumenTheme(th, true));
      themesWall.appendChild(card);
      const cv = card.querySelector('canvas');
      themeCanvases.push({ th, ctx: cv.getContext('2d'), w: cv.width, h: cv.height, img: cv.getContext('2d').createImageData(cv.width, cv.height) });
    });
    selectLumenTheme(lumenThemes[0], false);
  }

  intSlider?.addEventListener('input', () => {
    themeIntensity = Number(intSlider.value) / 100;
    if (lblInt) lblInt.textContent = `${intSlider.value}%`;
  });
  tmpSlider?.addEventListener('input', () => {
    themeTempo = Number(tmpSlider.value) / 100;
    if (lblTmp) lblTmp.textContent = `${tmpSlider.value}%`;
  });

  // View switcher (Interactive Themes vs Real App Shots)
  let themesPaneActive = true;
  const lumenViewBtns = Array.from(document.querySelectorAll('[data-lumen-view]'));
  const lumenPanes = Array.from(document.querySelectorAll('[data-lumen-pane]'));
  lumenViewBtns.forEach(btn => btn.addEventListener('click', () => {
    const k = btn.dataset.lumenView;
    themesPaneActive = (k === 'themes');
    lumenViewBtns.forEach(b => b.classList.toggle('active', b === btn));
    lumenPanes.forEach(p => p.classList.toggle('active', p.dataset.lumenPane === k));
  }));

  // Render all 12 miniature fluid Oklab theme canvases at silky speed when visible!
  let wallInView = true;
  if (themesWall) {
    new IntersectionObserver(es => { wallInView = es[0]?.isIntersecting ?? true; }, { threshold: 0.05 }).observe(themesWall);
  }

  const renderThemeWall = (now) => {
    if (wallInView && themesPaneActive && !document.hidden && themeCanvases.length) {
      const t = now * 0.0011 * (0.35 + themeTempo * 1.7);
      for (const item of themeCanvases) {
        const { th, ctx, w, h, img } = item;
        const data = img.data;
        let ptr = 0;
        for (let y = 0; y < h; y++) {
          const ny = y / h;
          for (let x = 0; x < w; x++) {
            const nx = x / w;
            let rgb;
            if (th.mode === 'visor') {
              const sw = 0.5 + 0.44 * Math.sin(t * 2.1);
              const d = Math.abs(nx - sw);
              const core = Math.exp(-d * d * 70);
              const glow = Math.exp(-d * d * 12) * 0.55;
              rgb = [255 * Math.min(1, core + glow), 24 * glow + 210 * core * 0.85, 72 * glow + 225 * core * 0.85];
            } else if (th.mode === 'rain') {
              const col = Math.floor(nx * 14);
              const drop = (ny - t * (0.45 + (col % 3) * 0.2) + col * 0.37) % 1;
              const dd = drop < 0 ? drop + 1 : drop;
              const streak = dd < 0.16 ? (1 - dd / 0.16) : 0;
              rgb = streak > 0.05
                ? (col % 2 === 0 ? [34 * streak, 211 * streak, 238 * streak] : [244 * streak, 63 * streak, 110 * streak])
                : [6, 9, 18];
            } else if (th.mode === 'rings') {
              const dx = nx - 0.5, dy = (ny - 0.5) * 0.85;
              const v = 0.5 + 0.5 * Math.sin(Math.hypot(dx, dy) * 16 - t * 2.6);
              rgb = sampleStops(th.stops, v);
            } else if (th.mode === 'curtain') {
              const band = Math.exp(-Math.pow((ny - 0.52 - Math.sin(nx * 5.2 + t * 1.5) * 0.22), 2) * 26);
              const col = sampleStops(th.stops, 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(nx * 3.8 - t)));
              rgb = [col[0] * (0.14 + band * 0.95), col[1] * (0.14 + band * 0.95), col[2] * (0.18 + band * 0.95)];
            } else if (th.mode === 'ember') {
              const v = (1 - ny) * 0.85 + Math.sin(nx * 8 + t * 1.8) * 0.14 + Math.cos(ny * 7 + t * 2.6) * 0.12;
              rgb = sampleStops(th.stops, Math.max(0, Math.min(1, v)));
            } else if (th.mode === 'horizon') {
              const v = ny * 0.85 + Math.sin(nx * 4.5 + t * 1.4) * 0.12;
              rgb = sampleStops(th.stops, Math.max(0, Math.min(1, v)));
            } else if (th.mode === 'prism') {
              const v = (nx * 0.85 + ny * 0.25 - t * 0.22 + 10) % 1;
              rgb = sampleStops(th.stops, v);
            } else if (th.mode === 'storm') {
              const v = 0.5 + 0.5 * Math.sin(nx * 7 + Math.cos(ny * 6 + t * 2.2) * 1.8) * Math.cos(ny * 5 - t * 1.5);
              rgb = sampleStops(th.stops, v);
            } else if (th.mode === 'ribbon') {
              const wv = 0.5 + 0.5 * Math.sin(ny * 7.5 + Math.sin(nx * 4.2 + t * 1.4) * 1.6 - t);
              rgb = sampleStops(th.stops, wv);
            } else {
              const wv = 0.5 + 0.5 * Math.sin(nx * 5 + t * 1.5 + Math.cos(ny * 4.5 - t * 1.2) * 1.4);
              rgb = sampleStops(th.stops, wv);
            }
            data[ptr++] = Math.min(255, rgb[0] * themeIntensity);
            data[ptr++] = Math.min(255, rgb[1] * themeIntensity);
            data[ptr++] = Math.min(255, rgb[2] * themeIntensity);
            data[ptr++] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
      }
    }
    if (!reduced) requestAnimationFrame(renderThemeWall);
  };
  requestAnimationFrame(renderThemeWall);

  /* ------------------------------------------------------------------------
     7. RUSTYSTREAMS LIVE LAUNCH RACE + SPOILER BLUR + STAR PARTICLE BURST
     ------------------------------------------------------------------------ */
  const benchData = {
    playback: { rVal: '~100–155 MB', rPct: 21, oVal: '~639 MB', oPct: 100, msg: '<strong>4× to 6× less RAM during active 1080p playback</strong> — embedded torrent server stays completely off for Debrid/HTTP streams and exits cleanly in ~20 ms.' },
    idle: { rVal: '~3–15 MB', rPct: 3, oVal: '~600–814 MB', oPct: 100, msg: '<strong>~96% less idle memory</strong> — Slint keeps libmpv, video textures, and thumbnail workers unloaded until you hit Play.' },
    init: { rVal: '17 ms', rPct: 4, oVal: '~7,400 ms', oPct: 100, msg: '<strong>Instant 17 ms libmpv init</strong> (down from 7,477 ms cold startup) with Anime4K, AMD FSR upscaling, HDR mapping, and Smart Skip.' }
  };

  let curBench = 'playback';
  const sdRVal = document.getElementById('sd-rusty-val');
  const sdRBar = document.getElementById('sd-rusty-bar');
  const sdOVal = document.getElementById('sd-other-val');
  const sdOBar = document.getElementById('sd-other-bar');
  const sdSum = document.getElementById('sd-summary');
  const raceBtn = document.getElementById('race-btn');

  const applyBench = (k) => {
    curBench = k;
    const d = benchData[k];
    if (!d) return;
    document.querySelectorAll('[data-bench]').forEach(b => b.classList.toggle('active', b.dataset.bench === k));
    if (sdRVal) sdRVal.textContent = d.rVal;
    if (sdRBar) sdRBar.style.width = `${d.rPct}%`;
    if (sdOVal) sdOVal.textContent = d.oVal;
    if (sdOBar) sdOBar.style.width = `${d.oPct}%`;
    if (sdSum) sdSum.innerHTML = d.msg;
  };

  document.querySelectorAll('[data-bench]').forEach(b => b.addEventListener('click', () => applyBench(b.dataset.bench)));

  raceBtn?.addEventListener('click', () => {
    const d = benchData[curBench];
    if (!d || !sdRBar || !sdOBar) return;
    sdRBar.style.transition = 'none';
    sdOBar.style.transition = 'none';
    sdRBar.style.width = '2%';
    sdOBar.style.width = '2%';
    void sdRBar.offsetWidth;
    sdRBar.style.transition = 'width 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
    sdOBar.style.transition = 'width 1.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    sdRBar.style.width = `${d.rPct}%`;
    sdOBar.style.width = `${d.oPct}%`;
    notchNotify('⚡ RustyStreams finished 4×–6× lighter!', 'copper', 2000);
  });

  // Spoiler Blur + Cute Popping Orange Notice
  const eyeBtn = document.getElementById('spoiler-eye-btn');
  const eyeLbl = document.getElementById('spoiler-eye-label');
  const epArt = document.getElementById('episode-art-inner');
  const spBadge = document.getElementById('spoiler-badge');
  const spToast = document.getElementById('spoiler-mini-toast');
  let spBlur = true, spTimer = null;

  eyeBtn?.addEventListener('click', () => {
    spBlur = !spBlur;
    epArt?.classList.toggle('is-blurred', spBlur);
    spBadge?.classList.toggle('hidden', !spBlur);
    if (eyeLbl) eyeLbl.textContent = spBlur ? 'Peek Episode' : 'Hide Spoiler';
    if (!spBlur && spToast) {
      spToast.classList.add('show');
      clearTimeout(spTimer);
      spTimer = setTimeout(() => spToast.classList.remove('show'), 2600);
    } else {
      spToast?.classList.remove('show');
    }
    notchNotify(spBlur ? 'Spoiler blur locked' : 'Episode revealed · Configure in Settings', 'copper', 1900);
  });

  // Live GitHub Updater Check
  const checkBtn = document.getElementById('forge-check-btn');
  const updTxt = document.getElementById('updater-status-text');
  checkBtn?.addEventListener('click', () => {
    if (checkBtn.disabled) return;
    checkBtn.disabled = true;
    checkBtn.textContent = 'Checking…';
    if (updTxt) updTxt.textContent = 'Checking HANDOFLORDD/rustystreams releases…';
    setTimeout(() => {
      const d = new Date();
      const ts = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
      if (updTxt) updTxt.textContent = `Up to date (v1.0.11) · Checked at ${ts}`;
      checkBtn.textContent = '✓ Up to date';
      checkBtn.disabled = false;
      notchNotify('✓ RustyStreams v1.0.11 is up to date', 'emerald', 2100);
    }, 620);
  });

  // Cute Star Particle Burst Helper!
  function fireStarBurst(x, y) {
    if (reduced) return;
    const colors = ['#fbbf24', '#fb923c', '#34d399', '#fde68a', '#f97316'];
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      el.className = 'burst-particle';
      el.textContent = i % 3 === 0 ? '★' : '✦';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.color = colors[i % colors.length];
      document.body.appendChild(el);
      const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const dist = 42 + Math.random() * 58;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 18;
      el.animate([
        { transform: 'translate(-50%,-50%) scale(0.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.15) rotate(${(Math.random()-0.5)*160}deg)`, opacity: 0 }
      ], { duration: 720 + Math.random() * 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
        .onfinish = () => el.remove();
    }
  }

  const starCap = document.getElementById('star-capsule-demo');
  const starBtn = document.getElementById('star-cap-btn');
  const starTitle = document.getElementById('star-cap-title');
  const starSub = document.getElementById('star-cap-sub');
  let starReset = null;

  starBtn?.addEventListener('click', (e) => {
    if (!starCap) return;
    const r = starBtn.getBoundingClientRect();
    fireStarBurst(r.left + r.width / 2, r.top + r.height / 2);
    starCap.classList.add('celebrated');
    if (starTitle) starTitle.textContent = 'Thank you for the support! ★';
    if (starSub) starSub.textContent = 'Stops asking forever once starred';
    starBtn.textContent = '✓ Starred';
    notchNotify('★ Thank you for starring on GitHub!', 'emerald', 2300);
    clearTimeout(starReset);
    starReset = setTimeout(() => {
      starCap.classList.remove('celebrated');
      if (starTitle) starTitle.textContent = 'Enjoying RustyStreams?';
      if (starSub) starSub.textContent = 'Click to test the star burst animation';
      starBtn.textContent = '★ Star It';
    }, 2800);
  });

  /* ------------------------------------------------------------------------
     8. RAM LAB WITH SMOOTH ROLLING NUMBERS + HITBOX DEMO + INSTALL TERMINAL
     ------------------------------------------------------------------------ */
  const bloatBtns = Array.from(document.querySelectorAll('#bloat-grid .bloat-item'));
  const gaugeArc = document.getElementById('gauge-arc');
  const calcSavedEl = document.getElementById('calc-saved-gb');
  const calcPctEl = document.getElementById('calc-pct');
  const calcBloatEl = document.getElementById('calc-bloat-mb');
  const calcRustyEl = document.getElementById('calc-rusty-mb');
  const calcSvcsEl = document.getElementById('calc-svcs');
  let prevSavedMb = 0;

  const updateCalc = (clickEvent) => {
    let bloat = 0, svcs = 0;
    const needed = new Set();
    bloatBtns.forEach(b => {
      if (b.classList.contains('selected')) {
        bloat += Number(b.dataset.mb || 0);
        svcs += Number(b.dataset.svcs || 0);
        needed.add(b.dataset.app);
      }
    });
    let rusty = 0;
    if (needed.has('lumen')) rusty += 3;
    if (needed.has('notch')) rusty += 15;
    if (needed.has('streams')) rusty += 120;

    const saved = Math.max(0, bloat - rusty);
    const pct = bloat > 0 ? Math.round((saved / bloat) * 100) : 0;

    // Smooth rolling counter for Saved RAM
    const from = prevSavedMb;
    prevSavedMb = saved;
    const start = performance.now();
    const step = (now) => {
      const p = reduced ? 1 : Math.min(1, (now - start) / 420);
      const cur = Math.round(from + (saved - from) * (1 - Math.pow(1 - p, 3)));
      if (calcSavedEl) calcSavedEl.textContent = cur >= 1000 ? `${(cur / 1024).toFixed(2)} GB` : `${cur} MB`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    if (calcPctEl) calcPctEl.textContent = `${pct}% LESS RAM`;
    if (calcBloatEl) calcBloatEl.textContent = `${bloat.toLocaleString()} MB`;
    if (calcRustyEl) calcRustyEl.textContent = `~${rusty} MB`;
    if (calcSvcsEl) calcSvcsEl.textContent = `${svcs} daemons`;
    if (gaugeArc) gaugeArc.style.strokeDashoffset = String(477.5 * (1 - pct / 100));

    if (clickEvent && saved >= 1800) {
      fireStarBurst(clickEvent.clientX, clickEvent.clientY);
    }
  };

  bloatBtns.forEach(b => b.addEventListener('click', (e) => {
    b.classList.toggle('selected');
    updateCalc(e);
  }));
  updateCalc();

  // Hitbox micro-demo
  const hbDemo = document.getElementById('hitbox-demo');
  const hbPill = document.getElementById('hitbox-pill');
  const hbOut = document.getElementById('hitbox-readout');
  hbDemo?.addEventListener('pointermove', (e) => {
    if (!hbOut) return;
    if (e.target === hbPill) { hbOut.textContent = '● PILL CAPTURES INPUT'; hbOut.style.color = '#fb923c'; }
    else { hbOut.textContent = '○ CLICK PASSES THROUGH'; hbOut.style.color = '#34d399'; }
  });
  hbDemo?.addEventListener('pointerleave', () => {
    if (!hbOut) return;
    hbOut.textContent = 'HOVER TO TEST';
    hbOut.style.color = '#34d399';
  });

  // Tabbed Install Terminal
  const termTabs = Array.from(document.querySelectorAll('[data-term]'));
  const termPanes = Array.from(document.querySelectorAll('[data-term-pane]'));
  termTabs.forEach(btn => btn.addEventListener('click', () => {
    const k = btn.dataset.term;
    termTabs.forEach(b => b.classList.toggle('active', b === btn));
    termPanes.forEach(p => p.classList.toggle('active', p.dataset.termPane === k));
  }));

  document.querySelectorAll('.copy-pill').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const txt = btn.getAttribute('data-copy') || '';
      navigator.clipboard?.writeText(txt).then(() => {
        const prev = btn.textContent;
        btn.textContent = 'Copied ✓';
        const r = btn.getBoundingClientRect();
        fireStarBurst(r.left + r.width / 2, r.top + r.height / 2);
        notchNotify('✓ Install command copied to clipboard', 'emerald', 2200);
        setTimeout(() => { btn.textContent = prev; }, 1600);
      }).catch(() => notchNotify('Copy command manually', 'amber', 1800));
    });
  });

  /* ------------------------------------------------------------------------
     9. LIVE GITHUB API HYDRATION (Zero backend, graceful fallback)
     ------------------------------------------------------------------------ */
  (async () => {
    const repos = ['rustynotch', 'lumenrgb', 'rustystreams'];
    let stars = 0, dls = 0;
    try {
      await Promise.all(repos.map(async (r) => {
        const [mRes, rRes] = await Promise.all([
          fetch(`https://api.github.com/repos/HANDOFLORDD/${r}`),
          fetch(`https://api.github.com/repos/HANDOFLORDD/${r}/releases?per_page=15`)
        ]);
        if (mRes.ok) { const m = await mRes.json(); stars += Number(m.stargazers_count || 0); }
        if (rRes.ok) {
          const rels = await rRes.json();
          if (Array.isArray(rels)) {
            for (const rel of rels) for (const a of (rel.assets || [])) dls += Number(a.download_count || 0);
          }
        }
      }));
      const navSt = document.getElementById('nav-stars-label');
      if (navSt && stars >= 5) navSt.textContent = `${stars.toLocaleString()} ★`;
      const heroDl = document.getElementById('hero-downloads');
      if (heroDl && dls > 0) heroDl.textContent = `${dls.toLocaleString()}+`;
    } catch (_) {}
  })();
})();
