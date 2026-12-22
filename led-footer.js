const WORD = "CHUPUKA";
const GLYPHS = {
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"]
};

const GLYPH_COLS = 5;
const GLYPH_ROWS = 7;
const GAP_COLS = 1;
const TOTAL_COLS = WORD.length * GLYPH_COLS + (WORD.length - 1) * GAP_COLS;
const TOTAL_ROWS = GLYPH_ROWS;
const BASE_ALPHA = 0.22;
const REST_ENERGY = 0.004;

function buildCells() {
  const cells = [];
  let letterIndex = 0;
  for (const char of WORD) {
    const glyph = GLYPHS[char];
    for (let gy = 0; gy < GLYPH_ROWS; gy++) {
      for (let gx = 0; gx < GLYPH_COLS; gx++) {
        if (glyph[gy][gx] !== "1") continue;
        cells.push({
          col: letterIndex * (GLYPH_COLS + GAP_COLS) + gx,
          row: gy,
          x: 0,
          y: 0,
          energy: 0
        });
      }
    }
    letterIndex += 1;
  }
  return cells;
}

function makeGlowSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = 96;
  sprite.height = 96;
  const context = sprite.getContext("2d");
  if (!context) return null;

  const gradient = context.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "rgba(165, 243, 252, 0.85)");
  gradient.addColorStop(0.24, "rgba(139, 110, 255, 0.5)");
  gradient.addColorStop(0.55, "rgba(139, 110, 255, 0.14)");
  gradient.addColorStop(1, "rgba(139, 110, 255, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 96, 96);
  return sprite;
}

export function initLedFooter({ canvas }) {
  if (!canvas) return { destroy() {} };
  const context = canvas.getContext("2d");
  const stage = canvas.parentElement;

  if (!context || !stage) {
    stage?.classList.add("led-fallback");
    return { destroy() {} };
  }

  const cells = buildCells();
  const sprite = makeGlowSprite();
  const pointer = { x: -9999, y: -9999 };
  const target = { x: -9999, y: -9999 };

  let width = 0;
  let height = 0;
  let gap = 12;
  let dotRadius = 3.6;
  let radius = 100;
  let raf = 0;
  let last = 0;
  let running = false;
  let visible = true;
  let active = false;
  let ready = false;

  function layout() {
    const nextWidth = Math.floor(stage.clientWidth || canvas.clientWidth || 0);
    if (nextWidth < 80) return;

    const horizontalPad = Math.max(12, Math.min(26, nextWidth * 0.035));
    gap = Math.max(6, Math.min(17, (nextWidth - horizontalPad * 2) / (TOTAL_COLS - 1)));
    dotRadius = gap * 0.3;

    const verticalPad = gap * 1.6;
    const nextHeight = Math.ceil((TOTAL_ROWS - 1) * gap + verticalPad * 2);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(nextWidth * ratio);
    const pixelHeight = Math.round(nextHeight * ratio);

    width = nextWidth;
    height = nextHeight;
    canvas.style.height = `${nextHeight}px`;
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const matrixWidth = (TOTAL_COLS - 1) * gap;
    const matrixHeight = (TOTAL_ROWS - 1) * gap;
    const originX = (width - matrixWidth) / 2;
    const originY = (height - matrixHeight) / 2;

    cells.forEach((cell) => {
      cell.x = originX + cell.col * gap;
      cell.y = originY + cell.row * gap;
    });

    radius = Math.max(64, gap * 6.4);
    ready = true;
  }

  function updateEnergy(delta) {
    const rise = 1 - Math.exp(-delta * 18);
    const fall = 1 - Math.exp(-delta * 3.2);
    const follow = 1 - Math.exp(-delta * 20);

    if (active) {
      pointer.x += (target.x - pointer.x) * follow;
      pointer.y += (target.y - pointer.y) * follow;
    }

    let peak = 0;
    for (const cell of cells) {
      let wanted = 0;
      if (active) {
        const dx = cell.x - pointer.x;
        const dy = cell.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < radius) {
          const f = 1 - distance / radius;
          wanted = f * f * (3 - 2 * f);
        }
      }
      if (delta > 0) {
        cell.energy += (wanted - cell.energy) * (wanted > cell.energy ? rise : fall);
        if (cell.energy < REST_ENERGY && wanted === 0) cell.energy = 0;
      }
      if (cell.energy > peak) peak = cell.energy;
    }
    return peak;
  }

  function draw(delta) {
    if (!ready) return 0;
    context.clearRect(0, 0, width, height);
    const peak = updateEnergy(delta);

    if (sprite) {
      context.globalCompositeOperation = "lighter";
      for (const cell of cells) {
        if (cell.energy < 0.01) continue;
        const size = gap * (1.9 + cell.energy * 1.9);
        context.globalAlpha = Math.min(1, cell.energy * 0.8);
        context.drawImage(sprite, cell.x - size / 2, cell.y - size / 2, size, size);
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
    }

    for (const cell of cells) {
      const energy = cell.energy;
      const mix = Math.min(1, energy);
      const gradient = Math.min(1, (cell.col / (TOTAL_COLS - 1)) * 0.7 + (cell.row / (TOTAL_ROWS - 1)) * 0.3);
      const litR = 165 + (139 - 165) * gradient;
      const litG = 243 + (110 - 243) * gradient;
      const litB = 252 + (255 - 252) * gradient;
      const r = Math.round(140 + (litR - 140) * mix);
      const g = Math.round(150 + (litG - 150) * mix);
      const b = Math.round(180 + (litB - 180) * mix);
      const alpha = Math.min(1, BASE_ALPHA + mix * 0.76);
      const size = dotRadius * (0.82 + mix * 0.34);

      context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      context.beginPath();
      context.arc(cell.x, cell.y, size, 0, Math.PI * 2);
      context.fill();

      if (energy > 0.12) {
        context.fillStyle = `rgba(235, 250, 255, ${0.18 + energy * 0.42})`;
        context.beginPath();
        context.arc(cell.x - size * 0.26, cell.y - size * 0.28, size * 0.3, 0, Math.PI * 2);
        context.fill();
      }
    }
    return peak;
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    const delta = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
    last = now;
    const peak = draw(delta);
    if (active || peak > REST_ENERGY) {
      raf = window.requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  function start() {
    if (running || !visible || !ready) return;
    running = true;
    last = performance.now();
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function setPointer(event) {
    const rect = canvas.getBoundingClientRect();
    target.x = event.clientX - rect.left;
    target.y = event.clientY - rect.top;
    if (!active) {
      pointer.x = target.x;
      pointer.y = target.y;
    }
    active = true;
    if (!running) start();
  }

  function releasePointer() {
    active = false;
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stop();
    } else if (active) {
      start();
    }
  }

  function onResize() {
    layout();
    draw(0);
  }

  layout();
  draw(0);

  canvas.addEventListener("pointermove", setPointer, { passive: true });
  canvas.addEventListener("pointerdown", setPointer, { passive: true });
  canvas.addEventListener("pointerleave", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("pointerup", releasePointer);
  document.addEventListener("visibilitychange", onVisibilityChange);

  let resizeObserver = null;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", onResize, { passive: true });
  }

  let intersectionObserver = null;
  if ("IntersectionObserver" in window) {
    intersectionObserver = new IntersectionObserver((entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      if (visible) {
        if (active) start();
        else draw(0);
      } else {
        stop();
      }
    }, { threshold: 0.05 });
    intersectionObserver.observe(stage);
  }

  return {
    destroy() {
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      canvas.removeEventListener("pointermove", setPointer);
      canvas.removeEventListener("pointerdown", setPointer);
      canvas.removeEventListener("pointerleave", releasePointer);
      canvas.removeEventListener("pointercancel", releasePointer);
      canvas.removeEventListener("pointerup", releasePointer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
    }
  };
}