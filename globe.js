import { buildSpherePoints, clampValue, mixSphereColor, moscowVector, projectPoint } from "./sphere.js";

const AUTO_SPIN = 0.24;
const TILT_LIMIT = 1.05;

export function initGlobe({ canvas, motion } = {}) {
  if (!canvas) return { destroy() {} };
  const context = canvas.getContext("2d");
  if (!context) return { destroy() {} };

  const points = buildSpherePoints();
  const marker = moscowVector();
  const pausedState = { value: Boolean(motion?.paused) };
  let width = 0;
  let height = 0;
  let radius = 0;
  let dpr = 1;
  let yaw = 0.55;
  let pitch = 0.34;
  let targetPitch = 0.34;
  let spin = AUTO_SPIN;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let lastMove = 0;
  let raf = 0;
  let running = false;
  let visible = false;
  let onScreen = true;
  let lastFrame = 0;
  let destroyed = false;
  let resizeObserver = null;
  let intersectionObserver = null;

  function drawOrbit(cx, cy, R, time) {
    context.save();
    context.translate(cx, cy);
    context.rotate(-0.38);
    context.strokeStyle = "rgba(185, 225, 255, 0.14)";
    context.lineWidth = 1;
    context.setLineDash([2, 7]);
    context.lineDashOffset = -time * 8;
    context.beginPath();
    context.ellipse(0, 0, R * 1.28, R * 0.38, 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    const angle = yaw * 0.55 + time * 0.22;
    const ox = Math.cos(angle) * R * 1.28;
    const oy = Math.sin(angle) * R * 0.38;
    const glow = context.createRadialGradient(ox, oy, 0, ox, oy, 14);
    glow.addColorStop(0, "rgba(165, 243, 252, 0.78)");
    glow.addColorStop(0.35, "rgba(34, 211, 238, 0.34)");
    glow.addColorStop(1, "rgba(34, 211, 238, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(ox, oy, 14, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(235, 250, 255, 0.92)";
    context.beginPath();
    context.arc(ox, oy, 1.8, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawMarker(cx, cy, R, time, cosY, sinY, cosP, sinP) {
    const point = projectPoint(marker, cosY, sinY, cosP, sinP);
    if (point.z < -0.12) return;
    const depth = clampValue((point.z + 1) * 0.5, 0, 1);
    const perspective = 0.9 + point.z * 0.11;
    const sx = cx + point.x * R * perspective;
    const sy = cy - point.y * R * perspective;
    const pulse = (Math.sin(time * 3.2) + 1) * 0.5;
    const scale = Math.max(0.85, R / 105);
    context.strokeStyle = `rgba(34, 211, 238, ${0.18 + depth * 0.55 * (1 - pulse * 0.5)})`;
    context.lineWidth = 1.2;
    context.beginPath();
    context.arc(sx, sy, (3.4 + pulse * 5.5) * scale, 0, Math.PI * 2);
    context.stroke();
    const glow = context.createRadialGradient(sx, sy, 0, sx, sy, 12);
    glow.addColorStop(0, `rgba(165, 243, 252, ${0.55 + depth * 0.35})`);
    glow.addColorStop(0.4, "rgba(34, 211, 238, 0.32)");
    glow.addColorStop(1, "rgba(34, 211, 238, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(sx, sy, 12, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(235, 250, 255, 0.96)";
    context.beginPath();
    context.arc(sx, sy, 2.1 * scale, 0, Math.PI * 2);
    context.fill();
  }

  function draw(now) {
    if (!width || !height || !radius) return;
    const time = now / 1000;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const R = radius;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    context.clearRect(0, 0, width, height);
    const halo = context.createRadialGradient(cx, cy, R * 0.15, cx, cy, R * 1.55);
    halo.addColorStop(0, "rgba(59, 47, 99, 0.42)");
    halo.addColorStop(0.55, "rgba(30, 78, 95, 0.18)");
    halo.addColorStop(1, "rgba(9, 11, 18, 0)");
    context.fillStyle = halo;
    context.beginPath();
    context.arc(cx, cy, R * 1.55, 0, Math.PI * 2);
    context.fill();

    drawOrbit(cx, cy, R, time);

    context.strokeStyle = "rgba(185, 225, 255, 0.11)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(cx, cy, R * 1.015, 0, Math.PI * 2);
    context.stroke();

    const projected = points.map((point) => projectPoint(point, cosY, sinY, cosP, sinP));
    projected.sort((a, b) => a.z - b.z);
    const sizeScale = clampValue(R / 105, 0.78, 1.35);

    for (const point of projected) {
      const depth = (point.z + 1) * 0.5;
      const perspective = 0.9 + point.z * 0.11;
      const sx = cx + point.x * R * perspective;
      const sy = cy - point.y * R * perspective;
      const dotRadius = (0.95 + depth * 1.45) * sizeScale;
      const alpha = 0.12 + Math.pow(depth, 1.45) * 0.82;
      const tone = 0.48 + point.x * 0.28 + (depth - 0.5) * 0.42;
      context.fillStyle = mixSphereColor(tone, alpha);
      context.beginPath();
      context.arc(sx, sy, dotRadius, 0, Math.PI * 2);
      context.fill();
      if (depth > 0.78) {
        context.fillStyle = `rgba(235, 248, 255, ${(depth - 0.78) * 0.85})`;
        context.beginPath();
        context.arc(sx, sy, dotRadius * 0.36, 0, Math.PI * 2);
        context.fill();
      }
    }

    drawMarker(cx, cy, R, time, cosY, sinY, cosP, sinP);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function frame(now) {
    raf = 0;
    if (!running || destroyed) return;
    const delta = Math.min(0.04, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    if (!dragging) {
      spin += (AUTO_SPIN - spin) * (1 - Math.exp(-delta * 2.4));
      yaw += spin * delta;
    }
    pitch += (targetPitch - pitch) * (1 - Math.exp(-delta * 9));
    draw(now);
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running || pausedState.value || !visible || !onScreen || destroyed) return;
    running = true;
    lastFrame = performance.now();
    raf = window.requestAnimationFrame(frame);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (nextWidth < 40 || nextHeight < 40) {
      visible = false;
      stop();
      return;
    }
    width = nextWidth;
    height = nextHeight;
    radius = Math.min(width, height) * 0.36;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    visible = true;
    draw(performance.now());
    start();
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    dragging = true;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    lastMove = performance.now();
    spin = 0;
    targetPitch = pitch;
    canvas.classList.add("is-dragging");
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      pointerId = null;
    }
    if (pausedState.value) draw(performance.now());
    else start();
  }

  function onPointerMove(event) {
    if (!dragging || (pointerId !== null && event.pointerId !== pointerId)) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.008, (now - lastMove) / 1000));
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    yaw += dx * 0.0065;
    targetPitch = clampValue(targetPitch + dy * 0.005, -TILT_LIMIT, TILT_LIMIT);
    spin = clampValue((dx * 0.0065) / dt, -5, 5);
    lastX = event.clientX;
    lastY = event.clientY;
    lastMove = now;
    if (pausedState.value) {
      pitch = targetPitch;
      draw(now);
    } else {
      start();
    }
  }

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    const activePointer = pointerId;
    pointerId = null;
    canvas.classList.remove("is-dragging");
    if (activePointer !== null && canvas.hasPointerCapture?.(activePointer)) {
      try {
        canvas.releasePointerCapture(activePointer);
      } catch {
        pointerId = null;
      }
    }
    if (pausedState.value) {
      pitch = targetPitch;
      draw(performance.now());
    } else {
      start();
    }
  }

  function onKeyDown(event) {
    const step = 0.18;
    if (event.key === "ArrowLeft") yaw -= step;
    else if (event.key === "ArrowRight") yaw += step;
    else if (event.key === "ArrowUp") targetPitch = clampValue(targetPitch - step, -TILT_LIMIT, TILT_LIMIT);
    else if (event.key === "ArrowDown") targetPitch = clampValue(targetPitch + step, -TILT_LIMIT, TILT_LIMIT);
    else return;
    event.preventDefault();
    if (pausedState.value) {
      pitch = targetPitch;
      draw(performance.now());
    } else {
      start();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) stop();
    else start();
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  canvas.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibilityChange);

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", resize, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    intersectionObserver = new IntersectionObserver((entries) => {
      onScreen = Boolean(entries[0]?.isIntersecting);
      if (onScreen && visible) start();
      else stop();
    }, { threshold: 0.05 });
    intersectionObserver.observe(canvas);
  }

  const unsubscribe = motion?.subscribe
    ? motion.subscribe((paused) => {
        pausedState.value = paused;
        if (paused) {
          stop();
          draw(performance.now());
        } else {
          start();
        }
      })
    : () => {};

  resize();

  return {
    destroy() {
      destroyed = true;
      stop();
      unsubscribe();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("lostpointercapture", endDrag);
      canvas.removeEventListener("keydown", onKeyDown);
    }
  };
}
