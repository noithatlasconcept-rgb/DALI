// Procedural WebGL2 Offset Halftone & Ink-Roller Harmonic Backdrop for DALI
export function initHeroCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return () => {};

  const vsSource = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const fsSource = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;

  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec2 u_res;
  uniform float u_isDark;

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    vec2 stageCenter = vec2(0.30 * aspect, 0.0);
    vec2 mPos = (u_mouse - 0.5) * vec2(aspect, 1.0);

    float dStage = length(p - stageCenter);
    float dMouse = length(p - mPos);

    // Subtle offset printing roller harmonic ripples
    float wave = sin(dStage * 18.0 - u_time * 0.7) * exp(-dStage * 1.45);
    float iso = abs(fract(wave * 3.0 + dStage * 3.6 - u_time * 0.04) - 0.5);
    float line = smoothstep(0.465, 0.496, iso) * smoothstep(1.3, 0.14, dStage);

    // Fine 45-degree offset screen micro-pattern near pointer
    vec2 rot = mat2(0.707, -0.707, 0.707, 0.707) * (p * 42.0);
    float dotGrid = smoothstep(0.32, 0.48, length(fract(rot) - 0.5));
    float screenMask = (1.0 - dotGrid) * exp(-dMouse * dMouse * 4.5);

    float stageGlow = exp(-dStage * dStage * 2.1);
    float mouseGlow = exp(-dMouse * dMouse * 2.8);

    // DALI Cupstock Paper White (light) & Press Charcoal (dark) with DALI Crimson Red
    vec3 lightBg = vec3(0.976, 0.973, 0.965);
    vec3 lightAccent = vec3(0.831, 0.133, 0.157);
    vec3 darkBg = vec3(0.071, 0.067, 0.063);
    vec3 darkAccent = vec3(0.933, 0.231, 0.255);

    vec3 baseCol = mix(lightBg, darkBg, u_isDark);
    vec3 daliRed = mix(lightAccent, darkAccent, u_isDark);

    vec3 col = baseCol;
    col = mix(col, daliRed, (mouseGlow * 0.07 + stageGlow * 0.065) * (u_isDark > 0.5 ? 1.65 : 0.95));
    col = mix(col, daliRed, line * (u_isDark > 0.5 ? 0.14 : 0.08));
    col = mix(col, daliRed, screenMask * (u_isDark > 0.5 ? 0.12 : 0.07));

    outColor = vec4(col, 1.0);
  }`;

  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const prog = gl.createProgram();
  if (!prog) return () => {};
  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    gl.deleteProgram(prog);
    return () => {};
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteProgram(prog);
    return () => {};
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, 'a_pos');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uIsDark = gl.getUniformLocation(prog, 'u_isDark');

  let mouseX = 0.7;
  let mouseY = 0.52;
  let targetX = 0.7;
  let targetY = 0.52;
  let rafId = 0;

  const resize = () => {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = (e.clientX - rect.left) / rect.width;
    targetY = 1.0 - (e.clientY - rect.top) / rect.height;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();

  const render = (now: number) => {
    resize();
    mouseX += (targetX - mouseX) * 0.08;
    mouseY += (targetY - mouseY) * 0.08;

    const isDark =
      document.documentElement.getAttribute('data-theme') !== 'light' ? 1.0 : 0.0;
    const t = prefersReduced ? 0.0 : (now - start) * 0.001;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uIsDark, isDark);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!prefersReduced) {
      rafId = requestAnimationFrame(render);
    }
  };

  rafId = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
  };
}
