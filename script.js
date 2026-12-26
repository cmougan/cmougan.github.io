/* Navigation works as ordinary anchor links without JavaScript.
   JavaScript only adds the active section, mobile-menu behaviour,
   reading progress, and the original decorative animation. */
(() => {
  "use strict";
  const links = [...document.querySelectorAll(".toc-link")];
  const sections = [...document.querySelectorAll(".hero[id], main > section[id]")];
  const progress = document.querySelector(".reading-progress");
  const mobileToc = document.querySelector(".mobile-toc");
  const mobileLabel = document.querySelector(".mobile-toc-current");
  let framePending = false;

  function updateNavigation() {
    framePending = false;
    const activationLine = window.innerWidth <= 960 ? 165 : 135;
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= activationLine) current = section;
    }
    const maximum = document.documentElement.scrollHeight - window.innerHeight;
    if (maximum > 0 && window.scrollY >= maximum - 3) current = sections.at(-1);
    if (current) {
      for (const link of links) {
        const active = link.dataset.section === current.id;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      const activeLink = links.find(link => link.dataset.section === current.id);
      if (activeLink && mobileLabel) mobileLabel.textContent = activeLink.lastElementChild.textContent;
    }
    if (progress) progress.style.transform = `scaleX(${maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0})`;
  }

  function requestUpdate() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateNavigation);
    }
  }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  window.addEventListener("load", requestUpdate, { once: true });
  updateNavigation();

  if (mobileToc) {
    mobileToc.addEventListener("click", event => {
      const link = event.target.closest("a[href^='#']");
      if (link) {
        mobileToc.open = false;
        // Move keyboard focus to the destination rather than leave it inside
        // the now-closed contents menu. Do not disturb native anchor scrolling.
        const target = document.getElementById(link.hash.slice(1));
        if (target) {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
        }
      }
    });
    document.addEventListener("click", event => {
      if (mobileToc.open && !mobileToc.contains(event.target)) mobileToc.open = false;
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && mobileToc.open) {
        mobileToc.open = false;
        mobileToc.querySelector("summary").focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) mobileToc.open = false;
    }, { passive: true });
  }
})();

(() => {
  "use strict";
  const flier = document.getElementById("random-flier");
  if (!flier) return;
  const controls = [...document.querySelectorAll(".motion-toggle")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches;
  let ready = false;
  let timer = 0;
  let resizeTimer = 0;

  // Use the diagonal to leave room for rotation, so the same original image
  // stays inside the viewport on both desktop and mobile screens.
  function getBounds() {
    const width = flier.offsetWidth;
    const height = flier.offsetHeight;
    const radius = Math.hypot(width, height) / 2;
    const horizontalInset = Math.max(0, radius - width / 2);
    const verticalInset = Math.max(0, radius - height / 2);
    return {
      minX: horizontalInset,
      maxX: Math.max(horizontalInset, window.innerWidth - width - horizontalInset),
      minY: verticalInset,
      maxY: Math.max(verticalInset, window.innerHeight - height - verticalInset)
    };
  }

  function randomPosition() {
    const bounds = getBounds();
    return {
      x: bounds.minX + Math.random() * (bounds.maxX - bounds.minX),
      y: bounds.minY + Math.random() * (bounds.maxY - bounds.minY)
    };
  }

  function freeze() {
    window.clearTimeout(timer);
    if (!ready) return;
    const transform = window.getComputedStyle(flier).transform;
    flier.style.transition = "none";
    flier.style.transform = transform;
  }

  function updateControls() {
    for (const button of controls) {
      const label = paused ? "Resume animation" : "Pause animation";
      button.setAttribute("aria-pressed", String(paused));
      button.setAttribute("aria-label", label);
      button.title = paused ? "Resume the moving image" : "Pause the moving image";
      button.querySelector(".motion-text").textContent = label;
      button.querySelector(".motion-symbol").textContent = paused ? "▷" : "Ⅱ";
    }
  }

  function moveRandomly() {
    window.clearTimeout(timer);
    if (!ready || paused || document.hidden) return;
    const { x, y } = randomPosition();
    const rotation = -30 + Math.random() * 60;
    // The original random timing and easing: each trip takes 3–8 seconds.
    const duration = 3000 + Math.random() * 5000;
    flier.style.transition = `transform ${duration}ms cubic-bezier(0.45, 0, 0.55, 1)`;
    flier.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
    timer = window.setTimeout(moveRandomly, duration);
  }

  function placeInitially() {
    window.clearTimeout(timer);
    const { x, y } = randomPosition();
    const rotation = -20 + Math.random() * 40;
    flier.style.transition = "none";
    flier.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
    flier.classList.add("is-ready");
    void flier.offsetWidth;
    moveRandomly();
  }

  function start() {
    if (ready) return;
    ready = true;
    controls.forEach(button => { button.hidden = false; });
    updateControls();
    window.requestAnimationFrame(placeInitially);
  }

  controls.forEach(button => button.addEventListener("click", () => {
    paused = !paused;
    if (paused) freeze();
    else {
      void flier.offsetWidth;
      moveRandomly();
    }
    updateControls();
  }));

  reducedMotion.addEventListener("change", event => {
    paused = event.matches;
    if (paused) freeze();
    else moveRandomly();
    updateControls();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) freeze();
    else moveRandomly();
  });
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    freeze();
    resizeTimer = window.setTimeout(() => { if (ready) placeInitially(); }, 120);
  }, { passive: true });

  if (flier.complete && flier.naturalWidth > 0) start();
  else flier.addEventListener("load", start, { once: true });
  // A failed external decorative image should not leave a broken-image icon.
  flier.addEventListener("error", () => {
    freeze();
    flier.hidden = true;
    controls.forEach(button => { button.hidden = true; });
  }, { once: true });
})();
