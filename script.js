/* ============================================================
   PRIYAS SARKAR — INTERACTIVITY & BLUEPRINT INTRO ENGINE
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     SUPABASE CONFIG (PUBLIC PUBLISHABLE KEY ONLY — NEVER secret/service_role!)
     ---------------------------------------------------------- */
  const YOUR_SUPABASE_URL = 'https://gmewdwmejwenppweiyar.supabase.co';
  const YOUR_SUPABASE_ANON_KEY = 'sb_publishable_IQfcY20sQ_MchnVQmVS8LA_hWtzcvTw';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     1. LIVE CLOCK (NAVBAR & TERMINAL)
     ---------------------------------------------------------- */
  const navClock = document.getElementById('nav-clock');
  const termClock = document.getElementById('term-clock');

  function updateClocks() {
    const now = new Date();
    const t = now.toLocaleTimeString('en-IN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    if (navClock) navClock.textContent = t;
    if (termClock) termClock.textContent = t;
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  /* ----------------------------------------------------------
     2. HEADER SCROLL STATE & MOBILE MENU
     ---------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');

  function onScrollHeader() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      mobileBtn.classList.toggle('is-open', open);
      mobileBtn.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        mobileBtn.classList.remove('is-open');
        mobileBtn.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* ----------------------------------------------------------
     3. FIGMA / BLUEPRINT CONSTRUCTION INTRO (~9.3s, LIVE TYPING)
     ---------------------------------------------------------- */
  const stage = document.getElementById('blueprint-stage');
  const emblem = document.getElementById('bp-emblem');
  const guidesLayer = document.getElementById('bp-guides-layer');
  const boxesLayer = document.getElementById('bp-boxes-layer');
  const cursorsLayer = document.getElementById('bp-cursors-layer');
  const skipBtn = document.getElementById('skip-intro');
  const replayBtns = [document.getElementById('replay-intro'), document.getElementById('footer-replay')].filter(Boolean);

  let introTimers = [];
  let typingIntervals = [];
  let cursorRAF = null;
  let introRunning = false;

  // Snapshot original HTML for typed nodes so Skip/Finish/Replay always restore verbatim
  const typedSelectors = [
    '.eyebrow-accent',
    '.eyebrow-sub',
    '.hero-greeting',
    '.hero-name',
    '.hero-role',
    '.hero-desc',
    '.signal-caption'
  ];
  const originalContent = new Map();
  typedSelectors.forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) originalContent.set(el, el.innerHTML);
  });

  const CURSOR_SVG = `<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.2 1.8L13.5 7.4L8.2 9.1L6.5 14.2L2.2 1.8Z" fill="#ffffff" stroke="#0b0b0e" stroke-width="0.9" stroke-linejoin="round"/>
  </svg>`;

  function clearIntroTimers() {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
    typingIntervals.forEach((id) => clearInterval(id));
    typingIntervals = [];
    if (cursorRAF) {
      cancelAnimationFrame(cursorRAF);
      cursorRAF = null;
    }
  }

  function schedule(fn, delay) {
    const id = setTimeout(fn, delay);
    introTimers.push(id);
    return id;
  }

  function restoreTypedContent() {
    originalContent.forEach((html, el) => {
      el.innerHTML = html;
    });
    document.querySelectorAll('.hero-wordmark .wm-letter').forEach((l) => l.classList.remove('wm-hidden'));
    document.querySelectorAll('.nav-links a').forEach((a) => a.classList.remove('nav-hidden'));
    document.querySelectorAll('.hero-stats .stat-row').forEach((r) => r.classList.remove('stat-hidden'));
  }

  function typeText(el, speedMs = 26, keepSuffixHtml = '', useBreaks = false) {
    if (!el || !originalContent.has(el)) return;
    const rawHtml = originalContent.get(el);
    // Extract plain text preserving <br> as newline tokens
    const tmp = document.createElement('div');
    tmp.innerHTML = rawHtml.replace(/<br\s*\/?>/gi, '\n');
    const text = (tmp.textContent || '').replace(/\s+\n/g, '\n').replace(/\n\s+/g, '\n').trim();
    if (!text) return;

    const caret = '<span class="bp-typing-caret" aria-hidden="true"></span>';
    let idx = 0;
    el.innerHTML = caret;

    const iv = setInterval(() => {
      idx++;
      const slice = text.slice(0, idx);
      const rendered = escapeHtml(slice).replace(/\n/g, useBreaks ? '<br />' : ' ');
      if (idx >= text.length) {
        clearInterval(iv);
        el.innerHTML = rendered + keepSuffixHtml;
      } else {
        el.innerHTML = rendered + caret;
      }
    }, speedMs);
    typingIntervals.push(iv);
  }

  function finishIntroImmediately() {
    clearIntroTimers();
    introRunning = false;
    restoreTypedContent();
    document.body.classList.remove('is-intro');
    document.querySelectorAll('[data-bp]').forEach((el) => el.classList.add('bp-revealed'));
    if (stage) {
      stage.classList.add('is-done');
      stage.classList.remove('phase-grid', 'phase-reveal', 'phase-fade');
    }
    if (emblem) emblem.classList.remove('is-visible', 'is-hidden');
    if (guidesLayer) guidesLayer.innerHTML = '';
    if (boxesLayer) boxesLayer.innerHTML = '';
    if (cursorsLayer) cursorsLayer.innerHTML = '';
  }

  function createSelectionBox(el, label, cachedRect = null) {
    const rect = cachedRect || el.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return null;

    const pad = label === 'PORTFOLIO_TITLE' ? 4 : 6;
    const x = Math.max(2, rect.left - pad);
    const y = Math.max(2, rect.top - pad);
    const w = Math.min(window.innerWidth - x - 2, rect.width + pad * 2);
    const h = Math.min(window.innerHeight - y - 2, rect.height + pad * 2);

    const box = document.createElement('div');
    box.className = 'bp-box';
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
    box.style.width = `${w}px`;
    box.style.height = `${h}px`;

    box.innerHTML = `
      <span class="bp-tag">${label}</span>
      <span class="bp-dim">${Math.round(rect.width)} × ${Math.round(rect.height)}</span>
      <span class="handle tl"></span>
      <span class="handle tr"></span>
      <span class="handle bl"></span>
      <span class="handle br"></span>
    `;
    boxesLayer.appendChild(box);
    requestAnimationFrame(() => box.classList.add('is-in'));
    return { box, x, y, w, h };
  }

  function spawnGuide(type, pos) {
    const g = document.createElement('div');
    g.className = `bp-guide ${type}`;
    if (type === 'h') g.style.top = `${pos}px`;
    else g.style.left = `${pos}px`;
    guidesLayer.appendChild(g);
    requestAnimationFrame(() => g.classList.add('show'));
  }

  function runIntro() {
    if (prefersReducedMotion || !stage) {
      finishIntroImmediately();
      return;
    }

    clearIntroTimers();
    restoreTypedContent();
    introRunning = true;

    // Reset layers & prepare hidden states before measuring bounding boxes
    guidesLayer.innerHTML = '';
    boxesLayer.innerHTML = '';
    cursorsLayer.innerHTML = '';
    stage.classList.remove('is-done', 'phase-grid', 'phase-reveal', 'phase-fade');
    emblem.classList.remove('is-visible', 'is-hidden');
    document.body.classList.add('is-intro');
    document.querySelectorAll('[data-bp]').forEach((el) => el.classList.remove('bp-revealed'));

    // Snapshot TRUE full bounding rects FIRST (before clearing text for typewriter!)
    const rectCache = new Map();
    document.querySelectorAll('[data-bp]').forEach((el) => {
      const r = el.getBoundingClientRect();
      rectCache.set(el, { left: r.left, top: r.top, width: r.width, height: r.height });
    });

    // Hide individual letters/items so they write in smoothly
    const wmLetters = Array.from(document.querySelectorAll('.hero-wordmark .wm-letter'));
    wmLetters.forEach((l) => l.classList.add('wm-hidden'));
    const navItems = Array.from(document.querySelectorAll('.nav-links a'));
    navItems.forEach((a) => a.classList.add('nav-hidden'));
    const statRows = Array.from(document.querySelectorAll('.hero-stats .stat-row'));
    statRows.forEach((r) => r.classList.add('stat-hidden'));

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    // Build swarm of multiplayer cursor arrows
    const cursorCount = window.innerWidth < 768 ? 7 : 12;
    const cursors = [];
    for (let i = 0; i < cursorCount; i++) {
      const el = document.createElement('div');
      el.className = 'bp-cursor';
      el.innerHTML = CURSOR_SVG;
      cursorsLayer.appendChild(el);
      const angle = (i / cursorCount) * Math.PI * 2;
      const radius = 64 + (i % 3) * 30;
      cursors.push({
        el,
        x: cx + Math.cos(angle) * radius * 2.1,
        y: cy + Math.sin(angle) * radius * 2.1,
        tx: cx + Math.cos(angle) * radius,
        ty: cy + Math.sin(angle) * radius,
        angle,
        orbitRadius: radius,
        speed: 0.014 + (i % 4) * 0.003,
        mode: 'orbit'
      });
    }

    let frame = 0;
    function tickCursors() {
      frame++;
      cursors.forEach((c) => {
        if (c.mode === 'orbit') {
          c.angle += c.speed;
          const wobble = Math.sin(frame * 0.045 + c.orbitRadius) * 12;
          c.tx = cx + Math.cos(c.angle) * (c.orbitRadius + wobble);
          c.ty = cy + Math.sin(c.angle) * (c.orbitRadius * 0.78 + wobble);
        }
        // Silky, deliberate pointer glide speed
        c.x += (c.tx - c.x) * 0.068;
        c.y += (c.ty - c.y) * 0.068;
        c.el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
      });
      if (introRunning) cursorRAF = requestAnimationFrame(tickCursors);
    }
    tickCursors();

    // Helper to send a group of cursors to trace corners of a selection box
    function sendCursorsTo(boxInfo, offsetIdx = 0) {
      if (!boxInfo) return;
      const pts = [
        [boxInfo.x, boxInfo.y],
        [boxInfo.x + boxInfo.w, boxInfo.y],
        [boxInfo.x + boxInfo.w, boxInfo.y + boxInfo.h],
        [boxInfo.x, boxInfo.y + boxInfo.h]
      ];
      pts.forEach((pt, idx) => {
        const c = cursors[(offsetIdx + idx) % cursors.length];
        c.mode = 'target';
        c.tx = pt[0];
        c.ty = pt[1];
      });
    }

    function sendCursorSweep(boxInfo, cursorIdx, progress) {
      if (!boxInfo) return;
      const c = cursors[cursorIdx % cursors.length];
      c.mode = 'target';
      c.tx = boxInfo.x + boxInfo.w * progress;
      c.ty = boxInfo.y + boxInfo.h * 0.55;
    }

    // Grab element references for live typing
    const eyebrowAccent = document.querySelector('.eyebrow-accent');
    const eyebrowSub = document.querySelector('.eyebrow-sub');
    const greetingEl = document.querySelector('.hero-greeting');
    const nameEl = document.querySelector('.hero-name');
    const roleEl = document.querySelector('.hero-role');
    const descEl = document.querySelector('.hero-desc');
    const signalEl = document.querySelector('.signal-caption');

    // Clear text nodes right before reveal so typewriter draws them from empty
    [eyebrowAccent, eyebrowSub, greetingEl, nameEl, roleEl, descEl, signalEl].forEach((el) => {
      if (el) el.innerHTML = '';
    });

    const createdBoxes = [];

    // -------- PHASE 1 (0.0s - 1.3s): Emblem + orbiting cursor swarm --------
    schedule(() => {
      emblem.classList.add('is-visible');
      cursors.forEach((c) => c.el.classList.add('is-visible'));
    }, 80);

    // -------- PHASE 2 (1.3s - 2.0s): Blueprint grid & alignment guides --------
    schedule(() => {
      stage.classList.add('phase-grid');
      emblem.classList.add('is-hidden');
      spawnGuide('v', Math.round(window.innerWidth * 0.5));
      spawnGuide('h', 64);
      spawnGuide('h', Math.round(window.innerHeight * 0.38));
    }, 1250);

    schedule(() => {
      stage.classList.add('phase-reveal');
    }, 1700);

    // -------- PHASE 3 (1.7s - 8.2s): Slow construction + live word writing --------
    const drawAndReveal = (sel, label, drawAt, revealAt, cursorOffset = 0, onReveal = null) => {
      schedule(() => {
        const el = document.querySelector(sel);
        if (!el) return;
        const info = createSelectionBox(el, label, rectCache.get(el) || null);
        if (info) {
          createdBoxes.push(info.box);
          sendCursorsTo(info, cursorOffset);
        }
        if (revealAt !== null) {
          schedule(() => {
            el.classList.add('bp-revealed');
            if (onReveal) onReveal(info);
          }, Math.max(0, revealAt - drawAt));
        }
      }, drawAt);
    };

    // 1. Header bar: brand → nav links (one by one) → right CTA
    drawAndReveal('[data-bp="BRAND_MARK"]', 'BRAND_MARK', 1650, 1950, 0);
    drawAndReveal('[data-bp="NAV_LINKS"]', 'NAV_LINKS', 2000, 2220, 2, () => {
      navItems.forEach((a, i) => {
        schedule(() => a.classList.remove('nav-hidden'), i * 130);
      });
    });
    drawAndReveal('[data-bp="HEADER_CTA"]', 'HEADER_CTA', 2380, 2680, 5);

    // 2. Top-left eyebrow types out cleanly
    drawAndReveal('[data-bp="EYEBROW_META"]', 'EYEBROW', 2650, 2850, 1, () => {
      typeText(eyebrowAccent, 38);
      schedule(() => typeText(eyebrowSub, 24), 320);
    });

    // 3. Center portrait wireframe + smooth fade-in
    drawAndReveal('[data-bp="PORTRAIT_FRAME"]', 'PORTRAIT_CUTOUT', 2950, 3380, 3);

    // 4. Giant crimson PORTFOLIO writes letter-by-letter left-to-right!
    drawAndReveal('[data-bp="DISPLAY_TITLE"]', 'PORTFOLIO_TITLE', 3400, 3650, 6, (info) => {
      wmLetters.forEach((letter, i) => {
        schedule(() => {
          letter.classList.remove('wm-hidden');
          sendCursorSweep(info, 6, (i + 1) / wmLetters.length);
          sendCursorSweep(info, 7, Math.min(1, (i + 1.4) / wmLetters.length));
        }, i * 160);
      });
    });

    // 5. Left intro block: types every line cleanly with blinking crimson caret!
    drawAndReveal('[data-bp="INTRO_COPY"]', 'INTRO_BLOCK', 4350, 4580, 8, () => {
      typeText(greetingEl, 42);
      schedule(() => typeText(nameEl, 44, '<span class="name-period"></span>'), 460);
      schedule(() => typeText(roleEl, 26, '', true), 1120);
      schedule(() => typeText(descEl, 13), 1820);
    });

    // 6. Right signal caption types out
    drawAndReveal('[data-bp="STATUS_SIGNAL"]', 'LIVE_SIGNAL', 5800, 6080, 4, () => {
      typeText(signalEl, 30, '', true);
    });

    // 7. Hero CTA buttons appear right as bio finishes
    drawAndReveal('[data-bp="HERO_BUTTON"]', 'CTA_GROUP', 6900, 7250, 0);

    // 8. Right stats column rows slide in cleanly one-by-one
    drawAndReveal('[data-bp="STATS_STACK"]', 'STATS_COL', 6800, 7060, 9, () => {
      statRows.forEach((row, i) => {
        schedule(() => row.classList.remove('stat-hidden'), i * 240);
      });
    });

    // -------- PHASE 4 (8.65s - 9.45s): Dissolve wireframes & scatter cursors --------
    schedule(() => {
      stage.classList.add('phase-fade');
      createdBoxes.forEach((b) => b.classList.add('is-out'));
      guidesLayer.querySelectorAll('.bp-guide').forEach((g) => g.classList.remove('show'));
      cursors.forEach((c, i) => {
        const a = (i / cursors.length) * Math.PI * 2;
        c.mode = 'target';
        c.tx = cx + Math.cos(a) * window.innerWidth * 0.95;
        c.ty = cy + Math.sin(a) * window.innerHeight * 0.95;
        c.el.style.opacity = '0';
      });
    }, 8650);

    schedule(() => {
      finishIntroImmediately();
    }, 9450);
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', finishIntroImmediately);
  }

  replayBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(runIntro, 80);
    });
  });

  // Activate & run intro immediately once layout is ready (never wait on external font CDN)
  function startIntroOnce() {
    if (introRunning) return;
    runIntro();
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(startIntroOnce, 60);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(startIntroOnce, 60), { once: true });
  }

  /* ----------------------------------------------------------
     4. SCROLL REVEAL & SKILL BAR ANIMATIONS
     ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Highlight active nav link while scrolling
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const sectionIds = navAnchors.map((a) => a.getAttribute('href')).filter((h) => h && h.startsWith('#'));
  const sectionEls = sectionIds.map((id) => document.querySelector(id)).filter(Boolean);

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  sectionEls.forEach((sec) => navObserver.observe(sec));

  /* ----------------------------------------------------------
     5. INTERACTIVE ZSH TERMINAL (FROM PDF DESIGN NOTES)
     ---------------------------------------------------------- */
  const termOutput = document.getElementById('term-output');
  const termForm = document.getElementById('term-form');
  const termInput = document.getElementById('term-input');
  const themeIndicator = document.getElementById('theme-indicator');
  const chipBtns = document.querySelectorAll('.term-chips button[data-cmd]');

  const THEMES = ['crimson', 'emerald', 'blueprint'];
  let currentThemeIdx = 0;

  const cmdHistory = [];
  let histIdx = -1;

  const ALL_COMMANDS = ['help', 'whoami', 'education', 'skills', 'interests', 'contact', 'theme', 'clear', 'date'];

  const SKILLS_DATA = [
    { name: 'Python', pct: 85 },
    { name: 'HTML / CSS', pct: 80 },
    { name: 'C', pct: 75 },
    { name: 'Git & GitHub', pct: 74 },
    { name: 'DSA', pct: 72 },
    { name: 'Machine Learning', pct: 70 },
    { name: 'SQL / MySQL', pct: 68 },
    { name: 'JavaScript', pct: 65 }
  ];

  function setTheme(themeName) {
    const valid = THEMES.includes(themeName) ? themeName : THEMES[(currentThemeIdx + 1) % THEMES.length];
    currentThemeIdx = THEMES.indexOf(valid);
    document.documentElement.setAttribute('data-theme', valid);
    if (themeIndicator) themeIndicator.textContent = `Theme: ${valid}`;
    return valid;
  }

  function appendLine(html, cls = '') {
    const div = document.createElement('div');
    div.className = `term-line ${cls}`.trim();
    div.innerHTML = html;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function runCommand(raw) {
    const input = raw.trim();
    if (!input) return;

    cmdHistory.push(input);
    histIdx = cmdHistory.length;

    appendLine(`<span class="p">priyas@sarkar:~$</span> ${escapeHtml(input)}`, 'cmd-echo');

    const [cmd, arg] = input.toLowerCase().split(/\s+/);

    switch (cmd) {
      case 'help':
        appendLine('Available commands:', 'accent');
        appendLine('  <span class="term-cmd-hint">whoami</span>      — Short bio &amp; current focus');
        appendLine('  <span class="term-cmd-hint">education</span>   — Academic timeline &amp; coursework');
        appendLine('  <span class="term-cmd-hint">skills</span>      — Technical skills with progress bars');
        appendLine('  <span class="term-cmd-hint">interests</span>   — What drives my curiosity');
        appendLine('  <span class="term-cmd-hint">contact</span>     — Email, GitHub, LinkedIn &amp; X');
        appendLine('  <span class="term-cmd-hint">theme</span>       — Switch accent (crimson | emerald | blueprint)');
        appendLine('  <span class="term-cmd-hint">date</span>        — Show current local timestamp');
        appendLine('  <span class="term-cmd-hint">clear</span>       — Clear terminal history');
        break;

      case 'whoami':
        appendLine('const me = "Priyas Sarkar";', 'accent');
        appendLine('Tagline:    tech enthusiast');
        appendLine('Bio:        I break things, learn fast, and build them back better.');
        appendLine('University: TIUT — Techno India University, Tripura');
        appendLine('Program:    B.Tech CSE (AI &amp; ML) · 2023 — Present');
        appendLine('Focus:      Artificial Intelligence &amp; Machine Learning');
        appendLine('Status:     always_learning()', 'accent');
        break;

      case 'education':
        appendLine('2023 — Present  | B.Tech — CSE (AI &amp; ML), TIUT, Tripura', 'accent');
        appendLine('                | Core: DSA, Python, DBMS, ML, Neural Networks', 'muted');
        appendLine('Higher Secondary | Science — PCM + Computer Science');
        appendLine('                | Where the curiosity started', 'muted');
        appendLine('Ongoing         | Self-taught &amp; online courses');
        appendLine('                | Python, Machine Learning, Web Dev, Problem Solving', 'muted');
        break;

      case 'skills':
        appendLine('Technical Proficiency:', 'accent');
        SKILLS_DATA.forEach((s) => {
          const row = document.createElement('div');
          row.className = 'term-skill-row';
          row.innerHTML = `
            <span>${s.name}</span>
            <div class="term-bar"><div class="term-bar-fill" style="width:${s.pct}%"></div></div>
            <span class="accent-mono">${s.pct}%</span>
          `;
          termOutput.appendChild(row);
        });
        appendLine('Also: NumPy, Pandas, Scikit-learn, Jupyter, VS Code, Linux, Java, OOP', 'muted');
        termOutput.scrollTop = termOutput.scrollHeight;
        break;

      case 'interests':
        appendLine('Focus Areas:', 'accent');
        appendLine('  • Artificial Intelligence — How machines learn, reason &amp; decide.');
        appendLine('  • Machine Learning        — Models, data &amp; real-world prediction.');
        appendLine('  • Web Development         — Clean, fast, responsive interfaces.');
        appendLine('  • Open Source             — Learning in public, giving back.');
        appendLine('  • Problem Solving         — DSA, logic puzzles &amp; competitive coding.');
        appendLine('  • New Tech                — Cloud, tools, frameworks — always exploring.');
        break;

      case 'contact':
        appendLine('Open to internships, collabs &amp; tech conversations.', 'accent');
        appendLine('  Gmail:    <a class="term-link" href="mailto:nikola36900@gmail.com">nikola36900@gmail.com</a>');
        appendLine('  GitHub:   <a class="term-link" href="https://github.com/nikola36900-debug" target="_blank" rel="noopener noreferrer">github.com/nikola36900-debug</a>');
        appendLine('  LinkedIn: <a class="term-link" href="https://www.linkedin.com/in/priyas-sarkar-03040642a" target="_blank" rel="noopener noreferrer">linkedin.com/in/priyas-sarkar-03040642a</a>');
        appendLine('  X:        <a class="term-link" href="https://x.com/NikolaTesl9450" target="_blank" rel="noopener noreferrer">x.com/NikolaTesl9450</a>');
        break;

      case 'theme': {
        const next = setTheme(arg);
        appendLine(`Accent theme switched to <span class="term-cmd-hint">${next}</span>. (Options: crimson, emerald, blueprint)`);
        break;
      }

      case 'date':
        appendLine(new Date().toString(), 'muted');
        break;

      case 'clear':
        termOutput.innerHTML = '';
        appendLine('Terminal cleared. Type <span class="term-cmd-hint">help</span> to view commands.', 'muted');
        break;

      default:
        appendLine(`zsh: command not found: ${escapeHtml(cmd)}. Type <span class="term-cmd-hint">help</span> for available commands.`, 'muted');
    }
  }

  if (termForm && termInput && termOutput) {
    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runCommand(termInput.value);
      termInput.value = '';
    });

    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdHistory.length > 0 && histIdx > 0) {
          histIdx--;
          termInput.value = cmdHistory[histIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histIdx < cmdHistory.length - 1) {
          histIdx++;
          termInput.value = cmdHistory[histIdx];
        } else {
          histIdx = cmdHistory.length;
          termInput.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const val = termInput.value.trim().toLowerCase();
        if (!val) return;
        const match = ALL_COMMANDS.find((c) => c.startsWith(val));
        if (match) termInput.value = match;
      }
    });

    chipBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        runCommand(btn.getAttribute('data-cmd'));
        termInput.focus();
      });
    });
  }

  /* ----------------------------------------------------------
     6. COPY EMAIL BUTTON
     ---------------------------------------------------------- */
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = 'Copied ✓';
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        copyBtn.textContent = 'Copied ✓';
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy address';
      }, 2000);
    });
  }

  /* ----------------------------------------------------------
     7. PORTRAIT LIGHTBOX MODAL
     ---------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxTriggers = document.querySelectorAll('[data-lightbox-open]');

  function openLightbox() {
    if (!lightbox) return;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  lightboxTriggers.forEach((el) => el.addEventListener('click', openLightbox));
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  /* ----------------------------------------------------------
     8. INQUIRY MODAL + SUPABASE SUBMISSION
     ---------------------------------------------------------- */
  const openInquiryBtn = document.getElementById('open-inquiry');
  const inquiryModal = document.getElementById('inquiry-modal');
  const inquiryCloseBtn = document.getElementById('inquiry-close');
  const inquiryCancelBtn = document.getElementById('inquiry-cancel');
  const inquiryForm = document.getElementById('inquiry-form');
  const inquirySubmitBtn = document.getElementById('inquiry-submit');
  const inquiryStatus = document.getElementById('inquiry-status');

  const INQUIRY_COOLDOWN_MS = 15000;
  let inquirySubmitting = false;
  let inquiryCooldownUntil = 0;
  let inquiryCooldownTimer = null;
  let supabaseClient = null;

  function getSupabaseClient() {
    if (supabaseClient) return supabaseClient;
    if (
      !YOUR_SUPABASE_URL ||
      !YOUR_SUPABASE_ANON_KEY ||
      YOUR_SUPABASE_URL.includes('YOUR_SUPABASE_URL') ||
      YOUR_SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
    ) {
      return { error: 'Supabase is not configured yet. Add YOUR_SUPABASE_URL and YOUR_SUPABASE_ANON_KEY in script.js.' };
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      return { error: 'Could not load Supabase client from CDN. Check your connection and try again.' };
    }
    supabaseClient = window.supabase.createClient(YOUR_SUPABASE_URL, YOUR_SUPABASE_ANON_KEY);
    return supabaseClient;
  }

  function setInquiryStatus(message, type) {
    if (!inquiryStatus) return;
    inquiryStatus.textContent = message;
    inquiryStatus.classList.remove('is-success', 'is-error');
    if (type) inquiryStatus.classList.add(type === 'success' ? 'is-success' : 'is-error');
    inquiryStatus.hidden = !message;
  }

  function setFieldError(name, message) {
    const input = inquiryForm ? inquiryForm.querySelector(`[name="${name}"]`) : null;
    const err = document.getElementById(`err-${name}`);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (err) err.textContent = message || '';
  }

  function clearInquiryErrors() {
    ['name', 'contact', 'email', 'description', 'collaboration'].forEach((n) => setFieldError(n, ''));
  }

  function openInquiryModal() {
    if (!inquiryModal) return;
    inquiryModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const firstInput = inquiryForm ? inquiryForm.querySelector('[name="name"]') : null;
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }

  function closeInquiryModal() {
    if (!inquiryModal) return;
    inquiryModal.hidden = true;
    if (!lightbox || lightbox.hidden) document.body.style.overflow = '';
  }

  function updateCooldownButton() {
    if (!inquirySubmitBtn || inquirySubmitting) return;
    const remaining = Math.ceil((inquiryCooldownUntil - Date.now()) / 1000);
    if (remaining > 0) {
      inquirySubmitBtn.disabled = true;
      inquirySubmitBtn.textContent = `Wait ${remaining}s…`;
    } else {
      if (inquiryCooldownTimer) {
        clearInterval(inquiryCooldownTimer);
        inquiryCooldownTimer = null;
      }
      inquirySubmitBtn.disabled = false;
      inquirySubmitBtn.innerHTML = 'Send inquiry <span aria-hidden="true">→</span>';
    }
  }

  function startInquiryCooldown() {
    inquiryCooldownUntil = Date.now() + INQUIRY_COOLDOWN_MS;
    updateCooldownButton();
    if (inquiryCooldownTimer) clearInterval(inquiryCooldownTimer);
    inquiryCooldownTimer = setInterval(updateCooldownButton, 500);
  }

  if (openInquiryBtn) openInquiryBtn.addEventListener('click', openInquiryModal);
  if (inquiryCloseBtn) inquiryCloseBtn.addEventListener('click', closeInquiryModal);
  if (inquiryCancelBtn) inquiryCancelBtn.addEventListener('click', closeInquiryModal);
  if (inquiryModal) {
    inquiryModal.addEventListener('click', (e) => {
      if (e.target === inquiryModal) closeInquiryModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && inquiryModal && !inquiryModal.hidden) {
      closeInquiryModal();
    }
  });

  if (inquiryForm) {
    // Clear field error on edit
    ['name', 'contact', 'email', 'description', 'collaboration'].forEach((fieldName) => {
      const el = inquiryForm.querySelector(`[name="${fieldName}"]`);
      if (el) {
        el.addEventListener('input', () => setFieldError(fieldName, ''));
      }
    });

    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (inquirySubmitting) return;

      const remaining = Math.ceil((inquiryCooldownUntil - Date.now()) / 1000);
      if (remaining > 0) {
        setInquiryStatus(`Please wait ${remaining}s before sending another inquiry.`, 'error');
        return;
      }

      clearInquiryErrors();
      setInquiryStatus('', '');

      const formData = new FormData(inquiryForm);
      const honeypot = String(formData.get('website') || '').trim();
      if (honeypot) {
        // Silently block bots without hitting Supabase
        inquiryForm.reset();
        setInquiryStatus('Thanks! Your inquiry has been received.', 'success');
        startInquiryCooldown();
        return;
      }

      const name = String(formData.get('name') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const description = String(formData.get('description') || '').trim();
      const collaboration = String(formData.get('collaboration') || '').trim();

      let valid = true;
      if (!name) {
        setFieldError('name', 'Please enter your name.');
        valid = false;
      } else if (name.length > 100) {
        setFieldError('name', 'Name must be 100 characters or less.');
        valid = false;
      }

      if (!contact) {
        setFieldError('contact', 'Please enter a phone number or handle.');
        valid = false;
      } else if (contact.length > 100) {
        setFieldError('contact', 'Contact must be 100 characters or less.');
        valid = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email) {
        setFieldError('email', 'Please enter your email address.');
        valid = false;
      } else if (email.length > 100) {
        setFieldError('email', 'Email must be 100 characters or less.');
        valid = false;
      } else if (!emailRegex.test(email)) {
        setFieldError('email', 'Please enter a valid email address.');
        valid = false;
      }

      if (!description) {
        setFieldError('description', 'Please describe what your inquiry is about.');
        valid = false;
      } else if (description.length > 2000) {
        setFieldError('description', 'Description must be 2000 characters or less.');
        valid = false;
      }

      if (collaboration.length > 2000) {
        setFieldError('collaboration', 'Collaboration note must be 2000 characters or less.');
        valid = false;
      }

      if (!valid) {
        setInquiryStatus('Please fix the highlighted fields above.', 'error');
        return;
      }

      const client = getSupabaseClient();
      if (client.error) {
        setInquiryStatus(client.error, 'error');
        return;
      }

      inquirySubmitting = true;
      inquirySubmitBtn.disabled = true;
      inquirySubmitBtn.innerHTML = '<span class="inquiry-spinner" aria-hidden="true"></span> Sending…';

      try {
        const { error } = await client.from('inquiries').insert([
          {
            name,
            contact,
            email,
            description,
            collaboration: collaboration || null
          }
        ]);

        if (error) {
          throw error;
        }

        inquiryForm.reset();
        setInquiryStatus('Inquiry sent successfully. Thanks for reaching out — I will get back to you soon.', 'success');
        inquirySubmitting = false;
        startInquiryCooldown();
      } catch (err) {
        const msg = err && err.message ? err.message : 'Something went wrong while sending your inquiry.';
        setInquiryStatus(`Could not send inquiry: ${msg}`, 'error');
        inquirySubmitting = false;
        inquirySubmitBtn.disabled = false;
        inquirySubmitBtn.innerHTML = 'Send inquiry <span aria-hidden="true">→</span>';
      }
    });
  }
})();
