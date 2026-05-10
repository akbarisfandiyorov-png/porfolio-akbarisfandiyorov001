(function () {
  const cfg = window.PORTFOLIO_CONFIG;
  const I18N = window.PORTFOLIO_I18N;
  if (!cfg || !I18N) return;

  const html = document.documentElement;

  function getLang() {
    return localStorage.getItem(cfg.LANG_KEY) || "uz";
  }

  const ROTATE_KEYS = ["hero.rotate.1", "hero.rotate.2", "hero.rotate.3", "hero.rotate.4", "hero.rotate.5"];
  let rotateTimer = null;

  function startHeroRotate() {
    const el = document.getElementById("hero-rotator");
    if (!el) return;
    clearInterval(rotateTimer);
    const dict = I18N[getLang()] || I18N.uz;
    const strings = ROTATE_KEYS.map((k) => dict[k]).filter(Boolean);
    if (!strings.length) return;
    let idx = 0;
    el.textContent = strings[0];
    el.classList.remove("is-switching");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rotateTimer = window.setInterval(() => {
      if (document.hidden) return;
      el.classList.add("is-switching");
      window.setTimeout(() => {
        idx = (idx + 1) % strings.length;
        el.textContent = strings[idx];
        el.classList.remove("is-switching");
      }, 320);
    }, 2800);
  }

  function setLang(lang) {
    if (!I18N[lang]) return;
    document.body.classList.add("lang-anim");
    setTimeout(() => document.body.classList.remove("lang-anim"), 600);

    localStorage.setItem(cfg.LANG_KEY, lang);
    html.setAttribute("lang", lang === "uz" ? "uz" : lang === "ru" ? "ru" : "en");

    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] != null) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key] != null) el.setAttribute("aria-label", dict[key]);
    });

    const t = dict["meta.title"];
    if (t) document.title = t;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const fileInput = document.querySelector('input[name="image"]');
    if (fileInput) {
      const altKey = "contact.alt";
      if (dict[altKey]) fileInput.setAttribute("aria-label", dict[altKey]);
    }

    startHeroRotate();
  }

  const mobileNavEl = document.getElementById("mobile-nav");
  const menuToggleEl = document.querySelector(".menu-toggle");

  function closeMobileMenu() {
    if (!mobileNavEl || !menuToggleEl) return;
    mobileNavEl.classList.remove("is-open");
    mobileNavEl.hidden = true;
    menuToggleEl.setAttribute("aria-expanded", "false");
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.getAttribute("data-lang"));
      closeMobileMenu();
    });
  });

  setLang(getLang());

  /* Header shadow on scroll */
  const header = document.getElementById("header");
  const onScrollNav = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 16);
  };
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  /* Back to top */
  const backTop = document.getElementById("back-top");
  const onScrollTopBtn = () => {
    if (!backTop) return;
    const show = window.scrollY > 420;
    backTop.classList.toggle("is-visible", show);
    backTop.setAttribute("aria-hidden", show ? "false" : "true");
    backTop.tabIndex = show ? 0 : -1;
  };
  onScrollTopBtn();
  window.addEventListener("scroll", onScrollTopBtn, { passive: true });
  backTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* Cursor glow (desktop, fine pointer) */
  const glow = document.getElementById("cursor-glow");
  const glowMq = window.matchMedia("(min-width: 900px) and (pointer: fine)");
  const enableGlow = () => {
    if (!glow || !glowMq.matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.body.classList.remove("is-pointer-glow");
      glow?.classList.remove("is-active");
      return;
    }
    document.body.classList.add("is-pointer-glow");
    glow.classList.add("is-active");
  };
  enableGlow();
  glowMq.addEventListener("change", enableGlow);
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!document.body.classList.contains("is-pointer-glow") || !glow) return;
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    },
    { passive: true }
  );

  /* Magnetic stack tiles — faqat sichqoncha bilan (telefonda emas) */
  if (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * 0.06}px, ${y * 0.07}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* FAQ: bitta ochiq bo‘lsin */
  document.querySelectorAll(".faq-item").forEach((det) => {
    det.addEventListener("toggle", () => {
      if (!det.open) return;
      document.querySelectorAll(".faq-item").forEach((o) => {
        if (o !== det) o.open = false;
      });
    });
  });

  /* 3D tilt hero — kuchaytirilgan, translateZ bilan */
  const tiltRoot = document.querySelector("[data-tilt]");
  const frame = tiltRoot?.querySelector(".photo-frame");
  if (tiltRoot && frame && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const baseZ = 36;
    tiltRoot.addEventListener("pointermove", (e) => {
      const r = tiltRoot.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const rx = py * -20;
      const ry = px * 24;
      const rz = px * -5;
      const lift = (Math.abs(px) + Math.abs(py)) * 22;
      frame.style.transform =
        `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) translateZ(${baseZ + lift}px)`;
      frame.style.boxShadow =
        `0 12px 32px rgba(0,0,0,0.5), 0 48px 120px rgba(0,0,0,0.55), 0 0 80px rgba(255,255,255,${0.06 + (Math.abs(px) + Math.abs(py)) * 0.08})`;
    });
    tiltRoot.addEventListener("pointerleave", () => {
      frame.style.transform = "";
      frame.style.boxShadow = "";
    });
  }

  /* Mobile menu */
  if (menuToggleEl && mobileNavEl) {
    menuToggleEl.addEventListener("click", () => {
      const open = mobileNavEl.classList.toggle("is-open");
      mobileNavEl.hidden = !open;
      menuToggleEl.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNavEl.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMobileMenu));
  }

  /* Scroll reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Contact form → localStorage */
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");

  function loadMessages() {
    try {
      const raw = localStorage.getItem(cfg.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveMessages(list) {
    localStorage.setItem(cfg.STORAGE_KEY, JSON.stringify(list));
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusEl.textContent = "";

      const fd = new FormData(form);
      const topic = String(fd.get("topic") || "").trim();
      const reply = String(fd.get("reply") || "").trim();
      const name = String(fd.get("name") || "").trim();
      const contact = String(fd.get("contact") || "").trim();
      const message = String(fd.get("message") || "").trim();
      const file = fd.get("image");

      if (!topic || !name || !contact || !message) return;

      let imageData = null;
      let imageName = null;
      if (file && file.size && file.size > 0) {
        if (file.size > 1_500_000) {
          const d = I18N[getLang()] || I18N.uz;
          statusEl.textContent = d["contact.errSize"] || "";
          return;
        }
        imageData = await new Promise((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.readAsDataURL(file);
        });
        imageName = file.name;
      }

      const entry = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        createdAt: new Date().toISOString(),
        lang: getLang(),
        topic,
        reply,
        name,
        contact,
        message,
        imageData,
        imageName,
      };

      const list = loadMessages();
      list.unshift(entry);
      saveMessages(list);

      const dict = I18N[getLang()] || I18N.uz;
      statusEl.textContent = dict["contact.success"] || "OK";
      form.reset();
    });
  }
})();
