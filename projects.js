import { FILTERS } from "./data.js";
import { icon } from "./icons.js";
import { escapeHtml, formatDate, pluralize, starLabel } from "./utils.js";

function yearOf(project) {
  if (project.year) return String(project.year);
  return String(project.updatedAt || "").slice(0, 4);
}

function badgeTemplate(project) {
  if (!project.available) {
    return '<span class="project-status">В разработке</span>';
  }
  const count = Number.isFinite(project.stars) ? project.stars : 0;
  if (count <= 0) return "";
  return `<span class="project-stars" aria-label="${escapeHtml(starLabel(count))}">${icon("star")}<span>${count}</span></span>`;
}

function updatedTemplate(project) {
  if (!project.available || !project.updatedAt) {
    return "Репозиторий ещё не опубликован";
  }
  const label = formatDate(project.updatedAt);
  if (!label) return "Репозиторий ещё не опубликован";
  return `Обновлён <time datetime="${escapeHtml(project.updatedAt)}">${escapeHtml(label)}</time>`;
}

function repoLinkTemplate(project) {
  if (project.available && project.url) {
    return `<a class="text-link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">Репозиторий ${icon("arrowUpRight")}</a>`;
  }
  return '<span class="muted-note">Репозиторий ещё не опубликован</span>';
}

function chipListTemplate(project) {
  const stack = project.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<ul class="chip-list chip-list--tight" aria-label="Стек проекта">${stack}</ul>`;
}

function highlightsTemplate(project, compact) {
  const items = Array.isArray(project.highlights) ? project.highlights : [];
  if (!items.length) return "";
  const classes = compact ? "result-list result-list--compact" : "result-list";
  return `<ul class="${classes}" aria-label="Ключевые детали">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function indexRowTemplate(project) {
  const mediaClass = project.imageFit === "contain" ? "index-row__media index-row__media--contain" : "index-row__media";
  const media = project.image
    ? `<div class="${mediaClass}"><img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt || project.name)}" loading="lazy" decoding="async"></div>`
    : "";
  const bodyClass = project.image ? "index-row__body" : "index-row__body index-row__body--text";
  const stack = project.stack.slice(0, 3).join(" · ");
  return `<details class="index-row" data-project-id="${escapeHtml(project.id)}">
    <summary class="index-row__summary">
      <span class="index-row__name">${escapeHtml(project.name)}</span>
      <span class="index-row__year">${escapeHtml(yearOf(project))}</span>
      <span class="index-row__category"><span class="tag-dot" aria-hidden="true"></span>${escapeHtml(project.categoryLabel)}</span>
      <span class="index-row__summary-text">${escapeHtml(project.summary || project.description)}</span>
      <span class="index-row__stack">${escapeHtml(stack)}</span>
      <span class="index-row__chevron" aria-hidden="true">${icon("chevron")}</span>
    </summary>
    <div class="${bodyClass}">
      ${media}
      <div class="index-row__details">
        <p class="index-row__desc">${escapeHtml(project.description)}</p>
        ${highlightsTemplate(project, false)}
        ${chipListTemplate(project)}
        <div class="index-row__footer">
          <span class="project-updated">${updatedTemplate(project)}</span>
          ${repoLinkTemplate(project)}
        </div>
      </div>
    </div>
  </details>`;
}

export function renderProjectIndex(container, projects) {
  if (!container) return;
  const featured = projects.filter((project) => project.featured);
  const list = featured.length ? featured : projects.slice(0, 6);
  container.innerHTML = list.map(indexRowTemplate).join("");
  const rows = Array.from(container.querySelectorAll("details.index-row"));
  rows.forEach((row) => {
    row.addEventListener("toggle", () => {
      if (!row.open) return;
      rows.forEach((other) => {
        if (other !== row) other.open = false;
      });
    });
  });
}

function cardTemplate(project) {
  const classes = ["project-card", "glass"];
  if (!project.available) classes.push("project-card--wip");
  const media = project.image
    ? `<div class="project-card__media project-card__media--${project.imageFit === "contain" ? "contain" : "cover"}"><img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt || project.name)}" loading="lazy" decoding="async"></div>`
    : "";
  const title = project.available && project.url
    ? `<h3 class="project-card__title"><a class="project-card__link" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.name)}<span class="visually-hidden"> — открыть репозиторий на GitHub</span></a></h3>`
    : `<h3 class="project-card__title"><span class="project-card__name">${escapeHtml(project.name)}</span></h3>`;
  return `<article class="${classes.join(" ")}" data-project-id="${escapeHtml(project.id)}" data-category="${escapeHtml(project.category)}" data-accent="${escapeHtml(project.accent)}" data-spotlight>
    ${media}
    <div class="project-card__body">
      <div class="project-card__top">
        <span class="project-tag"><span class="tag-dot" aria-hidden="true"></span>${escapeHtml(project.categoryLabel)}</span>
        ${badgeTemplate(project)}
      </div>
      ${title}
      <p class="project-card__desc">${escapeHtml(project.description)}</p>
      ${highlightsTemplate(project, true)}
      ${chipListTemplate(project)}
      <div class="project-card__footer">
        <span class="project-updated">${updatedTemplate(project)}</span>
        ${repoLinkTemplate(project)}
      </div>
    </div>
  </article>`;
}

function filterCount(projects, id) {
  if (id === "all") return projects.length;
  return projects.filter((project) => project.category === id).length;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createProjectsView({ grid, filterBar, announcer, initialProjects = [] }) {
  let projects = initialProjects;
  let activeFilter = "all";

  function buildFilters() {
    filterBar.innerHTML = FILTERS.map((filter) => `
      <button class="filter-button" type="button" data-filter="${filter.id}" aria-pressed="${filter.id === activeFilter}">
        ${escapeHtml(filter.label)}<span class="filter-count">${filterCount(projects, filter.id)}</span>
      </button>`).join("");
  }

  function visibleProjects() {
    if (activeFilter === "all") return projects;
    return projects.filter((project) => project.category === activeFilter);
  }

  function render(animate = false) {
    const visible = visibleProjects();
    grid.innerHTML = visible.map(cardTemplate).join("");
    grid.dataset.activeFilter = activeFilter;
    grid.setAttribute("aria-busy", "false");
    filterBar.querySelectorAll("[data-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
    });
    if (!animate || reducedMotion() || typeof Element.prototype.animate !== "function") return;
    grid.querySelectorAll(".project-card").forEach((card, index) => {
      card.animate(
        [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
        { duration: 220, delay: Math.min(index * 25, 150), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
      );
    });
  }

  function announce() {
    const label = FILTERS.find((filter) => filter.id === activeFilter)?.label ?? "Все";
    const visible = visibleProjects();
    announcer.textContent = `Показано ${visible.length} ${pluralize(visible.length, "проект", "проекта", "проектов")}: ${label}`;
  }

  function setFilter(nextFilter) {
    if (nextFilter === activeFilter) return;
    activeFilter = nextFilter;
    render(true);
    announce();
  }

  function setProjects(nextProjects) {
    projects = nextProjects;
    buildFilters();
    render(false);
  }

  filterBar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button || !filterBar.contains(button)) return;
    setFilter(button.dataset.filter);
  });

  filterBar.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const buttons = Array.from(filterBar.querySelectorAll("[data-filter]"));
    const index = buttons.indexOf(document.activeElement);
    if (index === -1) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    buttons[(index + direction + buttons.length) % buttons.length].focus();
  });

  buildFilters();
  render(false);

  return {
    setProjects,
    setFilter,
    getFilter: () => activeFilter
  };
}