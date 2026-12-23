// Interactive 3D Rotating Conical Double-PE Paper Cup Architectural Wireframe
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0;
  const targetSpeed = 0.008;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.018;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Conical paper cup rings from bottom recess to rolled top lip
  const cupRings = [
    { y: -0.92, r: 0.43, accent: false }, // Bottom recessed base
    { y: -0.82, r: 0.45, accent: false }, // Base crimp seal
    { y: -0.45, r: 0.52, accent: false }, // Lower body
    { y: 0.0, r: 0.6, accent: true },     // 6-color print wrap band center
    { y: 0.45, r: 0.67, accent: false },  // Upper body
    { y: 0.82, r: 0.74, accent: false },  // Pre-rim taper
    { y: 0.92, r: 0.79, accent: true },   // Rolled paper lip outer
    { y: 0.97, r: 0.76, accent: true },   // Rolled paper lip top
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(244, 242, 238, 0.24)'
      : 'rgba(24, 23, 22, 0.22)';
    const strokeAccent = isDark
      ? 'rgba(238, 59, 65, 0.88)'
      : 'rgba(212, 34, 40, 0.88)';

    const cx = w * 0.72;
    const cy = h * 0.48;
    const scaleY = Math.min(w, h) * 0.36;
    const scaleX = scaleY * 0.82;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 440);

    for (let i = 0; i < cupRings.length; i++) {
      const { y, r, accent } = cupRings[i];
      ctx.beginPath();
      ctx.strokeStyle = accent ? strokeAccent : strokeMain;
      const rx = r * scaleX;
      const ry = r * scaleX * 0.24;
      const py = cy - y * scaleY;
      ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const meridians = 14;
    for (let m = 0; m < meridians; m++) {
      const theta = angle + (m * Math.PI * 2) / meridians;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 4 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < cupRings.length; i++) {
        const { y, r } = cupRings[i];
        const px = cx + cosT * r * scaleX;
        const py = cy - y * scaleY + sinT * r * scaleX * 0.24;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
