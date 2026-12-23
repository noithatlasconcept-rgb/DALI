// Interactive 3D Rotating 50mm Beryllium Acoustic Driver Wireframe
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0.4;
  const targetSpeed = 0.007;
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
    hoverBoost = 0.016;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Concentric transducer diaphragm, voice-coil, magnet ring, and acoustic housing cross-sections
  const driverLayers = [
    { z: -0.52, r: 0.34, accent: false }, // Rear neodymium magnet housing
    { z: -0.34, r: 0.44, accent: false }, // Voice coil former
    { z: -0.14, r: 0.68, accent: false }, // Rear damped chamber
    { z: 0.0, r: 0.84, accent: true },    // Beryllium diaphragm surround
    { z: 0.14, r: 0.56, accent: true },   // Beryllium dome inflection
    { z: 0.24, r: 0.28, accent: true },   // Center acoustic phase dome
    { z: 0.36, r: 0.88, accent: false },  // Machined aluminum baffle lip
    { z: 0.52, r: 0.78, accent: false },  // Ear cushion acoustic seal
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(232, 238, 247, 0.24)'
      : 'rgba(17, 21, 28, 0.2)';
    const strokeAccent = isDark
      ? 'rgba(92, 142, 242, 0.85)'
      : 'rgba(36, 75, 138, 0.85)';

    const cx = w * 0.7;
    const cy = h * 0.46;
    const radius = Math.min(w, h) * 0.38;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    const tiltX = 0.55;
    const cosY = Math.cos(angle);
    const sinY = Math.sin(angle);
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);

    const project = (x: number, y: number, z: number) => {
      // Rotate around Y then tilt around X
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;
      const ry = y * cosX - rz * sinX;
      return {
        px: cx + rx * radius,
        py: cy + ry * radius,
      };
    };

    ctx.lineWidth = Math.max(1.2, w / 460);

    // Draw concentric acoustic driver rings
    const segments = 48;
    for (let i = 0; i < driverLayers.length; i++) {
      const layer = driverLayers[i];
      ctx.beginPath();
      ctx.strokeStyle = layer.accent ? strokeAccent : strokeMain;
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        const pt = project(
          Math.cos(theta) * layer.r,
          Math.sin(theta) * layer.r,
          layer.z
        );
        if (s === 0) ctx.moveTo(pt.px, pt.py);
        else ctx.lineTo(pt.px, pt.py);
      }
      ctx.stroke();
    }

    // Draw radial structural struts connecting baffle to diaphragm & magnet
    const spokes = 12;
    for (let m = 0; m < spokes; m++) {
      const theta = (m / spokes) * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 3 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < driverLayers.length; i++) {
        const layer = driverLayers[i];
        const pt = project(c * layer.r, s * layer.r, layer.z);
        if (i === 0) ctx.moveTo(pt.px, pt.py);
        else ctx.lineTo(pt.px, pt.py);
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
