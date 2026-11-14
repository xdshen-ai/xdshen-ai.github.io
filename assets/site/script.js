/* ============================================================
   Xudong Shen — Homepage interactions
   ============================================================ */
(function () {
  "use strict";

  window.__siteScriptLoaded = true;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toastEl = document.getElementById("toast");
  let toastTimer = 0;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2200);
  }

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
  const toTopBtn = document.getElementById("toTop");
  const sections = Array.from(document.querySelectorAll("section[id], header[id]"));
  const navLinkEls = Array.from(document.querySelectorAll(".nav-link"));

  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 40);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";

    if (toTopBtn) {
      const show = y > 650;
      toTopBtn.classList.toggle("is-visible", show);
      toTopBtn.tabIndex = show ? 0 : -1;
    }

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
        showToast("BibTeX copied to clipboard");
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

  /* ---------- Publication abstracts ---------- */
  document.querySelectorAll(".pub-toggle").forEach(function (btn) {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", function () {
      const open = panel.hasAttribute("hidden");
      if (open) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* ---------- Publication topic filters ---------- */
  const filterBar = document.querySelector(".pub-filter");
  if (filterBar) {
    const chips = Array.from(filterBar.querySelectorAll(".filter-chip"));
    const pubItems = Array.from(document.querySelectorAll(".pub-item"));
    const filterStatus = document.getElementById("pubFilterStatus");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        const filter = chip.dataset.filter;
        chips.forEach(function (c) {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", String(active));
        });
        let count = 0;
        pubItems.forEach(function (item) {
          const topics = (item.dataset.topics || "").split(/\s+/);
          const match = filter === "all" || topics.indexOf(filter) !== -1;
          item.classList.toggle("is-dimmed", !match);
          if (match) count++;
        });
        if (filterStatus) {
          filterStatus.textContent = filter === "all"
            ? "Showing all " + pubItems.length + " publications."
            : "Showing " + count + " publication" + (count === 1 ? "" : "s") + " on " + chip.dataset.label + ".";
        }
      });
    });
  }


  /* ---------- Paper figure lightbox ---------- */
  const figureButtons = Array.from(document.querySelectorAll(".pub-figure-btn"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCount = document.getElementById("lightboxCount");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxSource = document.getElementById("lightboxSource");

  if (figureButtons.length && lightbox && lightboxImg && typeof lightbox.showModal === "function") {
    let figIndex = 0;

    function showFigure(index) {
      figIndex = (index + figureButtons.length) % figureButtons.length;
      const btn = figureButtons[figIndex];
      const sourceImg = btn.querySelector("img");
      lightboxImg.src = btn.dataset.full || "";
      lightboxImg.alt = sourceImg ? sourceImg.alt : "";
      lightboxCaption.textContent = btn.dataset.caption || "";
      lightboxCount.textContent = (figIndex + 1) + " / " + figureButtons.length;
      if (lightboxSource) lightboxSource.href = btn.dataset.full || "#";
    }

    function openLightbox(index) {
      showFigure(index);
      if (!lightbox.open) lightbox.showModal();
      document.body.classList.add("lightbox-open");
    }

    figureButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () { openLightbox(index); });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", function () { lightbox.close(); });
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () { showFigure(figIndex - 1); });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () { showFigure(figIndex + 1); });
    }
    lightbox.addEventListener("close", function () {
      document.body.classList.remove("lightbox-open");
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.open) return;
      if (e.key === "Escape") { e.preventDefault(); lightbox.close(); return; }
      if (e.key === "ArrowLeft") { e.preventDefault(); showFigure(figIndex - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); showFigure(figIndex + 1); }
    });
  }

  /* ---------- Back to top ---------- */
  if (toTopBtn) {
    toTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Command palette (⌘K) ---------- */
  const cmdkOverlay = document.getElementById("cmdkOverlay");
  const cmdkTrigger = document.getElementById("cmdkTrigger");
  const cmdkInput = document.getElementById("cmdkInput");
  const cmdkList = document.getElementById("cmdkList");
  const cmdkClose = document.getElementById("cmdkClose");

  if (cmdkOverlay && cmdkTrigger && cmdkInput && cmdkList) {
    const cmdkItems = [];
    let cmdkResults = [];
    let cmdkActive = 0;
    let cmdkLastFocus = null;

    function addCmdk(label, hint, run) {
      cmdkItems.push({ label: label, hint: hint, run: run });
    }

    function copyText(text, message) {
      const finish = function () { showToast(message || "Copied to clipboard"); };
      const fallback = function () {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); finish(); }
        catch (err) { showToast("Copy failed — please select manually"); }
        ta.remove();
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(finish).catch(fallback);
      } else {
        fallback();
      }
    }

    function openPaper(item) {
      if (!item) return;
      const toggle = item.querySelector(".pub-toggle");
      if (toggle && toggle.getAttribute("aria-expanded") !== "true") toggle.click();
      item.classList.add("is-target");
      item.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
      setTimeout(function () { item.classList.remove("is-target"); }, 2200);
    }

    // Sections
    document.querySelectorAll(".nav-link").forEach(function (a) {
      const label = a.textContent.trim();
      addCmdk(label, "Section", function () {
        closeCmdk();
        const href = a.getAttribute("href");
        if (href) window.location.hash = href;
      });
    });

    // Papers
    document.querySelectorAll(".pub-item").forEach(function (item) {
      const titleEl = item.querySelector("h3");
      if (!titleEl) return;
      const venueEl = item.querySelector(".pub-venue span");
      const title = titleEl.textContent.trim();
      addCmdk(title, venueEl ? venueEl.textContent.trim() : "Paper", function () {
        closeCmdk();
        openPaper(item);
      });
    });

    // Actions
    const mailLink = document.querySelector('#contact a[href^="mailto:"]');
    if (mailLink) {
      addCmdk("Copy email address", "Action", function () {
        closeCmdk();
        copyText(mailLink.getAttribute("href").replace(/^mailto:/, ""), "Email copied to clipboard");
      });
    }
    addCmdk("Open CV (PDF)", "Action", function () {
      closeCmdk();
      window.open("assets/Resume.pdf", "_blank", "noopener,noreferrer");
    });
    addCmdk("GitHub profile", "Link", function () {
      closeCmdk();
      window.open("https://github.com/xdshen-ai", "_blank", "noopener,noreferrer");
    });
    addCmdk("Google Scholar", "Link", function () {
      closeCmdk();
      window.open("https://scholar.google.com/citations?user=QY_gEDsAAAAJ&hl=en", "_blank", "noopener,noreferrer");
    });

    function setCmdkActive(index, scroll) {
      if (!cmdkResults.length) return;
      cmdkActive = (index + cmdkResults.length) % cmdkResults.length;
      const options = Array.from(cmdkList.children);
      options.forEach(function (li, i) {
        if (i === cmdkActive) {
          li.setAttribute("aria-selected", "true");
          cmdkInput.setAttribute("aria-activedescendant", li.id);
          if (scroll) li.scrollIntoView({ block: "nearest" });
        } else {
          li.setAttribute("aria-selected", "false");
        }
      });
    }

    function renderCmdk(query) {
      const q = query.trim().toLowerCase();
      cmdkResults = q
        ? cmdkItems.filter(function (it) {
            return (it.label + " " + it.hint).toLowerCase().indexOf(q) !== -1;
          })
        : cmdkItems.slice();
      cmdkActive = 0;
      cmdkList.innerHTML = "";
      if (!cmdkResults.length) {
        const empty = document.createElement("li");
        empty.className = "cmdk-empty";
        empty.textContent = 'No results for "' + query.trim() + '"';
        cmdkList.appendChild(empty);
        cmdkInput.setAttribute("aria-activedescendant", "");
        return;
      }
      cmdkResults.forEach(function (item, index) {
        const li = document.createElement("li");
        li.className = "cmdk-item";
        li.id = "cmdk-opt-" + index;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", index === 0 ? "true" : "false");
        const label = document.createElement("span");
        label.className = "cmdk-item-label";
        label.textContent = item.label;
        const hint = document.createElement("span");
        hint.className = "cmdk-item-hint";
        hint.textContent = item.hint;
        li.appendChild(label);
        li.appendChild(hint);
        li.addEventListener("mousemove", function () { setCmdkActive(index); });
        li.addEventListener("click", function () {
          closeCmdk();
          item.run();
        });
        cmdkList.appendChild(li);
      });
      setCmdkActive(0);
    }

    function openCmdk() {
      if (!cmdkOverlay.hidden) return;
      cmdkLastFocus = document.activeElement;
      cmdkOverlay.hidden = false;
      document.body.classList.add("cmdk-open");
      cmdkInput.setAttribute("aria-expanded", "true");
      cmdkInput.value = "";
      renderCmdk("");
      cmdkInput.focus();
    }

    function closeCmdk() {
      if (cmdkOverlay.hidden) return;
      cmdkOverlay.hidden = true;
      document.body.classList.remove("cmdk-open");
      cmdkInput.setAttribute("aria-expanded", "false");
      if (cmdkLastFocus && typeof cmdkLastFocus.focus === "function") cmdkLastFocus.focus();
    }

    // Make the trigger visible only once JS is active.
    cmdkTrigger.hidden = false;
    const kbd = cmdkTrigger.querySelector(".cmdk-trigger-kbd");
    const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
    if (kbd) kbd.textContent = isMac ? "\u2318K" : "Ctrl K";

    cmdkTrigger.addEventListener("click", openCmdk);
    cmdkClose.addEventListener("click", closeCmdk);
    cmdkInput.addEventListener("input", function () { renderCmdk(cmdkInput.value); });
    cmdkOverlay.addEventListener("mousedown", function (e) {
      if (e.target === cmdkOverlay) closeCmdk();
    });
    cmdkOverlay.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeCmdk(); return; }
      if (e.key === "Tab") {
        e.preventDefault();
        (document.activeElement === cmdkInput ? cmdkClose : cmdkInput).focus();
        return;
      }
      if (e.key === "ArrowDown") { e.preventDefault(); setCmdkActive(cmdkActive + 1, true); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setCmdkActive(cmdkActive - 1, true); return; }
      if (e.key === "Enter" && document.activeElement === cmdkInput) {
        e.preventDefault();
        const item = cmdkResults[cmdkActive];
        if (item) { closeCmdk(); item.run(); }
      }
    });
    document.addEventListener("keydown", function (e) {
      if (lightbox && lightbox.open) return;
      const open = !cmdkOverlay.hidden;
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (open) closeCmdk(); else openCmdk();
        return;
      }
      if (open && e.key === "Escape") {
        e.preventDefault();
        closeCmdk();
        return;
      }
      if (!open && e.key === "/") {
        const tag = (e.target && e.target.tagName) || "";
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
        e.preventDefault();
        openCmdk();
      }
    });
  }

})();
