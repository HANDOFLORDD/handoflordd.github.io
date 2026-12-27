/* ==========================================================================
   THE RUSTY SUITE — Cinema Choreography Engine (Lenis + GSAP ScrollTrigger)
   ========================================================================== */
(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST = typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  /* ------------------------------------------------------------------------
     1. FAST CINEMATIC OPENING SLATE + LENIS INERTIAL SMOOTH SCROLL
     ------------------------------------------------------------------------ */
  const curtain = document.getElementById('intro-curtain');
  const curtainPct = document.getElementById('curtain-pct');

  const runHeroEntrance = () => {
    if (hasGSAP && !reduced) {
      gsap.from('#hero-h1 .h1-mask > span', {
        yPercent: 112,
        duration: 1.05,
        stagger: 0.12,
        ease: 'power4.out',
        clearProps: 'transform'
      });
      gsap.from('.hero-side, .suite-index .idx-row', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        delay: 0.16,
        ease: 'power3.out',
        clearProps: 'all'
      });
    }
  };

  if (curtain && !reduced) {
    let val = 0;
    const t0 = performance.now();
    const dur = 520;
    const stepCurtain = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      val = Math.round(100 * (1 - Math.pow(1 - p, 3)));
      if (curtainPct) curtainPct.textContent = String(val).padStart(2, '0');
      if (p < 1) {
        requestAnimationFrame(stepCurtain);
      } else {
        curtain.classList.add('done');
        runHeroEntrance();
        setTimeout(() => { curtain.style.display = 'none'; }, 900);
      }
    };
    requestAnimationFrame(stepCurtain);
  } else if (curtain) {
    curtain.style.display = 'none';
  }

  let lenis = null;
  if (hasLenis && !reduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95
    });
    if (hasGSAP && hasST) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }

    // Intercept anchor clicks so Lenis glides smoothly to chapters
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -20, duration: 1.25 });
        }
      });
    });
  } else if (hasGSAP && hasST) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ------------------------------------------------------------------------
     2. ADAPTIVE HEADER THEME + LIVE SPLIT ISLAND TOAST + GLIDING PILL
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const navIsland = document.getElementById('nav-island');
  const navToastText = document.getElementById('nav-toast-text');
  const navToastDot = document.getElementById('nav-toast-dot');
  const navGlider = document.getElementById('nav-glider');
  const scrollHairline = document.getElementById('scroll-hairline');
  const navLinks = Array.from(document.querySelectorAll('#nav-links-wrap a[data-sec]'));
  const hdrClock = document.getElementById('hdr-clock');
  const simClock = document.getElementById('sim-clock');

  const tickClocks = () => {
    const d = new Date();
    const txt = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    if (hdrClock) hdrClock.textContent = txt;
    if (simClock) simClock.textContent = txt;
  };
  tickClocks();
  setInterval(tickClocks, 15000);

  let toastTimer = null;
  const tones = { rust: '#f06533', emerald: '#34d399', crimson: '#fb7185', amber: '#fbbf24', violet: '#c084fc' };
  function notchNotify(msg, tone = 'rust', ms = 2200) {
    if (!navIsland || !navToastText) return;
    navToastText.textContent = msg;
    if (navToastDot) navToastDot.style.background = tones[tone] || tones.rust;
    navIsland.classList.remove('tone-rust', 'tone-emerald', 'tone-crimson', 'tone-amber', 'tone-violet');
    navIsland.classList.add('notifying', `tone-${tone}`);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => navIsland.classList.remove('notifying'), ms);
  }

  const moveGlider = (el) => {
    if (!navGlider) return;
    if (!el) { navGlider.style.opacity = '0'; return; }
    navGlider.style.opacity = '1';
    navGlider.style.width = `${el.offsetWidth}px`;
    navGlider.style.transform = `translateX(${el.offsetLeft}px)`;
  };

  const themeBands = Array.from(document.querySelectorAll('[data-header-theme]'));
  const spySections = ['rustynotch', 'lumenrgb', 'rustystreams', 'calculator', 'install']
    .map(id => document.getElementById(id)).filter(Boolean);

  const syncScrollChrome = () => {
    const y = window.scrollY;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollHairline) scrollHairline.style.width = `${Math.min(100, (y / maxS) * 100)}%`;

    // Determine whether header sits over a light or dark band
    let dark = false;
    const probeY = y + 42;
    const apBand = document.getElementById('aperture-band');
    for (const band of themeBands) {
      const top = band.offsetTop;
      const bot = top + band.offsetHeight;
      if (probeY >= top && probeY < bot) {
        dark = band.dataset.headerTheme === 'dark';
        break;
      }
    }
    if (apBand && probeY >= apBand.offsetTop + apBand.offsetHeight * 0.54 && probeY < apBand.offsetTop + apBand.offsetHeight) {
      dark = true;
    }
    siteHeader?.classList.toggle('is-dark', dark);

    // Active nav glider
    let current = '';
    for (const sec of spySections) {
      if (y + 240 >= sec.offsetTop) current = sec.id;
    }
    let activeEl = null;
    navLinks.forEach(a => {
      const on = a.dataset.sec === current;
      a.classList.toggle('active', on);
      if (on) activeEl = a;
    });
    moveGlider(activeEl);
  };
  window.addEventListener('scroll', syncScrollChrome, { passive: true });
  window.addEventListener('resize', syncScrollChrome, { passive: true });
  syncScrollChrome();

  /* ------------------------------------------------------------------------
     3. GSAP SCROLLTRIGGER CINEMATIC CAMERA MOVES
     - Aperture zoom from 88% → 100% full-width as lights dim!
     - Section headings masked editorial reveal on scroll
     - Scroll-scrubbed RustyNotch 4-chapter choreography
     ------------------------------------------------------------------------ */
  if (hasGSAP && hasST && !reduced) {
    // 1. Aperture Camera Zoom-In
    gsap.fromTo('#aperture-frame',
      { scale: 0.90, y: 24 },
      {
        scale: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#aperture-band',
          start: 'top 92%',
          end: 'top 18%',
          scrub: 0.65
        }
      }
    );

    // 2. Editorial Section Headings & Grids crisp parallax rise
    gsap.utils.toArray('.chapter-title-row, .oled-showdown, .ram-swiss-grid, .term-wrap').forEach((el) => {
      gsap.from(el, {
        y: 38,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true
        }
      });
    });

    // 3. Staggered 12 LumenRGB theme cards filmstrip reveal + subtle parallax depth
    ScrollTrigger.create({
      trigger: '#theme-gallery',
      start: 'top 86%',
      once: true,
      onEnter: () => {
        gsap.from('#theme-gallery .theme-tile', {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      }
    });

    // 4. Filmic scrubbed parallax on the widescreen Lumen stage & OLED showdown numbers
    gsap.fromTo('.lumen-stage-wrap',
      { y: 28 },
      {
        y: -14,
        ease: 'none',
        scrollTrigger: { trigger: '#lumenrgb', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      }
    );
    gsap.fromTo('.oled-stat-block .big-fig',
      { y: 26, opacity: 0.45 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.oled-showdown', start: 'top 88%', end: 'top 38%', scrub: 0.6 }
      }
    );
  }

  // Subtle magnetic pull on hero & CTA buttons
  if (!reduced) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------------
     4. ACT I APERTURE REEL SWITCHER (Notch / LumenRGB / RustyStreams)
     ------------------------------------------------------------------------ */
  const apSpecs = {
    notch: 'DIRECT2D · 1.9 MB EXE · ~15 MB RAM · 60–360 HZ',
    lumen: '24 OKLAB THEMES · 708+ DEVICES · ~2–5 MB TRAY RAM',
    streams: 'SLINT SKIA GL · ~120 MB 1080P · 17 MS LIBMPV INIT'
  };
  const apTabs = Array.from(document.querySelectorAll('[data-ap]'));
  const apSlides = Array.from(document.querySelectorAll('[data-ap-slide]'));
  const apSpecEl = document.getElementById('ap-spec');
  const apKeys = ['notch', 'lumen', 'streams'];
  let apIdx = 0, apManual = false;

  const setAperture = (k) => {
    apIdx = apKeys.indexOf(k);
    apTabs.forEach(t => {
      const on = t.dataset.ap === k;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    apSlides.forEach(s => s.classList.toggle('active', s.dataset.apSlide === k));
    if (apSpecEl && apSpecs[k]) apSpecEl.textContent = apSpecs[k];
  };

  apTabs.forEach(t => t.addEventListener('click', () => { apManual = true; setAperture(t.dataset.ap); }));
  if (!reduced) {
    setInterval(() => {
      if (!apManual && !document.hidden) setAperture(apKeys[(apIdx + 1) % apKeys.length]);
    }, 5200);
  }

  /* ------------------------------------------------------------------------
     5. ACT II: RUSTYNOTCH CHAPTERS + SPLIT ISLAND + SCRUBBABLE WAVY AUDIO
     ------------------------------------------------------------------------ */
  const nSteps = Array.from(document.querySelectorAll('[data-nstep]'));
  const nImgs = Array.from(document.querySelectorAll('[data-nimg]'));

  const setNotchStep = (k) => {
    nSteps.forEach(b => b.classList.toggle('active', b.dataset.nstep === k));
    nImgs.forEach(img => img.classList.toggle('active', img.dataset.nimg === k));
  };
  nSteps.forEach(b => b.addEventListener('click', () => setNotchStep(b.dataset.nstep)));

  // Scroll-scrubbed auto-step as user scrolls through RustyNotch chapter beats on desktop!
  if (hasGSAP && hasST && !reduced) {
    nSteps.forEach((step) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 56%',
        end: 'bottom 44%',
        onEnter: () => setNotchStep(step.dataset.nstep),
        onEnterBack: () => setNotchStep(step.dataset.nstep)
      });
    });
  }

  // Playable Split Island Mic & Caffeine spring morph
  let micMuted = false, cafOn = false, simTimer = null;
  const simLeft = document.getElementById('sim-left');
  const simMsg = document.getElementById('sim-msg');
  const simMute = document.getElementById('sim-mute-btn');
  const simCaf = document.getElementById('sim-caf-btn');

  const triggerSplitMorph = (txt, tone) => {
    if (simLeft && simMsg) {
      simMsg.textContent = txt;
      simLeft.classList.remove('tone-crimson', 'tone-amber', 'tone-emerald');
      simLeft.classList.add('morphing', `tone-${tone}`);
      clearTimeout(simTimer);
      simTimer = setTimeout(() => simLeft.classList.remove('morphing'), 2300);
    }
    notchNotify(txt, tone, 2300);
  };

  simMute?.addEventListener('click', () => {
    micMuted = !micMuted;
    simMute.classList.toggle('active-mute', micMuted);
    triggerSplitMorph(micMuted ? 'All Microphones Muted' : 'Microphones Active', micMuted ? 'crimson' : 'emerald');
  });

  simCaf?.addEventListener('click', () => {
    cafOn = !cafOn;
    simCaf.classList.toggle('active-caffeine', cafOn);
    triggerSplitMorph(cafOn ? 'Caffeine Active · Display Awake' : 'Caffeine Disabled', cafOn ? 'amber' : 'rust');
  });

  // Scrubbable Live Wavy Audio Seekbar
  const wavySvg = document.getElementById('wavy-svg');
  const wavyPath = document.getElementById('wavy-path');
  const wavyKnob = document.getElementById('wavy-knob');
  const audioPlayBtn = document.getElementById('audio-play-btn');
  let playing = true, waveAmp = 5.4, playhead = 230;

  audioPlayBtn?.addEventListener('click', () => {
    playing = !playing;
    audioPlayBtn.textContent = playing ? '❚❚' : '▶';
    notchNotify(playing ? 'Now Playing · Midnight City' : 'Playback Paused', 'rust', 1500);
  });

  wavySvg?.addEventListener('click', (e) => {
    const r = wavySvg.getBoundingClientRect();
    playhead = Math.max(18, Math.min(348, ((e.clientX - r.left) / Math.max(1, r.width)) * 360));
  });

  if (wavyPath) {
    const tickWave = (now) => {
      waveAmp += ((playing ? 5.4 : 0.35) - waveAmp) * 0.12;
      const t = now * 0.0055;
      let d = 'M 0 13';
      const maxX = Math.round(playhead);
      for (let x = 0; x <= maxX; x += 4) {
        const edge = Math.min(1, x / 16, (maxX - x) / 16);
        const y = 13 + Math.sin(x * 0.18 - t) * waveAmp * edge;
        d += ` L ${x} ${y.toFixed(1)}`;
      }
      wavyPath.setAttribute('d', d);
      if (wavyKnob) wavyKnob.setAttribute('cx', String(maxX));
      if (!reduced) requestAnimationFrame(tickWave);
    };
    requestAnimationFrame(tickWave);
  }

  /* ------------------------------------------------------------------------
     6. ACT III: LUMENRGB WIDESCREEN PROJECTION + 12 LIVE OKLAB THEMES
     ------------------------------------------------------------------------ */
  const themes = [
    { id: 'jade', name: 'Jade Obsidian', desc: 'Deep obsidian shadows with luminous emerald & amethyst veins', accent: '#34d399', glow: 'rgba(16,185,129,0.26)', tone: 'emerald', dots: ['#065f46','#10b981','#34d399','#a855f7'], mode: 'ribbon', stops: [[5,18,22],[6,95,70],[52,211,153],[168,85,247],[6,78,59]] },
    { id: 'nebula', name: 'Neon Nebula', desc: 'Domain-warped cosmic clouds with electric cyan & magenta', accent: '#e879f9', glow: 'rgba(217,70,239,0.28)', tone: 'violet', dots: ['#38bdf8','#6366f1','#ec4899','#e879f9'], mode: 'plasma', stops: [[18,12,48],[56,189,248],[129,140,248],[236,72,153],[168,85,247]] },
    { id: 'galaxy', name: 'Galaxy Ripples', desc: 'Concentric deep-space interference rings in cobalt & violet', accent: '#818cf8', glow: 'rgba(99,102,241,0.26)', tone: 'violet', dots: ['#1e1b4b','#4f46e5','#a855f7','#e879f9'], mode: 'rings', stops: [[6,8,24],[49,46,129],[124,58,237],[217,70,239],[12,14,34]] },
    { id: 'darkmagic', name: 'Dark Magic', desc: 'Arcane ultraviolet currents pierced by crimson energy', accent: '#f43f5e', glow: 'rgba(244,63,94,0.24)', tone: 'crimson', dots: ['#3b0764','#9333ea','#e11d48','#fb7185'], mode: 'plasma', stops: [[14,5,18],[88,28,135],[225,29,72],[251,113,133],[22,8,20]] },
    { id: 'ember', name: 'Obsidian Ember', desc: 'Glowing furnace coal embers rising through smoldering slate', accent: '#f06533', glow: 'rgba(217,78,31,0.28)', tone: 'rust', dots: ['#431407','#c2410c','#f97316','#fbbf24'], mode: 'ember', stops: [[14,6,5],[124,45,18],[249,115,22],[251,191,36],[46,16,8]] },
    { id: 'boreal', name: 'Boreal Curtain', desc: 'Northern lights rippling through cold teal and violet skies', accent: '#2dd4bf', glow: 'rgba(45,212,191,0.25)', tone: 'emerald', dots: ['#042f2e','#0d9488','#2dd4bf','#818cf8'], mode: 'curtain', stops: [[4,12,22],[13,148,136],[45,212,191],[129,140,248],[4,16,28]] },
    { id: 'storm', name: 'Neon Storm', desc: 'Electric storm cells crackling with cyan lightning arcs', accent: '#22d3ee', glow: 'rgba(34,211,238,0.25)', tone: 'emerald', dots: ['#082f49','#0284c7','#22d3ee','#cffafe'], mode: 'storm', stops: [[4,12,20],[8,65,92],[34,211,238],[186,230,253],[6,22,36]] },
    { id: 'sunset', name: 'Sunset Drive', desc: 'Synthwave horizon melting through magenta into molten gold', accent: '#f472b6', glow: 'rgba(244,114,182,0.25)', tone: 'rust', dots: ['#4c1d95','#db2777','#f97316','#fde047'], mode: 'horizon', stops: [[34,12,56],[190,24,93],[249,115,22],[253,224,71],[24,10,42]] },
    { id: 'tokyo', name: 'Tokyo Rain', desc: 'Neon rain streaks sliding across a midnight cyberpunk skyline', accent: '#fb7185', glow: 'rgba(251,113,133,0.24)', tone: 'crimson', dots: ['#0f172a','#06b6d4','#f43f5e','#fbcfe8'], mode: 'rain', stops: [[6,9,18],[6,182,212],[244,63,94],[251,207,232]] },
    { id: 'bio', name: 'Bioluminescence', desc: 'Abyssal ocean waves glowing with pulsing turquoise light', accent: '#38bdf8', glow: 'rgba(56,189,248,0.25)', tone: 'emerald', dots: ['#042f2e','#0891b2','#38bdf8','#a7f3d0'], mode: 'rings', stops: [[3,14,24],[8,145,178],[56,189,248],[167,243,208],[4,24,36]] },
    { id: 'visor', name: 'Visor Stealth', desc: 'Precision crimson scanner sweep across pure obsidian glass', accent: '#f43f5e', glow: 'rgba(244,63,94,0.27)', tone: 'crimson', dots: ['#09090b','#9f1239','#f43f5e','#fff1f2'], mode: 'visor', stops: [[6,6,10],[190,18,60],[255,241,242]] },
    { id: 'multizone', name: 'Multizone Studio', desc: 'Architectural full-spectrum color sweep calibrated in Oklab', accent: '#a78bfa', glow: 'rgba(167,139,250,0.25)', tone: 'violet', dots: ['#f97316','#ec4899','#8b5cf6','#06b6d4'], mode: 'prism', stops: [[249,115,22],[236,72,153],[139,92,246],[6,182,212],[16,185,129],[249,115,22]] }
  ];

  const mixRGB = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const sampleStops = (stops, v) => {
    const c = Math.max(0, Math.min(0.999, v));
    const sc = c * (stops.length - 1);
    const i = Math.floor(sc);
    return mixRGB(stops[i], stops[i + 1], sc - i);
  };

  const evalThemePx = (th, nx, ny, t) => {
    if (th.mode === 'visor') {
      const sw = 0.5 + 0.44 * Math.sin(t * 2.0);
      const d = Math.abs(nx - sw);
      const core = Math.exp(-d * d * 72);
      const glow = Math.exp(-d * d * 12) * 0.52;
      return [255 * Math.min(1, core + glow), 24 * glow + 215 * core * 0.85, 72 * glow + 228 * core * 0.85];
    }
    if (th.mode === 'rain') {
      const col = Math.floor(nx * 18);
      const drop = (ny - t * (0.45 + (col % 3) * 0.2) + col * 0.37) % 1;
      const dd = drop < 0 ? drop + 1 : drop;
      const s = dd < 0.16 ? (1 - dd / 0.16) : 0;
      return s > 0.05 ? (col % 2 === 0 ? [34 * s, 211 * s, 238 * s] : [244 * s, 63 * s, 110 * s]) : [6, 9, 18];
    }
    if (th.mode === 'rings') {
      const dx = nx - 0.5, dy = (ny - 0.5) * 0.8;
      return sampleStops(th.stops, 0.5 + 0.5 * Math.sin(Math.hypot(dx, dy) * 16 - t * 2.4));
    }
    if (th.mode === 'curtain') {
      const band = Math.exp(-Math.pow((ny - 0.5 - Math.sin(nx * 5.0 + t * 1.4) * 0.22), 2) * 24);
      const c = sampleStops(th.stops, 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(nx * 3.6 - t)));
      return [c[0] * (0.14 + band * 0.95), c[1] * (0.14 + band * 0.95), c[2] * (0.18 + band * 0.95)];
    }
    if (th.mode === 'ember') {
      const v = (1 - ny) * 0.85 + Math.sin(nx * 8 + t * 1.7) * 0.14 + Math.cos(ny * 7 + t * 2.4) * 0.12;
      return sampleStops(th.stops, Math.max(0, Math.min(1, v)));
    }
    if (th.mode === 'horizon') {
      const v = ny * 0.86 + Math.sin(nx * 4.5 + t * 1.3) * 0.12;
      return sampleStops(th.stops, Math.max(0, Math.min(1, v)));
    }
    if (th.mode === 'prism') {
      return sampleStops(th.stops, (nx * 0.82 + ny * 0.25 - t * 0.2 + 10) % 1);
    }
    if (th.mode === 'storm') {
      const v = 0.5 + 0.5 * Math.sin(nx * 7 + Math.cos(ny * 6 + t * 2.1) * 1.8) * Math.cos(ny * 5 - t * 1.4);
      return sampleStops(th.stops, v);
    }
    if (th.mode === 'ribbon') {
      const v = 0.5 + 0.5 * Math.sin(ny * 7.2 + Math.sin(nx * 4.2 + t * 1.35) * 1.6 - t);
      return sampleStops(th.stops, v);
    }
    // Domain-warped 2-octave organic silk plasma
    const wx = nx + 0.16 * Math.sin(ny * 4.8 + t * 1.1) + 0.08 * Math.cos(nx * 6.2 - t * 0.9);
    const wy = ny + 0.16 * Math.cos(nx * 4.2 - t * 1.2) + 0.08 * Math.sin(ny * 5.8 + t * 0.8);
    const v = 0.5 + 0.5 * Math.sin(wx * 5.4 + wy * 3.6 + t * 1.3);
    return sampleStops(th.stops, v);
  };

  let activeTheme = themes[0];
  let lIntensity = 0.92, lTempo = 0.52, lThemesVisible = true, lumenInView = true;

  const projTitle = document.getElementById('proj-title');
  const projDesc = document.getElementById('proj-desc');
  const galleryEl = document.getElementById('theme-gallery');
  const heroCanvas = document.getElementById('lumen-hero-canvas');
  const heroCtx = heroCanvas?.getContext('2d');
  const heroImg = heroCtx ? heroCtx.createImageData(heroCanvas.width, heroCanvas.height) : null;

  const selectTheme = (th, announce = true) => {
    activeTheme = th;
    document.documentElement.style.setProperty('--lumen-accent', th.accent);
    document.documentElement.style.setProperty('--lumen-glow', th.glow);
    if (projTitle) projTitle.textContent = th.name;
    if (projDesc) projDesc.textContent = th.desc;
    document.querySelectorAll('.theme-tile').forEach(c => c.classList.toggle('active', c.dataset.tid === th.id));
    if (heroCtx && heroImg) {
      paintCanvas(activeTheme, heroCtx, heroCanvas.width, heroCanvas.height, heroImg, performance.now() * 0.001 * (0.35 + lTempo * 1.65));
    }
    if (announce) notchNotify(`LumenRGB → ${th.name}`, th.tone, 1800);
  };

  const paintCanvas = (th, ctx, w, h, img, t) => {
    const data = img.data;
    let p = 0;
    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const rgb = evalThemePx(th, x / w, ny, t);
        data[p++] = Math.min(255, rgb[0] * lIntensity);
        data[p++] = Math.min(255, rgb[1] * lIntensity);
        data[p++] = Math.min(255, rgb[2] * lIntensity);
        data[p++] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  const tileCanvases = [];
  if (galleryEl) {
    themes.forEach((th, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theme-tile${idx === 0 ? ' active' : ''}`;
      btn.dataset.tid = th.id;
      btn.style.setProperty('--tile-accent', th.accent);
      btn.innerHTML = `
        <div class="tile-cv-box"><canvas width="88" height="46"></canvas></div>
        <div class="tile-meta">
          <span class="tile-name">${th.name}</span>
          <span class="tile-swatches">${th.dots.map(c => `<i style="background:${c}"></i>`).join('')}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        setLumenView('themes');
        selectTheme(th, true);
      });
      galleryEl.appendChild(btn);
      const cv = btn.querySelector('canvas');
      const cx = cv.getContext('2d');
      const img = cx.createImageData(cv.width, cv.height);
      paintCanvas(th, cx, cv.width, cv.height, img, 1.2 + idx * 0.35);
      tileCanvases.push({ th, ctx: cx, w: cv.width, h: cv.height, img });
    });
    selectTheme(themes[0], false);
  }

  const lumenPanes = Array.from(document.querySelectorAll('[data-lpane]'));
  const setLumenView = (k) => {
    lThemesVisible = (k === 'themes');
    lumenPanes.forEach(p => p.classList.toggle('active', p.dataset.lpane === k));
    if (lThemesVisible && heroCtx && heroImg) {
      paintCanvas(activeTheme, heroCtx, heroCanvas.width, heroCanvas.height, heroImg, performance.now() * 0.001 * (0.35 + lTempo * 1.65));
    }
  };
  document.querySelectorAll('[data-lview]').forEach(b => b.addEventListener('click', () => setLumenView(b.dataset.lview)));

  document.getElementById('lumen-int')?.addEventListener('input', (e) => {
    lIntensity = Number(e.target.value) / 100;
    const lbl = document.getElementById('lbl-int');
    if (lbl) lbl.textContent = `${e.target.value}%`;
  });
  document.getElementById('lumen-tmp')?.addEventListener('input', (e) => {
    lTempo = Number(e.target.value) / 100;
    const lbl = document.getElementById('lbl-tmp');
    if (lbl) lbl.textContent = `${e.target.value}%`;
  });

  const lumenSec = document.getElementById('lumenrgb');
  let frameCount = 0;
  const tickLumen = (now) => {
    let visible = true;
    if (lumenSec) {
      const r = lumenSec.getBoundingClientRect();
      visible = r.bottom > -120 && r.top < window.innerHeight + 120;
    }
    if (visible && !document.hidden) {
      const t = now * 0.001 * (0.35 + lTempo * 1.65);
      if (lThemesVisible && heroCtx && heroImg) {
        paintCanvas(activeTheme, heroCtx, heroCanvas.width, heroCanvas.height, heroImg, t);
      }
      const half = frameCount % 2;
      for (let i = half; i < tileCanvases.length; i += 2) {
        const item = tileCanvases[i];
        paintCanvas(item.th, item.ctx, item.w, item.h, item.img, t);
      }
      frameCount++;
    }
    if (!reduced) requestAnimationFrame(tickLumen);
  };
  requestAnimationFrame(tickLumen);

  /* ------------------------------------------------------------------------
     7. ACT IV: RUSTYSTREAMS SHOWDOWN + SPOILER PEEK + UPDATER + STAR BURST
     ------------------------------------------------------------------------ */
  const benchMap = {
    playback: { rVal: '~120 MB', rPct: 20, oVal: '~639 MB', oPct: 100, msg: 'Measured live in Windows 11 Task Manager (~100–155 MB during active 1080p fullscreen playback). Embedded torrent engine stays completely off for Debrid/HTTP streams and exits cleanly in ~20 ms.' },
    idle: { rVal: '~8 MB', rPct: 3, oVal: '~710 MB', oPct: 100, msg: 'Settled idle browsing (~3–15 MB vs ~600–814 MB in official Stremio). Slint keeps libmpv, OpenGL video textures, and thumbnail decoders completely unloaded until you press Play.' },
    init: { rVal: '17 ms', rPct: 4, oVal: '~7.4 s', oPct: 100, msg: 'Lazy libmpv engine initializes in 17 milliseconds with automatic hardware decode fallback, Anime4K + AMD FSR upscaling, HDR gamut mapping, and Smart Skip.' }
  };

  let curBench = 'playback';
  const sdRVal = document.getElementById('sd-rusty-val');
  const sdRBar = document.getElementById('sd-rusty-bar');
  const sdOVal = document.getElementById('sd-other-val');
  const sdOBar = document.getElementById('sd-other-bar');
  const sdSum = document.getElementById('sd-summary');

  const setBench = (k) => {
    curBench = k;
    const d = benchMap[k];
    if (!d) return;
    document.querySelectorAll('[data-bench]').forEach(b => b.classList.toggle('active', b.dataset.bench === k));
    if (sdRVal) sdRVal.textContent = d.rVal;
    if (sdRBar) sdRBar.style.width = `${d.rPct}%`;
    if (sdOVal) sdOVal.textContent = d.oVal;
    if (sdOBar) sdOBar.style.width = `${d.oPct}%`;
    if (sdSum) sdSum.textContent = d.msg;
  };
  document.querySelectorAll('[data-bench]').forEach(b => b.addEventListener('click', () => setBench(b.dataset.bench)));

  document.getElementById('race-btn')?.addEventListener('click', () => {
    const d = benchMap[curBench];
    if (!d || !sdRBar || !sdOBar) return;
    sdRBar.style.transition = 'none';
    sdOBar.style.transition = 'none';
    sdRBar.style.width = '2%';
    sdOBar.style.width = '2%';
    void sdRBar.offsetWidth;
    sdRBar.style.transition = 'width 0.35s cubic-bezier(0.16,1,0.3,1)';
    sdOBar.style.transition = 'width 1.4s cubic-bezier(0.25,0.46,0.45,0.94)';
    sdRBar.style.width = `${d.rPct}%`;
    sdOBar.style.width = `${d.oPct}%`;
    notchNotify('RustyStreams · 4× to 6× lower memory', 'rust', 2000);
  });

  // Spoiler Peek
  const spEye = document.getElementById('spoiler-eye-btn');
  const spLayer = document.getElementById('spoiler-layer');
  const spNotice = document.getElementById('spoiler-notice');
  let spBlur = true, spT = null;
  spEye?.addEventListener('click', () => {
    spBlur = !spBlur;
    spLayer?.classList.toggle('is-blurred', spBlur);
    spEye.textContent = spBlur ? '◉ Peek' : '✕ Hide';
    if (!spBlur && spNotice) {
      spNotice.classList.add('show');
      clearTimeout(spT);
      spT = setTimeout(() => spNotice.classList.remove('show'), 2500);
    } else spNotice?.classList.remove('show');
  });

  // Updater check
  const updBtn = document.getElementById('updater-btn');
  const updTxt = document.getElementById('updater-txt');
  updBtn?.addEventListener('click', () => {
    if (updBtn.disabled) return;
    updBtn.disabled = true;
    updBtn.textContent = 'Checking…';
    if (updTxt) updTxt.textContent = 'Querying GitHub Releases…';
    setTimeout(() => {
      const d = new Date();
      const ts = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
      if (updTxt) updTxt.textContent = `Up to date (v1.0.11) · Checked at ${ts}`;
      updBtn.textContent = '✓ Up to date';
      updBtn.disabled = false;
      notchNotify('RustyStreams v1.0.11 is up to date', 'emerald', 2000);
    }, 620);
  });

  // Subtle star burst helper
  function fireBurst(x, y) {
    if (reduced) return;
    const cols = ['#f06533', '#fbbf24', '#34d399', '#f5f4f0'];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('span');
      s.className = 'burst-particle';
      s.textContent = i % 2 === 0 ? '★' : '✦';
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.style.color = cols[i % cols.length];
      document.body.appendChild(s);
      const a = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const dist = 36 + Math.random() * 52;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(0.4)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a)*dist}px), calc(-50% + ${Math.sin(a)*dist - 14}px)) scale(1.1)`, opacity: 0 }
      ], { duration: 680 + Math.random() * 220, easing: 'cubic-bezier(0.16,1,0.3,1)' }).onfinish = () => s.remove();
    }
  }

  const starCap = document.getElementById('star-capsule');
  const starBtn = document.getElementById('star-btn');
  const starTitle = document.getElementById('star-title');
  const starSub = document.getElementById('star-sub');
  let starReset = null;
  starBtn?.addEventListener('click', () => {
    const r = starBtn.getBoundingClientRect();
    fireBurst(r.left + r.width / 2, r.top + r.height / 2);
    starCap?.classList.add('celebrated');
    if (starTitle) starTitle.textContent = 'Thank you for the support! ★';
    if (starSub) starSub.textContent = 'Never prompts again once starred';
    starBtn.textContent = '✓ Starred';
    notchNotify('★ Starred on GitHub — Thank you!', 'emerald', 2200);
    clearTimeout(starReset);
    starReset = setTimeout(() => {
      starCap?.classList.remove('celebrated');
      if (starTitle) starTitle.textContent = 'Enjoying RustyStreams?';
      if (starSub) starSub.textContent = 'Zero telemetry · GPL-3.0';
      starBtn.textContent = '★ Test';
    }, 2600);
  });

  /* ------------------------------------------------------------------------
     8. ACT V & VI: SWISS RAM CALCULATOR, HITBOX DEMO & INSTALL TERMINAL
     ------------------------------------------------------------------------ */
  const bloatRows = Array.from(document.querySelectorAll('#bloat-list .bloat-row'));
  const calcSaved = document.getElementById('calc-saved');
  const calcPct = document.getElementById('calc-pct');
  const calcBar = document.getElementById('calc-bar');
  const calcBloat = document.getElementById('calc-bloat');
  const calcRusty = document.getElementById('calc-rusty');
  const calcSvcs = document.getElementById('calc-svcs');
  let prevSaved = 0;

  const recalcRam = () => {
    let bloat = 0, svcs = 0;
    const apps = new Set();
    bloatRows.forEach(r => {
      if (r.classList.contains('selected')) {
        bloat += Number(r.dataset.mb || 0);
        svcs += Number(r.dataset.svcs || 0);
        apps.add(r.dataset.app);
      }
    });
    let rusty = 0;
    if (apps.has('lumen')) rusty += 3;
    if (apps.has('notch')) rusty += 15;
    if (apps.has('streams')) rusty += 120;

    const saved = Math.max(0, bloat - rusty);
    const pct = bloat > 0 ? Math.round((saved / bloat) * 100) : 0;

    const from = prevSaved;
    prevSaved = saved;
    const t0 = performance.now();
    const roll = (now) => {
      const p = reduced ? 1 : Math.min(1, (now - t0) / 380);
      const cur = Math.round(from + (saved - from) * (1 - Math.pow(1 - p, 3)));
      if (calcSaved) calcSaved.textContent = cur >= 1000 ? `${(cur / 1024).toFixed(2)} GB` : `${cur} MB`;
      if (p < 1) requestAnimationFrame(roll);
    };
    requestAnimationFrame(roll);

    if (calcPct) calcPct.textContent = `${pct}% REDUCTION`;
    if (calcBar) calcBar.style.width = `${pct}%`;
    if (calcBloat) calcBloat.textContent = `${bloat.toLocaleString()} MB`;
    if (calcRusty) calcRusty.textContent = `~${rusty} MB`;
    if (calcSvcs) calcSvcs.textContent = `${svcs} services`;
  };
  bloatRows.forEach(r => r.addEventListener('click', () => { r.classList.toggle('selected'); recalcRam(); }));
  recalcRam();

  // Hitbox proof
  const hbDemo = document.getElementById('hitbox-demo');
  const hbPill = document.getElementById('hitbox-pill');
  const hbOut = document.getElementById('hitbox-out');
  hbDemo?.addEventListener('pointermove', (e) => {
    if (!hbOut) return;
    if (e.target === hbPill) { hbOut.textContent = '● PILL CAPTURES INPUT'; hbOut.style.color = '#d94e1f'; }
    else { hbOut.textContent = '○ CLICK PASSES THROUGH'; hbOut.style.color = '#10b981'; }
  });
  hbDemo?.addEventListener('pointerleave', () => {
    if (!hbOut) return;
    hbOut.textContent = 'HOVER AREA TO TEST';
    hbOut.style.color = '';
  });

  // Install Terminal Tabs + Copy
  const termTabs = Array.from(document.querySelectorAll('[data-term]'));
  const termPanes = Array.from(document.querySelectorAll('[data-tpane]'));
  termTabs.forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.term;
    termTabs.forEach(t => t.classList.toggle('active', t === b));
    termPanes.forEach(p => p.classList.toggle('active', p.dataset.tpane === k));
  }));

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const txt = btn.getAttribute('data-copy') || '';
      navigator.clipboard?.writeText(txt).then(() => {
        const prev = btn.textContent;
        btn.textContent = 'Copied ✓';
        const r = btn.getBoundingClientRect();
        fireBurst(r.left + r.width / 2, r.top + r.height / 2);
        notchNotify('Install command copied', 'emerald', 2100);
        setTimeout(() => { btn.textContent = prev; }, 1600);
      }).catch(() => notchNotify('Copy manually', 'amber', 1800));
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
      const hSt = document.getElementById('hdr-stars');
      if (hSt && stars >= 5) hSt.textContent = `${stars.toLocaleString()} ★`;
      const slDl = document.getElementById('slate-downloads');
      if (slDl && dls > 0) slDl.textContent = `${dls.toLocaleString()}+ VERIFIED DOWNLOADS`;
    } catch (_) {}
  })();
})();
