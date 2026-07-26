/* ==========================================================================
   NorthPeak Digital — script.js
   Handles: mobile nav toggle, contact form validation, footer year,
   scrollspy, a paused-when-offscreen background animation, and a small
   idle-deferred scroll-reveal touch for the service/pricing cards.
   ========================================================================== */

(function () {
  "use strict";

  /* --------------------------------------------------------------------
     Footer year
     -------------------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* --------------------------------------------------------------------
     Mobile navigation toggle
     -------------------------------------------------------------------- */
  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primaryNav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // Close menu when a nav link is tapped
    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* --------------------------------------------------------------------
     Scrollspy — highlight the nav link for the section currently in view
     -------------------------------------------------------------------- */
  var navLinks = primaryNav
    ? Array.prototype.slice.call(primaryNav.querySelectorAll('a[href^="#"]:not(.btn)'))
    : [];
  var spySections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && spySections.length) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = navLinks.filter(function (l) {
            return l.getAttribute("href") === "#" + entry.target.id;
          })[0];
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) {
              l.classList.remove("is-active");
              l.removeAttribute("aria-current");
            });
            link.classList.add("is-active");
            link.setAttribute("aria-current", "location");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    spySections.forEach(function (section) { spyObserver.observe(section); });
  }

  /* --------------------------------------------------------------------
     Pause decorative contour animation when its section is off-screen —
     stops the compositor from painting frames nobody sees.
     -------------------------------------------------------------------- */
  var contourHosts = document.querySelectorAll(".hero-contours");
  if ("IntersectionObserver" in window && contourHosts.length) {
    var contourObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var svg = entry.target.querySelector("svg");
          if (!svg) return;
          svg.classList.toggle("is-paused", !entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );
    contourHosts.forEach(function (host) { contourObserver.observe(host); });
  }

  /* --------------------------------------------------------------------
     Contact form validation
     -------------------------------------------------------------------- */
  var form = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(input, errorEl, message) {
    if (message) {
      input.classList.add("invalid");
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      input.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  function validateField(fieldName) {
    var input = form.elements[fieldName];
    var errorEl = document.getElementById(fieldName + "Error");
    var value = input.value.trim();

    if (fieldName === "name") {
      if (!value) {
        setFieldError(input, errorEl, "Please tell us your name.");
        return false;
      }
      if (value.length < 2) {
        setFieldError(input, errorEl, "Name looks too short — check the spelling.");
        return false;
      }
    }

    if (fieldName === "email") {
      if (!value) {
        setFieldError(input, errorEl, "Please add an email address so we can reply.");
        return false;
      }
      if (!EMAIL_PATTERN.test(value)) {
        setFieldError(input, errorEl, "That email doesn't look valid — check the format.");
        return false;
      }
    }

    if (fieldName === "message") {
      if (!value) {
        setFieldError(input, errorEl, "Add a short message so we know what you need.");
        return false;
      }
      if (value.length < 10) {
        setFieldError(input, errorEl, "A few more details will help us reply faster.");
        return false;
      }
    }

    setFieldError(input, errorEl, "");
    return true;
  }

  if (form) {
    ["name", "email", "message"].forEach(function (fieldName) {
      var input = form.elements[fieldName];
      input.addEventListener("blur", function () { validateField(fieldName); });
      input.addEventListener("input", function () {
        if (input.classList.contains("invalid")) validateField(fieldName);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var isNameValid = validateField("name");
      var isEmailValid = validateField("email");
      var isMessageValid = validateField("message");
      var isValid = isNameValid && isEmailValid && isMessageValid;

      if (!isValid) {
        formStatus.textContent = "Please fix the highlighted fields before sending.";
        formStatus.className = "form-status error";
        var firstInvalid = form.querySelector(".invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // No backend is wired up for this static build — simulate a send
      // so the flow can be evaluated end-to-end.
      var submitBtn = form.querySelector("button[type='submit']");
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      window.setTimeout(function () {
        formStatus.textContent = "Thanks! Your message is on its way — we'll reply within one business day.";
        formStatus.className = "form-status success";
        form.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = "Send message";
      }, 700);
    });
  }

  /* --------------------------------------------------------------------
     Subtle scroll reveal for cards (progressive enhancement only).
     Deferred to idle time — it's cosmetic, not critical content, so it
     shouldn't compete with the browser's initial render.
     -------------------------------------------------------------------- */
  var scheduleWhenIdle = window.requestIdleCallback || function (fn) { setTimeout(fn, 1); };

  scheduleWhenIdle(function () {
    var revealTargets = document.querySelectorAll(
      ".service-card, .stat-card, .price-card"
    );

    if (!("IntersectionObserver" in window) || !revealTargets.length) return;

    revealTargets.forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translateY(16px)";
      el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealTargets.forEach(function (el) { observer.observe(el); });
  });
})();