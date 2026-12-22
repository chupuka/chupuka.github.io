const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const RIM_RADIUS = 90;
const PRESS_SELECTOR = ".project-card, .index-row__summary, .timeline-node, .site-nav a, .filter-button, .brand, .github-link, .section-link, .text-link";

export function createMotion() {
  const listeners = new Set();
  let paused = reduceQuery.matches;

  function notify() {
    listeners.forEach((listener) => listener(paused));
  }

  reduceQuery.addEventListener("change", (event) => {
    paused = event.matches;
    notify();
  });

  return {
    get paused() {
      return paused;
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(paused);
      return () => listeners.delete(listener);
    }
  };
}

function initHeaderState() {
  const header = document.querySelector("[data-header]");
  if (!header) return;
  let ticking = false;
  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }, { passive: true });
  update();
}

function initSpecular() {
  let pointer = null;
  let frame = 0;

  const clearRim = () => {
    document.querySelectorAll("[data-spotlight].is-rim").forEach((card) => card.classList.remove("is-rim"));
  };

  const clearAll = () => {
    clearRim();
    pointer = null;
  };

  const apply = () => {
    frame = 0;
    if (!pointer) return;
    const { x, y } = pointer;
    let hoveredCard = null;
    let hoverX = 0;
    let hoverY = 0;

    document.querySelectorAll("[data-spotlight]").forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        card.classList.remove("is-rim");
        return;
      }
      const localX = x - rect.left;
      const localY = y - rect.top;
      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      const near = Math.hypot(dx, dy) <= RIM_RADIUS;
      card.classList.toggle("is-rim", near);
      if (!near) return;
      card.style.setProperty("--mx", `${localX}px`);
      card.style.setProperty("--my", `${localY}px`);
      if (localX >= 0 && localY >= 0 && localX <= rect.width && localY <= rect.height) {
        hoveredCard = card;
        hoverX = localX;
        hoverY = localY;
      }
    });

    if (hoveredCard) {
      hoveredCard.style.setProperty("--spot-x", `${hoverX}px`);
      hoveredCard.style.setProperty("--spot-y", `${hoverY}px`);
    }
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = window.requestAnimationFrame(apply);
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", clearAll);
  window.addEventListener("blur", clearAll);
  window.addEventListener("hashchange", clearAll);
}

function pulse(target) {
  target.classList.remove("is-impulse");
  void target.offsetWidth;
  target.classList.add("is-impulse");
}

function initPressImpulse() {
  const findTarget = (event) => event.target instanceof Element ? event.target.closest(PRESS_SELECTOR) : null;

  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || reduceQuery.matches) return;
    const target = findTarget(event);
    if (target) pulse(target);
  }, { passive: true });

  document.addEventListener("click", (event) => {
    if (event.detail !== 0 || reduceQuery.matches) return;
    const target = findTarget(event);
    if (target) pulse(target);
  });

  document.addEventListener("animationend", (event) => {
    if (event.animationName !== "og-impulse" || !(event.target instanceof Element)) return;
    event.target.classList.remove("is-impulse");
  });
}

export function initAmbient() {
  initHeaderState();
  initSpecular();
  initPressImpulse();
}
