(function () {
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var mainEl = document.getElementById("main");
  var skipEl = document.querySelector(".skip-link");
  if (skipEl && mainEl) {
    skipEl.addEventListener("click", function () {
      window.requestAnimationFrame(function () {
        try {
          mainEl.focus({ preventScroll: false });
        } catch (e) {
          mainEl.focus();
        }
      });
    });
  }

  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var STORAGE_KEY = "portfolio-theme";

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        "content",
        theme === "dark" ? "#06080d" : "#f6f8fc"
      );
    }
  }

  var stored = getStoredTheme();
  if (stored === "light" || stored === "dark") {
    setTheme(stored);
  } else {
    setTheme("dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  var header = document.querySelector(".site-header");
  var pages = document.getElementById("nav-pages");

  function closePagesDropdown() {
    if (pages) pages.removeAttribute("open");
  }

  if (toggle && nav && header) {
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      header.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
      if (!open) closePagesDropdown();
    }

    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closePagesDropdown();
        if (window.matchMedia("(max-width: 1100px)").matches) setOpen(false);
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1100) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      closePagesDropdown();
      if (nav.classList.contains("is-open")) setOpen(false);
    });
  }

  function initScrollRevealsAndTilt() {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var reveals = document.querySelectorAll("[data-reveal]");

    if (reduceMotion.matches) {
      reveals.forEach(function (el) {
        el.classList.add("is-revealed");
      });
      return;
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
      );
      reveals.forEach(function (el) {
        io.observe(el);
      });
    } else {
      reveals.forEach(function (el) {
        el.classList.add("is-revealed");
      });
    }

    if (!window.matchMedia("(pointer: fine)").matches) return;

    document.querySelectorAll("[data-tilt]").forEach(function (plane) {
      var raw = plane.getAttribute("data-tilt-intensity");
      var max = raw != null && raw !== "" ? parseFloat(raw, 10) : 12;
      if (isNaN(max) || max < 0) max = 12;
      plane.addEventListener("mousemove", function (e) {
        var r = plane.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        plane.style.transform =
          "perspective(1400px) rotateY(" +
          px * max +
          "deg) rotateX(" +
          -py * max +
          "deg) translateZ(16px)";
      });
      plane.addEventListener(
        "mouseleave",
        function () {
          plane.style.transform = "";
        },
        false
      );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollRevealsAndTilt);
  } else {
    initScrollRevealsAndTilt();
  }
})();
