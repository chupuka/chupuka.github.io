import { createSpring } from "./spring.js";
import { escapeHtml } from "./utils.js";

const STIFFNESS = 260;
const DAMPING = 24;

function nodeTemplate(stage, index, active) {
  const current = index === active;
  return `<button class="timeline-node${current ? " is-active" : ""}" type="button" data-stage="${index}" aria-pressed="${current}" aria-label="${escapeHtml(stage.period)} — ${escapeHtml(stage.title)}">
    <span class="timeline-node__dot" aria-hidden="true"></span>
    <span class="timeline-node__year">${escapeHtml(stage.year)}</span>
    <span class="timeline-node__label">${escapeHtml(stage.title)}</span>
  </button>`;
}

function panelTemplate(stage) {
  const stack = stage.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const results = stage.results.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<div class="timeline-panel__head">
      <span class="timeline-panel__period">${escapeHtml(stage.period)}</span>
      <h3 class="timeline-panel__title">${escapeHtml(stage.title)}</h3>
      <p class="timeline-panel__summary">${escapeHtml(stage.summary)}</p>
    </div>
    <p class="timeline-panel__desc">${escapeHtml(stage.description)}</p>
    <div class="timeline-panel__grid">
      <div>
        <h4 class="micro-label">Стек</h4>
        <ul class="chip-list">${stack}</ul>
      </div>
      <div>
        <h4 class="micro-label">Результаты</h4>
        <ul class="result-list">${results}</ul>
      </div>
    </div>`;
}

export function initTimeline({ root, stages, motion }) {
  if (!root || !stages.length) return;
  const count = stages.length;
  let active = count - 1;
  root.innerHTML = `<div class="timeline-track" style="--nodes:${count}">
      <div class="timeline-line" aria-hidden="true"><span class="timeline-line__fill"></span></div>
      <span class="timeline-capsule" aria-hidden="true"></span>
      <div class="timeline-nodes">${stages.map((stage, index) => nodeTemplate(stage, index, active)).join("")}</div>
    </div>
    <article class="timeline-panel glass" data-spotlight aria-live="polite"></article>`;

  const panel = root.querySelector(".timeline-panel");
  const fill = root.querySelector(".timeline-line__fill");
  const capsule = root.querySelector(".timeline-capsule");
  const nodes = Array.from(root.querySelectorAll(".timeline-node"));
  const spring = createSpring({ stiffness: STIFFNESS, damping: DAMPING, value: count > 1 ? active / (count - 1) : 1 });
  let raf = 0;
  let lastTime = 0;
  let reduced = Boolean(motion?.paused);

  function activeRatio() {
    return count > 1 ? active / (count - 1) : 1;
  }

  function ratioToPercent(ratio) {
    return 50 / count + ratio * (100 - 100 / count);
  }

  function applySpring() {
    const ratio = spring.position;
    capsule.style.left = `${ratioToPercent(ratio)}%`;
    fill.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
  }

  function stopSpring() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function stepSpring(now) {
    raf = 0;
    if (reduced) {
      spring.snap(activeRatio());
      applySpring();
      return;
    }
    const delta = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    spring.step(delta);
    applySpring();
    if (spring.settled) {
      spring.snap(activeRatio());
      applySpring();
      return;
    }
    raf = window.requestAnimationFrame(stepSpring);
  }

  function moveCapsule() {
    if (reduced) {
      stopSpring();
      spring.snap(activeRatio());
      applySpring();
      return;
    }
    if (!raf) {
      lastTime = performance.now();
      raf = window.requestAnimationFrame(stepSpring);
    }
  }

  function renderPanel(index, animate) {
    panel.innerHTML = panelTemplate(stages[index]);
    panel.classList.remove("is-switching");
    if (animate) {
      void panel.offsetWidth;
      panel.classList.add("is-switching");
    }
  }

  function select(index) {
    if (index === active) return;
    active = index;
    nodes.forEach((node, position) => {
      const current = position === active;
      node.classList.toggle("is-active", current);
      node.setAttribute("aria-pressed", String(current));
    });
    spring.setTarget(activeRatio());
    moveCapsule();
    renderPanel(active, true);
  }

  spring.snap(activeRatio());
  applySpring();
  renderPanel(active, false);

  nodes.forEach((node, index) => {
    node.addEventListener("mouseenter", () => select(index));
    node.addEventListener("focus", () => select(index));
    node.addEventListener("click", () => select(index));
  });

  if (motion?.subscribe) {
    motion.subscribe((paused) => {
      reduced = paused;
      if (reduced) {
        stopSpring();
        spring.snap(activeRatio());
        applySpring();
        panel.classList.remove("is-switching");
      }
    });
  }
}
