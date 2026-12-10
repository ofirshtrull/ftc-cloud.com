document.addEventListener("DOMContentLoaded", function () {
  const htmlEl = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme toggle (initial theme set pre-paint in <head>) ---------- */
  const darkModeToggle = document.getElementById("dark-mode-toggle");
  if (darkModeToggle) {
    darkModeToggle.addEventListener("click", function () {
      const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      htmlEl.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- Header scroll state ---------- */
  const header = document.querySelector("header");
  const onScroll = function () {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
    if (scrollToTopBtn) scrollToTopBtn.classList.toggle("show", window.scrollY > 400);
  };

  /* ---------- Mobile menu ---------- */
  const menuIcon = document.getElementById("menu-icon");
  const nav = document.querySelector("nav ul");
  const closeMenu = function () {
    if (!nav) return;
    nav.classList.remove("active");
    if (menuIcon) {
      menuIcon.classList.remove("active");
      menuIcon.setAttribute("aria-expanded", "false");
    }
  };
  if (menuIcon && nav) {
    menuIcon.addEventListener("click", function () {
      const open = nav.classList.toggle("active");
      menuIcon.classList.toggle("active", open);
      menuIcon.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("active")) {
        closeMenu();
        menuIcon.focus();
      }
    });
  }

  /* ---------- Close the mobile menu on in-page links ---------- */
  // Scrolling itself is native (CSS scroll-behavior + scroll-padding-top), so the URL hash
  // updates and section links stay shareable.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => anchor.addEventListener("click", closeMenu));

  /* ---------- Scroll-to-top ---------- */
  const scrollToTopBtn = document.createElement("button");
  scrollToTopBtn.innerHTML = "↑";
  scrollToTopBtn.className = "scroll-to-top";
  scrollToTopBtn.setAttribute("aria-label", "Scroll back to top");
  document.body.appendChild(scrollToTopBtn);
  scrollToTopBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal-on-scroll (enhancement only; content ships visible) ---------- */
  // Tag section content so it reveals too — done in JS so a no-JS/headless render stays fully visible.
  document
    .querySelectorAll(
      ".section .section-head, .section .bento-card, .section .process-step, " +
      ".section .about-copy, .section .about-stats, .section .tech-group, .section .contact-grid > *"
    )
    .forEach((el) => {
      el.setAttribute("data-reveal", "");
      el.classList.add("reveal");
    });

  const revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
    // Anything already in view on load reveals immediately (no scroll required).
    requestAnimationFrame(() => {
      revealEls.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
      });
    });
    // Failsafe: never leave content hidden in a background tab / headless render.
    setTimeout(() => revealEls.forEach((el) => el.classList.add("is-visible")), 2500);
  }

  /* ---------- Hero panel rotation ---------- */
  const panelStack = document.getElementById("hero-panels");
  const panels = panelStack ? Array.from(panelStack.querySelectorAll(".panel")) : [];
  if (panels.length > 1) {
    const heroPanel = panelStack.parentElement;
    const dots = document.createElement("div");
    dots.className = "panel-dots";
    let current = 0;
    let timer = null;
    let userPicked = false;
    const show = function (i) {
      current = i % panels.length;
      panels.forEach((p, n) => p.classList.toggle("is-active", n === current));
      Array.from(dots.children).forEach((b, n) => b.setAttribute("aria-pressed", String(n === current)));
    };
    const stop = function () {
      clearInterval(timer);
      timer = null;
    };
    // Picking a panel by hand ends the rotation for good; reduced motion never starts it.
    const start = function () {
      if (prefersReducedMotion || userPicked || timer || heroPanel.matches(":hover")) return;
      timer = setInterval(() => show(current + 1), 6000);
    };
    panels.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Show panel: " + p.dataset.label);
      b.addEventListener("click", function () {
        userPicked = true;
        stop();
        show(i);
      });
      dots.appendChild(b);
    });
    panelStack.after(dots);
    heroPanel.addEventListener("pointerenter", stop);
    heroPanel.addEventListener("pointerleave", start);
    heroPanel.addEventListener("focusin", stop);
    heroPanel.addEventListener("focusout", start);
    show(0);
    start();
  }

  /* ---------- LinkedIn analytics ---------- */
  const linkedinLink = document.getElementById("linkedin-link");
  if (linkedinLink && typeof gtag === "function") {
    linkedinLink.addEventListener("click", function () {
      gtag("event", "click", {
        event_category: "Outbound Link",
        event_label: "LinkedIn Profile",
      });
    });
  }

  /* ---------- Contact form ---------- */
  const contactForm = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (contactForm) {
    const setStatus = function (msg, type) {
      if (!status) return;
      status.textContent = msg;
      status.className = "form-status" + (type ? " " + type : "");
    };
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const data = new FormData(this);
      const name = (data.get("name") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const message = (data.get("message") || "").toString().trim();

      if (!name) return setStatus("Please add your name.", "error");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus("Please enter a valid email address.", "error");
      if (message.length < 10) return setStatus("A little more detail helps — at least 10 characters.", "error");

      // No backend: hand off to the visitor's mail app. Fields stay filled in case nothing opens.
      const to = contactForm.getAttribute("action").split("?")[0];
      // The +site address and the subject tag mark this mail as coming from the website.
      const subject = "[ftc-cloud.com] Intro call: " + name;
      const body = message + "\n\n" + name + " <" + email + ">\n\nSent from the contact form on ftc-cloud.com";
      const href = to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      // Some mail clients silently drop mailto: URLs past ~2000 chars.
      if (href.length > 2000) return setStatus("That's too long to hand off to an email app. Shorten it, or email it to shtrull@gmail.com directly.", "error");
      window.location.href = href;
      setStatus("Your email app should open with this message ready to send. Nothing opened? Email shtrull@gmail.com.", "");
      if (typeof gtag === "function") gtag("event", "email_draft_opened", { method: "contact_form" });
    });
  }
});
