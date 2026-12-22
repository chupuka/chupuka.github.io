const WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=55.7558&longitude=37.6173&current=temperature_2m,weather_code";
const REFRESH_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

const hourFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Moscow",
  hour: "2-digit",
  hourCycle: "h23"
});

export function weatherLabel(code) {
  if (!Number.isFinite(code)) return "погода…";
  if (code === 0) return "Ясно";
  if (code >= 1 && code <= 2) return "Малооблачно";
  if (code === 3) return "Облачно";
  if (code === 45 || code === 48) return "Туман";
  if (code >= 51 && code <= 57) return "Морось";
  if (code >= 61 && code <= 67) return "Дождь";
  if (code >= 71 && code <= 77) return "Снег";
  if (code >= 80 && code <= 82) return "Ливень";
  if (code === 85 || code === 86) return "Снегопад";
  if (code >= 95) return "Гроза";
  return "Облачно";
}

function formatTemperature(value) {
  if (!Number.isFinite(value)) return "—°";
  const rounded = Math.round(value);
  if (rounded > 0) return `+${rounded}°`;
  if (rounded < 0) return `−${Math.abs(rounded)}°`;
  return "0°";
}

function isDaytime(date) {
  const hour = Number(hourFormatter.format(date));
  return hour >= 6 && hour < 20;
}

export function initTelemetry({ root, onChange } = {}) {
  if (!root) return { destroy() {} };

  const timeElement = root.querySelector("[data-telemetry-time]");
  const weatherElement = root.querySelector("[data-telemetry-weather]");
  let weatherCode = null;
  let temperature = null;
  let dayState = null;
  let destroyed = false;
  let clockTimer = 0;
  let refreshTimer = 0;
  let controller = null;

  function notify() {
    if (destroyed) return;
    onChange?.({
      weatherCode,
      temperature,
      label: weatherLabel(weatherCode),
      isDay: dayState
    });
  }

  function renderWeather() {
    if (!weatherElement) return;
    if (weatherCode === null || temperature === null) {
      weatherElement.textContent = "погода…";
      return;
    }
    weatherElement.textContent = `${formatTemperature(temperature)} · ${weatherLabel(weatherCode)}`;
  }

  function tick() {
    const now = new Date();
    if (timeElement) timeElement.textContent = `MSK ${timeFormatter.format(now)}`;
    const nextDay = isDaytime(now);
    if (nextDay !== dayState) {
      dayState = nextDay;
      notify();
    }
  }

  async function loadWeather() {
    if (destroyed) return;
    controller?.abort();
    const activeController = new AbortController();
    controller = activeController;
    const timeout = window.setTimeout(() => activeController.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(WEATHER_URL, {
        signal: activeController.signal,
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("weather");
      const payload = await response.json();
      const current = payload?.current;
      const nextTemperature = Number(current?.temperature_2m);
      const nextCode = Number(current?.weather_code);
      if (!Number.isFinite(nextTemperature) || !Number.isFinite(nextCode)) throw new Error("weather");
      weatherCode = nextCode;
      temperature = nextTemperature;
      root.dataset.state = "live";
      renderWeather();
      notify();
    } catch {
      if (!destroyed && weatherCode === null) {
        root.dataset.state = "fallback";
        if (weatherElement) weatherElement.textContent = "погода н/д";
      }
    } finally {
      window.clearTimeout(timeout);
    }
  }

  root.dataset.state = "loading";
  renderWeather();
  tick();
  loadWeather();
  clockTimer = window.setInterval(tick, 1000);
  refreshTimer = window.setInterval(loadWeather, REFRESH_MS);

  return {
    destroy() {
      destroyed = true;
      controller?.abort();
      window.clearInterval(clockTimer);
      window.clearInterval(refreshTimer);
    }
  };
}
