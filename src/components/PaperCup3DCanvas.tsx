import { useEffect, useRef, useState } from 'react';

export type CupStyleId = 'dali-crimson' | 'studio-white' | 'kraft-eco' | 'obsidian-gold';
export type CupSizeId = '9oz' | '12oz' | '14oz' | '16oz' | '22oz';
export type LidTypeId = 'none' | 'flat' | 'dome' | 'hot';

interface PaperCup3DCanvasProps {
  cupStyle: CupStyleId;
  cupSize: CupSizeId;
  lidType: LidTypeId;
  brandTitle: string;
  brandTagline: string;
  logoSrc: string;
  showSixColorBadge?: boolean;
  interactive?: boolean;
  height?: number;
}

const SIZE_GEOMETRY: Record<
  CupSizeId,
  { topR: number; botR: number; h: number }
> = {
  '9oz': { topR: 0.34, botR: 0.245, h: 0.56 },
  '12oz': { topR: 0.355, botR: 0.25, h: 0.63 },
  '14oz': { topR: 0.365, botR: 0.25, h: 0.68 },
  '16oz': { topR: 0.37, botR: 0.25, h: 0.72 },
  '22oz': { topR: 0.38, botR: 0.245, h: 0.78 },
};

const STYLE_PALETTE: Record<
  CupStyleId,
  {
    base: string;
    rim: string;
    patternA: string;
    patternB: string;
    patternC: string;
    textMain: string;
    textSub: string;
    bandBg: string;
    kraftGrain?: boolean;
  }
> = {
  'dali-crimson': {
    base: '#fbfaf7',
    rim: '#f2f0eb',
    patternA: '#d42228',
    patternB: '#f59e0b',
    patternC: '#0891b2',
    textMain: '#181716',
    textSub: '#57534e',
    bandBg: '#d42228',
  },
  'studio-white': {
    base: '#ffffff',
    rim: '#f5f5f4',
    patternA: '#d42228',
    patternB: '#0ea5e9',
    patternC: '#facc15',
    textMain: '#181716',
    textSub: '#52525b',
    bandBg: '#181716',
  },
  'kraft-eco': {
    base: '#c69c6d',
    rim: '#b88b5a',
    patternA: '#991b1b',
    patternB: '#292524',
    patternC: '#fef3c7',
    textMain: '#1c1917',
    textSub: '#44403c',
    bandBg: '#292524',
    kraftGrain: true,
  },
  'obsidian-gold': {
    base: '#1b1a19',
    rim: '#262523',
    patternA: '#d42228',
    patternB: '#eab308',
    patternC: '#f8fafc',
    textMain: '#faf8f5',
    textSub: '#d6d3d1',
    bandBg: '#d42228',
  },
};

export default function PaperCup3DCanvas({
  cupStyle,
  cupSize,
  lidType,
  brandTitle,
  brandTagline,
  logoSrc,
  interactive = true,
  height = 460,
}: PaperCup3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<HTMLCanvasElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const rotRef = useRef<number>(0);
  const targetRotRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);
  const [logoReadyTick, setLogoReadyTick] = useState(0);

  // Load logo image whenever logoSrc changes
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      logoImgRef.current = img;
      setLogoReadyTick((n) => n + 1);
    };
    img.onerror = () => {
      logoImgRef.current = null;
      setLogoReadyTick((n) => n + 1);
    };
    img.src = logoSrc;
  }, [logoSrc]);

  // Build flat 6-color offset print wrap texture on offscreen canvas
  useEffect(() => {
    const texW = 1200;
    const texH = 680;
    let tex = textureRef.current;
    if (!tex) {
      tex = document.createElement('canvas');
      tex.width = texW;
      tex.height = texH;
      textureRef.current = tex;
    }
    const ctx = tex.getContext('2d');
    if (!ctx) return;

    const pal = STYLE_PALETTE[cupStyle];
    ctx.clearRect(0, 0, texW, texH);

    // Base paper stock fill
    ctx.fillStyle = pal.base;
    ctx.fillRect(0, 0, texW, texH);

    // Kraft fiber speckle texture if eco kraft
    if (pal.kraftGrain) {
      for (let i = 0; i < 1800; i++) {
        const fx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const fy = (Math.sin(i * 78.233) * 43758.5453) % 1;
        const px = Math.abs(fx) * texW;
        const py = Math.abs(fy) * texH;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(68, 42, 18, 0.12)' : 'rgba(255, 245, 230, 0.1)';
        ctx.fillRect(px, py, 2.5, 1.2);
      }
    }

    // 6-color offset full-bleed graphic wave bands (bottom & upper accent)
    if (cupStyle === 'dali-crimson') {
      // Sweeping DALI ribbon gradient arc wrapping the full 360 cylinder
      const grad = ctx.createLinearGradient(0, texH * 0.62, texW, texH);
      grad.addColorStop(0, '#c81d22');
      grad.addColorStop(0.45, '#e6332a');
      grad.addColorStop(0.75, '#f59e0b');
      grad.addColorStop(1, '#c81d22');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, texH * 0.72);
      ctx.bezierCurveTo(
        texW * 0.25,
        texH * 0.62,
        texW * 0.55,
        texH * 0.84,
        texW,
        texH * 0.72
      );
      ctx.lineTo(texW, texH);
      ctx.lineTo(0, texH);
      ctx.closePath();
      ctx.fill();

      // Secondary translucent cyan/gold spot offset wave
      ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, texH * 0.78);
      ctx.bezierCurveTo(
        texW * 0.35,
        texH * 0.9,
        texW * 0.7,
        texH * 0.66,
        texW,
        texH * 0.78
      );
      ctx.lineTo(texW, texH);
      ctx.lineTo(0, texH);
      ctx.closePath();
      ctx.fill();

      // Fine top offset registration hairline
      ctx.fillStyle = '#d42228';
      ctx.fillRect(0, 0, texW, 18);
    } else if (cupStyle === 'studio-white') {
      // Minimalist geometric CMYK + Pantone stripes along base
      const colors = ['#00a3e0', '#e6007e', '#ffdd00', '#181716', '#d42228', '#d9a441'];
      const stripeW = texW / colors.length;
      colors.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(idx * stripeW, texH - 54, stripeW + 1, 54);
      });
      // Subtle geometric diagonal lines
      ctx.strokeStyle = 'rgba(212, 34, 40, 0.12)';
      ctx.lineWidth = 2;
      for (let x = -texH; x < texW + texH; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + texH * 0.4, texH - 54);
        ctx.stroke();
      }
    } else if (cupStyle === 'kraft-eco') {
      // Botanical crimson & espresso print band
      ctx.fillStyle = 'rgba(41, 37, 36, 0.9)';
      ctx.fillRect(0, texH - 96, texW, 96);
      ctx.fillStyle = '#d42228';
      ctx.fillRect(0, texH - 104, texW, 8);
    } else {
      // Obsidian matte + metallic gold foil + DALI crimson ribbon
      const goldGrad = ctx.createLinearGradient(0, texH * 0.7, texW, texH * 0.9);
      goldGrad.addColorStop(0, '#a16207');
      goldGrad.addColorStop(0.5, '#facc15');
      goldGrad.addColorStop(1, '#a16207');
      ctx.fillStyle = goldGrad;
      ctx.fillRect(0, texH - 18, texW, 18);
      ctx.fillStyle = '#d42228';
      ctx.fillRect(0, texH - 76, texW, 52);
    }

    // Center front emblem (x = texW * 0.5) & back technical print spec mark (x = 0 / texW)
    const centerX = texW * 0.5;

    // Circular badge holding the user's attached DALI logo or uploaded logo cleanly
    const img = logoImgRef.current;
    if (img) {
      const radius = 112;
      const logoY = texH * 0.34;
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, logoY, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.clip();
      // Slightly scale inside circle to cleanly trim any dark outer edge of the circular attachment
      const drawSize = radius * 2.12;
      ctx.drawImage(
        img,
        centerX - drawSize / 2,
        logoY - drawSize / 2,
        drawSize,
        drawSize
      );
      ctx.restore();

      // Subtle hairline ring around medallion
      ctx.beginPath();
      ctx.arc(centerX, logoY, radius, 0, Math.PI * 2);
      ctx.strokeStyle =
        cupStyle === 'obsidian-gold'
          ? 'rgba(250, 204, 21, 0.7)'
          : 'rgba(24, 23, 22, 0.14)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Custom Brand Title & Tagline below medallion
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.textMain;
    ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(brandTitle || 'DALI', centerX, texH * 0.59);

    ctx.fillStyle = pal.textSub;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      brandTagline || 'Đựng vị ngon - Giữ chất riêng',
      centerX,
      texH * 0.65
    );

    // Back-of-cup 6-color offset quality stamp (visible when user rotates cup 180 deg!)
    const drawBackInfo = (bx: number) => {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.textMain;
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('IN OFFSET 6 MÀU · DALI', bx, texH * 0.33);

      ctx.fillStyle = pal.textSub;
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText('CMYK + 2 SPOT PANTONE · 300 DPI', bx, texH * 0.39);
      ctx.fillText('SOY INK FOOD-GRADE · 2PE 280GSM', bx, texH * 0.44);

      // 6 color registration swatches on back of cup
      const swatches = ['#00A3E0', '#E6007E', '#FFDD00', '#181716', '#D42228', '#EAB308'];
      const swSize = 24;
      const gap = 10;
      const totalW = swatches.length * swSize + (swatches.length - 1) * gap;
      swatches.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(bx - totalW / 2 + i * (swSize + gap), texH * 0.5, swSize, swSize);
      });

      ctx.fillStyle = pal.textSub;
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('125 Mai Đăng Chơn, Ngũ Hành Sơn, Đà Nẵng', bx, texH * 0.6);
      ctx.restore();
    };
    drawBackInfo(0);
    drawBackInfo(texW);
  }, [cupStyle, brandTitle, brandTagline, logoReadyTick]);

  // Continuous 3D cylindrical projection render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    let rafId = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || 420;
      const ch = canvas.clientHeight || height;
      const w = Math.floor(cw * dpr);
      const h = Math.floor(ch * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      // Gentle idle sway when not dragging
      if (!draggingRef.current && !prefersReduced) {
        rotRef.current += (targetRotRef.current - rotRef.current) * 0.1;
      } else {
        rotRef.current += (targetRotRef.current - rotRef.current) * 0.24;
      }

      ctx.clearRect(0, 0, w, h);

      const geom = SIZE_GEOMETRY[cupSize];
      const pal = STYLE_PALETTE[cupStyle];
      const cx = w * 0.5;
      const cupH = h * geom.h;
      const topR = Math.min(w, h) * geom.topR;
      const botR = Math.min(w, h) * geom.botR;
      const topY = h * 0.5 - cupH * 0.45 + (lidType === 'dome' ? h * 0.06 : h * 0.02);
      const botY = topY + cupH;
      const perspTop = topR * 0.17;
      const perspBot = botR * 0.19;

      // Ground soft contact shadow
      const shadowGrad = ctx.createRadialGradient(
        cx,
        botY + perspBot * 0.65,
        botR * 0.15,
        cx,
        botY + perspBot * 0.65,
        botR * 1.35
      );
      shadowGrad.addColorStop(0, 'rgba(20, 18, 16, 0.34)');
      shadowGrad.addColorStop(0.55, 'rgba(20, 18, 16, 0.12)');
      shadowGrad.addColorStop(1, 'rgba(20, 18, 16, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        botY + perspBot * 0.65,
        botR * 1.35,
        perspBot * 1.15,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Clip path of the conical cup silhouette
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - topR, topY);
      ctx.ellipse(cx, topY, topR, perspTop, 0, Math.PI, 0, true);
      ctx.lineTo(cx + botR, botY);
      ctx.ellipse(cx, botY, botR, perspBot, 0, 0, Math.PI, false);
      ctx.closePath();
      ctx.clip();

      // Cylindrical vertical slice mapping from offscreen 6-color print texture
      const tex = textureRef.current;
      if (tex) {
        const slices = 96;
        const texW = tex.width;
        const texH = tex.height;
        const rotAngle = rotRef.current;

        for (let i = 0; i < slices; i++) {
          const t0 = i / slices;
          const t1 = (i + 1) / slices;
          // Angle across front hemisphere [-PI/2, PI/2]
          const a0 = -Math.PI * 0.5 + t0 * Math.PI;
          const a1 = -Math.PI * 0.5 + t1 * Math.PI;

          const xTop0 = cx + Math.sin(a0) * topR;
          const xTop1 = cx + Math.sin(a1) * topR;
          const xBot0 = cx + Math.sin(a0) * botR;
          const xBot1 = cx + Math.sin(a1) * botR;

          const yTop = topY + Math.cos(a0) * perspTop;
          const yBot = botY + Math.cos(a0) * perspBot;

          // Normalize texture U coordinate around full 2*PI circumference
          let u = (0.5 + (a0 + rotAngle) / (Math.PI * 2)) % 1;
          if (u < 0) u += 1;
          const sx = u * texW;
          const sw = Math.max(2, (texW / (slices * 2)) * 1.35);

          const dx = Math.min(xTop0, xBot0);
          const dw = Math.max(xTop1, xBot1) - dx + 1.2;

          // Tapered transform for vertical slice
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(xTop0 - 0.6, yTop - 2);
          ctx.lineTo(xTop1 + 0.8, yTop - 2);
          ctx.lineTo(xBot1 + 0.8, yBot + 4);
          ctx.lineTo(xBot0 - 0.6, yBot + 4);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(tex, sx, 0, sw, texH, dx, yTop, dw, yBot - yTop);
          ctx.restore();
        }
      }

      // Realistic cylindrical studio lighting (left soft key highlight + right shadow falloff)
      const lightGrad = ctx.createLinearGradient(cx - topR, topY, cx + topR, topY);
      lightGrad.addColorStop(0, 'rgba(18, 16, 15, 0.28)');
      lightGrad.addColorStop(0.16, 'rgba(255, 255, 255, 0.14)');
      lightGrad.addColorStop(0.32, 'rgba(255, 255, 255, 0.22)');
      lightGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
      lightGrad.addColorStop(0.84, 'rgba(18, 16, 15, 0.18)');
      lightGrad.addColorStop(1, 'rgba(18, 16, 15, 0.36)');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(cx - topR - 4, topY - perspTop, topR * 2 + 8, cupH + perspBot * 3);

      // Subtle shadow beneath rolled paper rim
      const rimShadow = ctx.createLinearGradient(0, topY + perspTop * 0.4, 0, topY + perspTop * 2.4);
      rimShadow.addColorStop(0, 'rgba(18, 16, 15, 0.22)');
      rimShadow.addColorStop(1, 'rgba(18, 16, 15, 0)');
      ctx.fillStyle = rimShadow;
      ctx.fillRect(cx - topR, topY, topR * 2, perspTop * 2.4);

      ctx.restore();

      // Inner cup depth opening (visible when lid is 'none')
      if (lidType === 'none') {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, topY, topR * 0.96, perspTop * 0.88, 0, 0, Math.PI * 2);
        const insideGrad = ctx.createLinearGradient(cx - topR, topY, cx + topR, topY);
        insideGrad.addColorStop(0, '#c9c4bc');
        insideGrad.addColorStop(0.45, '#e8e4dc');
        insideGrad.addColorStop(1, '#b8b2a8');
        ctx.fillStyle = insideGrad;
        ctx.fill();
        ctx.restore();
      }

      // Rolled white/matching paper rim lip
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, topY, topR * 1.025, perspTop * 1.08, 0, 0, Math.PI * 2);
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = Math.max(6, topR * 0.085);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, topY, topR * 1.025, perspTop * 1.08, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(24, 23, 22, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Optional lids: PET Flat, PET Dome (Nắp cầu), or Hot Sip Lid
      if (lidType === 'flat') {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, topY - 4, topR * 1.06, perspTop * 1.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Straw cross slot
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 10, topY - 4);
        ctx.lineTo(cx + 10, topY - 4);
        ctx.moveTo(cx, topY - 9);
        ctx.lineTo(cx, topY + 1);
        ctx.stroke();
        ctx.restore();
      } else if (lidType === 'dome') {
        ctx.save();
        const domeH = topR * 0.58;
        const domeGrad = ctx.createRadialGradient(
          cx - topR * 0.3,
          topY - domeH * 0.55,
          topR * 0.08,
          cx,
          topY - domeH * 0.2,
          topR * 1.15
        );
        domeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        domeGrad.addColorStop(0.55, 'rgba(226, 232, 240, 0.36)');
        domeGrad.addColorStop(1, 'rgba(148, 163, 184, 0.28)');

        ctx.beginPath();
        ctx.ellipse(cx, topY - 2, topR * 1.05, perspTop * 1.1, 0, 0, Math.PI);
        ctx.arc(cx, topY - 2, topR * 1.02, Math.PI, 0, false);
        ctx.closePath();
        ctx.fillStyle = domeGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Top straw aperture on dome lid
        ctx.beginPath();
        ctx.ellipse(cx, topY - topR * 0.94, topR * 0.22, perspTop * 0.35, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else if (lidType === 'hot') {
        ctx.save();
        const lidColor = cupStyle === 'obsidian-gold' ? '#1c1b1a' : '#232220';
        const lidHighlight = '#3a3835';
        const lidH = topR * 0.22;

        // Outer skirt
        ctx.fillStyle = lidColor;
        ctx.beginPath();
        ctx.moveTo(cx - topR * 1.06, topY + 2);
        ctx.lineTo(cx - topR * 0.98, topY - lidH);
        ctx.lineTo(cx + topR * 0.98, topY - lidH);
        ctx.lineTo(cx + topR * 1.06, topY + 2);
        ctx.ellipse(cx, topY + 2, topR * 1.06, perspTop * 1.12, 0, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();

        // Top crown
        ctx.beginPath();
        ctx.ellipse(cx, topY - lidH, topR * 0.98, perspTop * 0.98, 0, 0, Math.PI * 2);
        ctx.fillStyle = lidHighlight;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Sip spout recess
        ctx.beginPath();
        ctx.ellipse(cx + topR * 0.52, topY - lidH, topR * 0.14, perspTop * 0.28, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#111010';
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [cupStyle, cupSize, lidType, height]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || !draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    targetRotRef.current -= dx * 0.014;
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <canvas
      ref={canvasRef}
      className="cup-3d-canvas"
      style={{ height: `${height}px`, cursor: interactive ? 'grab' : 'default' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-label={`Mô hình ly giấy 3D ${brandTitle} dung tích ${cupSize}`}
    />
  );
}
