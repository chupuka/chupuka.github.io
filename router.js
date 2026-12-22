const DEFAULT_ROUTE = "index";
const TITLES = {
  index: "chupuka — индекс",
  projects: "chupuka — проекты",
  about: "chupuka — о себе"
};

export function parseRoute(hash) {
  const clean = String(hash || "").replace(/^#\/?/, "").replace(/\/+$/, "");
  if (clean === "projects") return "projects";
  if (clean === "about") return "about";
  return DEFAULT_ROUTE;
}

export function createRouter({ views, links, onChange }) {
  let current = null;

  function apply(route) {
    if (route === current) return;
    const previous = current;
    current = route;
    views.forEach((view) => {
      view.hidden = view.dataset.view !== route;
    });
    links.forEach((link) => {
      const target = parseRoute(link.getAttribute("href"));
      if (target === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.title = TITLES[route] || TITLES[DEFAULT_ROUTE];
    if (previous !== null) window.scrollTo(0, 0);
    onChange?.(route);
  }

  function resolve() {
    const route = parseRoute(window.location.hash);
    const normalized = route === DEFAULT_ROUTE ? "#/" : `#/${route}`;
    if (window.location.hash !== normalized) {
      history.replaceState(null, "", normalized);
    }
    apply(route);
  }

  window.addEventListener("hashchange", resolve);
  resolve();

  return {
    get current() {
      return current;
    },
    resolve
  };
}