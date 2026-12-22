import { ABOUT, NOW, PROJECTS, TIMELINE } from "./data.js";
import { initShader } from "./shader.js";
import { initLedFooter } from "./led-footer.js";
import { createMotion, initAmbient } from "./motion.js";
import { createRouter } from "./router.js";
import { initTimeline } from "./timeline.js";
import { createProjectsView, renderProjectIndex } from "./projects.js";
import { renderAbout } from "./about.js";
import { initTelemetry } from "./telemetry.js";
import { initGlobe } from "./globe.js";
import { loadGitHubRepos, mergeProjects } from "./github.js";
import { escapeHtml, formatTimestamp } from "./utils.js";

const motion = createMotion();
initAmbient();

const shader = initShader({
  canvas: document.querySelector("#shader-canvas"),
  motion
});

initTelemetry({
  root: document.querySelector("[data-telemetry]"),
  onChange: (state) => shader.setAtmosphere(state)
});

initLedFooter({
  canvas: document.querySelector("#led-canvas")
});

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const nowList = document.querySelector("#now-list");
if (nowList) {
  nowList.innerHTML = NOW.map((item, index) => `
    <article class="now-item">
      <span class="now-item__num">${String(index + 1).padStart(2, "0")}</span>
      <div class="now-item__body">
        <div class="now-item__head">
          <h3 class="now-item__title">${escapeHtml(item.title)}</h3>
          <span class="now-item__tag">${escapeHtml(item.tag)}</span>
        </div>
        <p class="now-item__note">${escapeHtml(item.note)}</p>
      </div>
    </article>`).join("");
}

initTimeline({
  root: document.querySelector("#timeline"),
  stages: TIMELINE,
  motion
});

renderAbout(document.querySelector("#about-content"), ABOUT);

initGlobe({
  canvas: document.querySelector("#globe-canvas"),
  motion
});

const indexContainer = document.querySelector("#project-index");
renderProjectIndex(indexContainer, PROJECTS);

createRouter({
  views: Array.from(document.querySelectorAll("[data-view]")),
  links: Array.from(document.querySelectorAll("[data-nav]"))
});

const status = document.querySelector("[data-data-status]");
const statusText = document.querySelector("[data-status-text]");

function setStatus(state, text) {
  if (!status || !statusText) return;
  status.dataset.state = state;
  statusText.textContent = text;
}

const view = createProjectsView({
  grid: document.querySelector("#project-grid"),
  filterBar: document.querySelector("[data-filter-bar]"),
  announcer: document.querySelector("#filter-announcer"),
  initialProjects: PROJECTS
});

async function syncGitHub() {
  setStatus("loading", "Загружаю данные GitHub…");
  try {
    const result = await loadGitHubRepos();
    const merged = mergeProjects(PROJECTS, result.repos);
    view.setProjects(merged);
    renderProjectIndex(indexContainer, merged);
    if (result.source === "api") {
      setStatus("live", `GitHub API · обновлено ${formatTimestamp(result.savedAt)}`);
    } else if (result.source === "cache") {
      setStatus("live", `GitHub API · кэш от ${formatTimestamp(result.savedAt)}`);
    } else {
      setStatus("fallback", "Локальные данные · GitHub API недоступен");
    }
  } catch {
    view.setProjects(PROJECTS);
    renderProjectIndex(indexContainer, PROJECTS);
    setStatus("fallback", "Локальные данные · GitHub API недоступен");
  }
}

syncGitHub();
