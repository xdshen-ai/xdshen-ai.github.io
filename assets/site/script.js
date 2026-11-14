/* ============================================================
   Xudong Shen — Homepage interactions
   ============================================================ */
(function () {
  "use strict";

  window.__siteScriptLoaded = true;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Typing effect ---------- */
  const typedEl = document.getElementById("typed");
  if (typedEl) {
    const phrases = [
      "Large Language Models",
      "Speech Synthesis",
      "Multimodal Intelligence",
      "Information Extraction",
      "AI Researcher",
    ];
    if (prefersReduced) {
      typedEl.textContent = phrases[0];
    } else {
      let pi = 0, ci = 0, deleting = false;
      (function tick() {
        const word = phrases[pi];
        typedEl.textContent = word.slice(0, ci);
        if (!deleting) {
          if (ci < word.length) { ci++; setTimeout(tick, 75); }
          else { deleting = true; setTimeout(tick, 1600); }
        } else {
          if (ci > 0) { ci--; setTimeout(tick, 35); }
          else { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(tick, 350); }
        }
      })();
    }
  }

  /* ---------- Navbar scroll state + scroll progress + active link ---------- */
  const navbar = document.getElementById("navbar");
  const progress = document.getElementById("scrollProgress");
  const sections = Array.from(document.querySelectorAll("section[id], header[id]"));
  const navLinkEls = Array.from(document.querySelectorAll(".nav-link"));

  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 40);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";

    let current = "home";
    for (const sec of sections) {
      if (y >= sec.offsetTop - 140) current = sec.id;
    }
    navLinkEls.forEach((l) => {
      const active = l.getAttribute("href") === "#" + current;
      l.classList.toggle("active", active);
      if (active) l.setAttribute("aria-current", "page");
      else l.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const mobileMq = window.matchMedia("(max-width: 680px)");
  const isOpen = () => !!(navLinks && navLinks.classList.contains("open"));

  function focusables() {
    if (!navLinks) return [];
    return [navToggle].concat(Array.from(navLinks.querySelectorAll("a"))).filter(Boolean);
  }

  function setNavOpen(open) {
    if (!navToggle || !navLinks) return;
    navLinks.classList.toggle("open", open);
    navToggle.classList.toggle("active", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
    navLinks.inert = mobileMq.matches && !open;
    if (open) {
      const first = navLinks.querySelector("a");
      if (first) first.focus();
    }
  }

  function syncNavMode() {
    if (!navToggle || !navLinks) return;
    if (!mobileMq.matches) setNavOpen(false);
    else if (!isOpen()) navLinks.inert = true;
  }

  if (navToggle && navLinks) {
    setNavOpen(false);
    syncNavMode();

    navToggle.addEventListener("click", () => setNavOpen(!isOpen()));

    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => setNavOpen(false))
    );

    document.addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") {
        setNavOpen(false);
        navToggle.focus();
        return;
      }
      if (e.key === "Tab") {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      }
    });

    document.addEventListener("click", (e) => {
      if (!isOpen()) return;
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) setNavOpen(false);
    });

    if (mobileMq.addEventListener) mobileMq.addEventListener("change", syncNavMode);
    else if (mobileMq.addListener) mobileMq.addListener(syncNavMode);
  }

  /* ---------- Reveal on scroll (CSS keeps content visible without JS) ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e, i) => {
          if (e.isIntersecting) {
            setTimeout(() => e.target.classList.add("revealed"), (i % 6) * 70);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("revealed"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll(".stat-num[data-count]");
  function settleCounter(el) {
    el.textContent = el.dataset.count;
  }
  if (!prefersReduced && "IntersectionObserver" in window) {
    counters.forEach((c) => { c.textContent = "0"; });
  }
  function runCounter(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (prefersReduced) { el.textContent = String(target); return; }
    const dur = 1400;
    const start = performance.now();
    el.textContent = "0";
    (function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  if ("IntersectionObserver" in window && !prefersReduced) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach(settleCounter);
  }

  /* ---------- Research card spotlight ---------- */
  document.querySelectorAll(".research-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- BibTeX toggles + copy ---------- */
  document.querySelectorAll(".bib-toggle").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", () => {
      const willOpen = panel.hasAttribute("hidden");
      if (willOpen) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.querySelectorAll(".bib-copy").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrap = btn.closest(".bib-wrap");
      const code = wrap && wrap.querySelector("code");
      if (!code) return;
      const text = code.textContent;
      const done = () => {
        const old = btn.textContent;
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => { btn.textContent = old; btn.classList.remove("copied"); }, 1600);
      };
      const fallback = () => {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { btn.textContent = "Press Ctrl+C"; }
        ta.remove();
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- Cursor glow ---------- */
  const glow = document.getElementById("cursorGlow");
  if (glow && !prefersReduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let gx = 0, gy = 0, cx = 0, cy = 0;
    let running = true, glowRaf = 0;
    window.addEventListener("mousemove", (e) => { gx = e.clientX; gy = e.clientY; }, { passive: true });

    function loop() {
      if (!running) return;
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      glow.style.transform = "translate(" + cx + "px, " + cy + "px) translate(-50%, -50%)";
      glowRaf = requestAnimationFrame(loop);
    }
    glowRaf = requestAnimationFrame(loop);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(glowRaf);
      } else if (!running) {
        running = true;
        glowRaf = requestAnimationFrame(loop);
      }
    });
  }

  /* ---------- Neural-network particle background ---------- */
  const canvas = document.getElementById("neural-bg");
  const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  if (canvas && ctx && !prefersReduced) {
    let w = 0, h = 0, dpr = 1;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };
    let raf = 0, running = true, lastFrame = 0;
    const isSmall = () => window.matchMedia("(max-width: 680px)").matches;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = Math.floor(window.innerWidth * dpr);
      h = canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      const count = Math.min(110, Math.floor((window.innerWidth * window.innerHeight) / 14000));
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35 * dpr,
          vy: (Math.random() - 0.5) * 0.35 * dpr,
          r: (Math.random() * 1.6 + 0.6) * dpr,
        });
      }
      mouse.x = -9999; mouse.y = -9999;
    }

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX * dpr;
      mouse.y = e.clientY * dpr;
    }, { passive: true });
    window.addEventListener("mouseout", () => { mouse.x = -9999; mouse.y = -9999; });

    const LINK = 130;
    function draw(now) {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      if (now - lastFrame < (isSmall() ? 32 : 16)) return;
      lastFrame = now;

      ctx.clearRect(0, 0, w, h);
      const linkDist = LINK * dpr;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const a = (1 - dist / linkDist) * 0.30;
            ctx.strokeStyle = "rgba(67,56,202," + a + ")";
            ctx.lineWidth = 0.6 * dpr;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }

        const mdx = p.x - mouse.x, mdy = p.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < linkDist * 1.6) {
          const a = (1 - mdist / (linkDist * 1.6)) * 0.45;
          ctx.strokeStyle = "rgba(14,116,144," + a + ")";
          ctx.lineWidth = 0.8 * dpr;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }

        ctx.fillStyle = "rgba(67,56,202,0.55)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    resize();
    let rzTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(resize, 150);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        lastFrame = 0;
        raf = requestAnimationFrame(draw);
      }
    });

    raf = requestAnimationFrame(draw);
  }
})();
