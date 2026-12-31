/* ==========================================================================
   Vishabjeet Singh — Academic Portfolio JavaScript
   Theme toggle, mobile menu, publication filters, copy citation, SPH canvas
   ========================================================================== */

(function () {
  "use strict";

  // 1. Theme Persistence & Toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("vs-theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    root.setAttribute("data-theme", "dark");
  }

  function updateThemeIcon() {
    const btn = document.getElementById("themeToggle");
    if (!btn) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    btn.innerHTML = isDark
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateThemeIcon();

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const isDark = root.getAttribute("data-theme") === "dark";
        const next = isDark ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem("vs-theme", next);
        updateThemeIcon();
      });
    }

    // 2. Mobile Navigation Toggle
    const menuBtn = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", function () {
        const open = navLinks.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          navLinks.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // 3. Publication Filter Pills
    const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
    const pubCards = document.querySelectorAll(".pub-card[data-type]");
    const pubCount = document.getElementById("pubCount");

    if (filterButtons.length && pubCards.length) {
      filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const filter = btn.getAttribute("data-filter");
          filterButtons.forEach(function (b) {
            b.classList.remove("active");
          });
          btn.classList.add("active");

          let visible = 0;
          pubCards.forEach(function (card) {
            const type = card.getAttribute("data-type");
            const show = filter === "all" || type === filter;
            card.classList.toggle("hidden", !show);
            if (show) visible++;
          });

          if (pubCount) {
            pubCount.textContent = "Showing " + visible + (visible === 1 ? " publication" : " publications");
          }
        });
      });
    }

    // 4. Copy Citation / BibTeX Buttons
    document.querySelectorAll(".copy-cite-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const text = btn.getAttribute("data-copy");
        if (!text) return;
        const original = btn.innerHTML;
        function markCopied() {
          btn.classList.add("copied");
          btn.textContent = "Copied!";
          setTimeout(function () {
            btn.classList.remove("copied");
            btn.innerHTML = original;
          }, 1800);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(function () {
            fallbackCopy(text, markCopied);
          });
        } else {
          fallbackCopy(text, markCopied);
        }
      });
    });

    function fallbackCopy(text, cb) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        cb();
      } catch (e) {
        // Ignore
      }
      document.body.removeChild(ta);
    }

    // 5. Subtle SPH Particle Interaction Field in Hero Canvas
    const canvas = document.getElementById("sphCanvas");
    if (canvas && canvas.getContext) {
      const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const ctx = canvas.getContext("2d");
      let width = 0;
      let height = 0;
      let particles = [];
      let rafId = null;

      function initParticles() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = width < 680 ? 28 : 54;
        particles = [];
        for (let i = 0; i < count; i++) {
          // Bias particles slightly toward the right side so text on left stays super clean
          const x = width < 680 ? Math.random() * width : width * (0.28 + Math.random() * 0.72);
          const y = Math.random() * height;
          particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.28,
            r: 1.8 + Math.random() * 2.1,
          });
        }
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);
        const styles = getComputedStyle(root);
        const accentRgb = styles.getPropertyValue("--accent-rgb").trim() || "122, 31, 43";
        const isDark = root.getAttribute("data-theme") === "dark";
        const maxDist = 115;

        // Draw kernel neighbor connections
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;
          }
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.13);
              ctx.strokeStyle = "rgba(" + accentRgb + ", " + alpha.toFixed(3) + ")";
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }

        // Draw SPH particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          ctx.fillStyle = "rgba(" + accentRgb + ", " + (isDark ? 0.28 : 0.22) + ")";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        if (!reducedMotion) {
          rafId = requestAnimationFrame(draw);
        }
      }

      initParticles();
      draw();

      let resizeTimer;
      window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          if (rafId) cancelAnimationFrame(rafId);
          initParticles();
          draw();
        }, 160);
      });
    }
  });
})();
