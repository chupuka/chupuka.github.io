const VERTEX_SOURCE = `#version 300 es
in vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SOURCE = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_weather;
uniform float u_wet;
uniform float u_night;

out vec4 outColor;

float smooth01(float value) {
  float v = clamp(value, 0.0, 1.0);
  return v * v * (3.0 - 2.0 * v);
}

uint xorshift(uint state) {
  state ^= state << 13u;
  state ^= state >> 17u;
  state ^= state << 5u;
  return state;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float u = uv.x;
  float v = 1.0 - uv.y;
  float t = u_time * 0.14;

  float wx = u + 0.16 * sin(v * 9.42 + t * 1.9) + 0.10 * sin((u + v) * 16.0 - t * 1.3);
  float wy = v + 0.16 * cos(u * 8.17 - t * 1.6) + 0.10 * sin((u - v) * 12.0 + t * 1.1);

  float f1 = sin(wx * 12.57 + t * 2.3 + 1.7 * sin(wy * 9.42 - t * 1.4));
  float f2 = sin(wy * 10.68 - t * 1.9 + 1.7 * cos(wx * 8.17 + t * 1.2));

  float i1 = pow(smooth01(0.5 + 0.5 * f1), 1.4);
  float i2 = pow(smooth01(0.5 + 0.5 * f2), 1.4);

  vec3 deep = vec3(9.0, 11.0, 18.0) / 255.0;
  vec3 bottom = vec3(15.0, 17.0, 30.0) / 255.0;
  vec3 indigo = vec3(59.0, 47.0, 99.0) / 255.0;
  vec3 azure = vec3(30.0, 78.0, 95.0) / 255.0;

  float snow = step(70.5, u_weather) * (1.0 - step(86.5, u_weather));
  float storm = step(94.5, u_weather);
  float cold = clamp(max(u_wet, u_night), 0.0, 1.0);

  vec3 primary = mix(indigo, azure, cold * 0.86);
  vec3 secondary = mix(azure, indigo, cold * 0.16);
  secondary = mix(secondary, vec3(170.0, 225.0, 245.0) / 255.0, snow * 0.10 * u_wet + storm * 0.08 * u_wet);
  float primaryWeight = mix(0.32, 0.22, cold);
  float secondaryWeight = mix(0.18, 0.38, cold);

  vec3 col = mix(deep, bottom, v);
  col = mix(col, primary, i1 * primaryWeight);
  col = mix(col, secondary, i2 * secondaryWeight);
  col = mix(col, azure, i1 * cold * 0.08);

  float dist = length(vec2((u - 0.5) * 1.6, v - 0.5));
  float shade = 1.0 - 0.45 * smooth01((dist - 0.42) / 0.65);
  col *= shade;

  uvec2 cell = uvec2(gl_FragCoord.xy) & 127u;
  uint state = xorshift((cell.x * 0x9E3779B9u) ^ (cell.y * 0x85EBCA6Bu) ^ 0x2545F491u);
  state = xorshift(state);
  float grain = ((state % 100u) < 55u) ? (235.0 / 255.0) : (16.0 / 255.0);
  col = mix(col, vec3(grain), 11.0 / 255.0);

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Не удалось создать шейдер");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || "Ошибка компиляции шейдера";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
  const program = gl.createProgram();
  if (!program) throw new Error("Не удалось создать программу");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || "Ошибка сборки программы";
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

export function initShader({ canvas, motion }) {
  if (!canvas) return { destroy() {}, setAtmosphere() {} };

  const useFallback = () => {
    canvas.hidden = true;
    document.documentElement.classList.add("no-webgl");
    return { destroy() {}, setAtmosphere() {} };
  };

  let gl = null;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power"
    });
  } catch {
    gl = null;
  }

  if (!gl) return useFallback();

  let program = null;
  let buffer = null;
  let vertexArray = null;
  let positionLocation = -1;
  let uniforms = { resolution: null, time: null, weather: null, wet: null, night: null };
  let raf = 0;
  let running = false;
  let visible = !document.hidden;
  let last = 0;
  let elapsed = 12;
  let resizeObserver = null;
  let targetWeather = 0;
  let targetWet = 0;
  let targetNight = 0;
  let weather = 0;
  let wet = 0;
  let night = 0;

  function setup() {
    program = createProgram(gl);
    gl.useProgram(program);
    vertexArray = gl.createVertexArray();
    gl.bindVertexArray(vertexArray);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    uniforms = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      weather: gl.getUniformLocation(program, "u_weather"),
      wet: gl.getUniformLocation(program, "u_wet"),
      night: gl.getUniformLocation(program, "u_night")
    };
  }

  function resize() {
    const ratio = Math.max(1, window.devicePixelRatio || 1);
    const cssWidth = canvas.clientWidth || window.innerWidth;
    const cssHeight = canvas.clientHeight || window.innerHeight;
    const pixelWidth = Math.max(1, Math.round(cssWidth * ratio));
    const pixelHeight = Math.max(1, Math.round(cssHeight * ratio));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    gl.viewport(0, 0, pixelWidth, pixelHeight);
  }

  function draw(time) {
    if (!gl || !program) return;
    gl.useProgram(program);
    gl.bindVertexArray(vertexArray);
    if (uniforms.resolution) gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    if (uniforms.time) gl.uniform1f(uniforms.time, time);
    if (uniforms.weather) gl.uniform1f(uniforms.weather, weather);
    if (uniforms.wet) gl.uniform1f(uniforms.wet, wet);
    if (uniforms.night) gl.uniform1f(uniforms.night, night);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    const delta = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    elapsed += delta;
    const ease = 1 - Math.exp(-delta * 1.8);
    weather = targetWeather;
    wet += (targetWet - wet) * ease;
    night += (targetNight - night) * ease;
    draw(elapsed);
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running || motion.paused || !visible) return;
    running = true;
    last = performance.now();
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  function isWetCode(code) {
    if (!Number.isFinite(code)) return false;
    if (code >= 45 && code <= 48) return true;
    if (code >= 51 && code <= 67) return true;
    if (code >= 71 && code <= 77) return true;
    if (code >= 80 && code <= 86) return true;
    return code >= 95;
  }

  function setAtmosphere(state = {}) {
    if (Number.isFinite(state.weatherCode)) {
      targetWeather = state.weatherCode;
      targetWet = isWetCode(state.weatherCode) ? 1 : 0;
    }
    if (typeof state.isDay === "boolean") targetNight = state.isDay ? 0 : 1;
    if (motion.paused) {
      weather = targetWeather;
      wet = targetWet;
      night = targetNight;
      draw(elapsed);
    }
  }

  function onResize() {
    resize();
    draw(elapsed);
  }

  function onVisibilityChange() {
    visible = !document.hidden;
    if (visible) {
      if (motion.paused) draw(elapsed);
      else start();
    } else {
      stop();
    }
  }

  try {
    setup();
    resize();
  } catch {
    return useFallback();
  }

  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);
  }

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    stop();
  });

  canvas.addEventListener("webglcontextrestored", () => {
    try {
      setup();
      resize();
      draw(elapsed);
      start();
    } catch {
      stop();
    }
  });

  const unsubscribe = motion.subscribe((paused) => {
    if (paused) {
      stop();
      weather = targetWeather;
      wet = targetWet;
      night = targetNight;
      draw(elapsed);
    } else {
      start();
    }
  });

  draw(elapsed);

  return {
    setAtmosphere,
    destroy() {
      stop();
      unsubscribe();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };
}
