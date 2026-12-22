import { PROFILE } from "./data.js";

const REPO_PREFIX = "https://github.com/chupuka/";

function readCache() {
  try {
    const raw = sessionStorage.getItem(PROFILE.cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || typeof parsed.savedAt !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(repos) {
  try {
    sessionStorage.setItem(PROFILE.cacheKey, JSON.stringify({ savedAt: Date.now(), repos }));
  } catch {
    return;
  }
}

function isFresh(entry) {
  return Boolean(entry) && Date.now() - entry.savedAt < PROFILE.cacheTtl;
}

async function requestRepos(signal) {
  const response = await fetch(PROFILE.apiUrl, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`GitHub API ответил ${response.status}`);
  }
  const payload = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("GitHub API вернул неожиданный формат");
  }
  return payload;
}

export async function loadGitHubRepos() {
  const cached = readCache();
  if (isFresh(cached)) {
    return { repos: cached.repos, source: "cache", savedAt: cached.savedAt, error: null };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const repos = await requestRepos(controller.signal);
    writeCache(repos);
    return { repos, source: "api", savedAt: Date.now(), error: null };
  } catch (error) {
    if (cached) {
      return { repos: cached.repos, source: "cache", savedAt: cached.savedAt, error: error.message };
    }
    return { repos: [], source: "local", savedAt: null, error: error.message };
  } finally {
    window.clearTimeout(timeout);
  }
}

function safeRepoUrl(url, fallback) {
  if (typeof url === "string" && url.startsWith(REPO_PREFIX)) return url;
  return fallback;
}

export function mergeProjects(projects, repos) {
  const byName = new Map(repos.map((repo) => [repo.name, repo]));

  return projects.map((project) => {
    const remote = byName.get(project.repo);
    if (!remote) {
      return { ...project, available: project.available ?? false, source: "local" };
    }

    const remoteDescription = typeof remote.description === "string" ? remote.description.trim() : "";
    const stars = Number.isFinite(remote.stargazers_count) ? remote.stargazers_count : project.stars;
    const url = safeRepoUrl(remote.html_url, project.url);

    return {
      ...project,
      description: project.description || remoteDescription,
      url,
      stars,
      updatedAt: remote.pushed_at || remote.updated_at || project.updatedAt,
      language: remote.language || project.language,
      available: Boolean(url),
      inDevelopment: false,
      source: "api"
    };
  });
}
