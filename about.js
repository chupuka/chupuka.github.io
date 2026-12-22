import { escapeHtml } from "./utils.js";

const GLOBE_TEMPLATE = `<section class="globe-card glass" data-spotlight>
  <div class="globe-card__copy">
    <span class="micro-label">МОСКВА · 55.7558° N · 37.6173° E</span>
    <h2 class="section-title">Живая сфера</h2>
    <p class="about-text">Точечный глобус вращается сам и отвечает на перетаскивание. Потяните сферу или используйте стрелки, чтобы изменить угол.</p>
    <div class="globe-card__legend">
      <span class="globe-card__chip"><span class="tag-dot" aria-hidden="true"></span>Орбита</span>
      <span class="globe-card__chip globe-card__chip--azure"><span class="tag-dot" aria-hidden="true"></span>Москва</span>
    </div>
  </div>
  <div class="globe-card__stage">
    <canvas id="globe-canvas" class="globe-canvas" tabindex="0" role="img" aria-label="Точечная сфера в палитре Obsidian Glass: вращается автоматически, реагирует на перетаскивание и стрелки.">Точечная сфера</canvas>
  </div>
</section>`;

export function renderAbout(container, about) {
  if (!container) return;
  const approach = about.approach.map((paragraph) => `<p class="about-text">${escapeHtml(paragraph)}</p>`).join("");
  const stack = about.stack.map((group) => `<div class="stack-group" data-accent="${escapeHtml(group.accent)}">
      <h3 class="stack-group__label"><span class="tag-dot" aria-hidden="true"></span>${escapeHtml(group.label)}</h3>
      <ul class="chip-list">${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>`).join("");
  const principles = about.principles.map((item, index) => `<li class="principle">
      <span class="principle__num">${String(index + 1).padStart(2, "0")}</span>
      <div>
        <h3 class="principle__title">${escapeHtml(item.title)}</h3>
        <p class="principle__text">${escapeHtml(item.text)}</p>
      </div>
    </li>`).join("");

  container.innerHTML = `${GLOBE_TEMPLATE}<div class="about-grid">
    <section class="glass about-block" data-spotlight>
      <h2 class="section-title">Подход</h2>
      <p class="about-lead">${escapeHtml(about.lead)}</p>
      ${approach}
    </section>
    <section class="glass about-block" data-spotlight>
      <h2 class="section-title">Стек по задачам</h2>
      <div class="stack-groups">${stack}</div>
    </section>
    <section class="glass about-block about-block--wide" data-spotlight>
      <h2 class="section-title">Принципы разработки</h2>
      <ol class="principles">${principles}</ol>
    </section>
  </div>`;
}
