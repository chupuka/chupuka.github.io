const LAT_STEP = 15;
const LON_BASE = 36;
const VIOLET = [139, 110, 255];
const AZURE = [34, 211, 238];

export function buildSpherePoints() {
  const points = [];
  for (let latitude = -75; latitude <= 75; latitude += LAT_STEP) {
    const phi = (latitude * Math.PI) / 180;
    const count = Math.max(8, Math.round(LON_BASE * Math.cos(phi)));
    for (let index = 0; index < count; index++) {
      const theta = (index / count) * Math.PI * 2;
      points.push({
        x: Math.cos(phi) * Math.sin(theta),
        y: Math.sin(phi),
        z: Math.cos(phi) * Math.cos(theta)
      });
    }
  }
  return points;
}

export function moscowVector() {
  const latitude = (55.7558 * Math.PI) / 180;
  const longitude = (37.6173 * Math.PI) / 180;
  return {
    x: Math.cos(latitude) * Math.sin(longitude),
    y: Math.sin(latitude),
    z: Math.cos(latitude) * Math.cos(longitude)
  };
}

export function projectPoint(point, cosY, sinY, cosP, sinP) {
  const x = point.x * cosY + point.z * sinY;
  const z = -point.x * sinY + point.z * cosY;
  return {
    x,
    y: point.y * cosP - z * sinP,
    z: point.y * sinP + z * cosP
  };
}

export function mixSphereColor(t, alpha) {
  const clamped = Math.min(1, Math.max(0, t));
  const r = Math.round(VIOLET[0] + (AZURE[0] - VIOLET[0]) * clamped);
  const g = Math.round(VIOLET[1] + (AZURE[1] - VIOLET[1]) * clamped);
  const b = Math.round(VIOLET[2] + (AZURE[2] - VIOLET[2]) * clamped);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

export function clampValue(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
