import { useEffect, useRef } from 'react';

interface OffsetCompareCanvasProps {
  mode: 'offset6' | 'silkscreen';
  logoSrc: string;
}

export default function OffsetCompareCanvas({
  mode,
  logoSrc,
}: OffsetCompareCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.src = logoSrc;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || 720;
      const ch = canvas.clientHeight || 450;
      const w = Math.floor(cw * dpr);
      const h = Math.floor(ch * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);

      if (mode === 'offset6') {
        // Rich 6-color offset studio backdrop (warm architectural slate + DALI red depth)
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#1c1817');
        bg.addColorStop(0.55, '#2b1819');
        bg.addColorStop(1, '#151312');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle CMYK + Pantone studio rim glow behind cup
        const glow = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, w * 0.42);
        glow.addColorStop(0, 'rgba(212, 34, 40, 0.36)');
        glow.addColorStop(0.55, 'rgba(245, 158, 11, 0.14)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      } else {
        // Flat neutral utility backdrop for traditional 1-2 color silk-screen
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#e8e6e1');
        bg.addColorStop(1, '#d8d5ce');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      // Centered paper cup silhouette (identical coordinates in both layers for seamless wipe!)
      const cx = w * 0.5;
      const topR = Math.min(w, h) * 0.255;
      const botR = Math.min(w, h) * 0.178;
      const cupH = h * 0.66;
      const topY = h * 0.17;
      const botY = topY + cupH;
      const perspTop = topR * 0.16;
      const perspBot = botR * 0.18;

      // Ground shadow
      ctx.fillStyle = mode === 'offset6' ? 'rgba(0,0,0,0.45)' : 'rgba(24,23,22,0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, botY + perspBot * 0.6, botR * 1.28, perspBot * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clip cup body
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - topR, topY);
      ctx.ellipse(cx, topY, topR, perspTop, 0, Math.PI, 0, true);
      ctx.lineTo(cx + botR, botY);
      ctx.ellipse(cx, botY, botR, perspBot, 0, 0, Math.PI, false);
      ctx.closePath();
      ctx.clip();

      if (mode === 'offset6') {
        // Full-bleed 6-color CMYK + Pantone gradient print covering 100% of cup body
        const cupGrad = ctx.createLinearGradient(cx - topR, topY, cx + topR, botY);
        cupGrad.addColorStop(0, '#ffffff');
        cupGrad.addColorStop(0.45, '#fdf7f2');
        cupGrad.addColorStop(0.75, '#fce8e6');
        cupGrad.addColorStop(1, '#f8d7da');
        ctx.fillStyle = cupGrad;
        ctx.fillRect(cx - topR, topY - perspTop, topR * 2, cupH + perspBot * 3);

        // Sweeping multi-color 6-channel offset ribbon at lower body
        const ribGrad = ctx.createLinearGradient(cx - topR, botY - cupH * 0.3, cx + topR, botY);
        ribGrad.addColorStop(0, '#b91c1c');
        ribGrad.addColorStop(0.45, '#e11d24');
        ribGrad.addColorStop(0.78, '#f59e0b');
        ribGrad.addColorStop(1, '#be123c');
        ctx.fillStyle = ribGrad;
        ctx.beginPath();
        ctx.moveTo(cx - topR, botY - cupH * 0.28);
        ctx.bezierCurveTo(
          cx - topR * 0.3,
          botY - cupH * 0.4,
          cx + topR * 0.35,
          botY - cupH * 0.14,
          cx + topR,
          botY - cupH * 0.28
        );
        ctx.lineTo(cx + topR, botY + perspBot * 2);
        ctx.lineTo(cx - topR, botY + perspBot * 2);
        ctx.closePath();
        ctx.fill();

        // Metallic gold spot accent line
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = Math.max(2, w / 280);
        ctx.beginPath();
        ctx.moveTo(cx - topR, botY - cupH * 0.31);
        ctx.bezierCurveTo(
          cx - topR * 0.3,
          botY - cupH * 0.43,
          cx + topR * 0.35,
          botY - cupH * 0.17,
          cx + topR,
          botY - cupH * 0.31
        );
        ctx.stroke();

        // Top crimson bleed stripe
        ctx.fillStyle = '#d42228';
        ctx.fillRect(cx - topR, topY, topR * 2, cupH * 0.055);
      } else {
        // Plain unprinted white cup stock with limited center ink zone
        ctx.fillStyle = '#f3f2ee';
        ctx.fillRect(cx - topR, topY - perspTop, topR * 2, cupH + perspBot * 3);

        // Dashed safe-area box showing silk-screen limitation
        ctx.strokeStyle = 'rgba(120, 113, 108, 0.35)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
          cx - topR * 0.56,
          topY + cupH * 0.22,
          topR * 1.12,
          cupH * 0.44
        );
        ctx.setLineDash([]);
      }

      // Center artwork comparison: full-color crisp DALI logo vs flat 1-color muted stamp
      const logoY = topY + cupH * 0.42;
      const r = topR * 0.44;
      if (mode === 'offset6') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, logoY, r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip();
        if (logoImg.complete && logoImg.naturalWidth > 0) {
          ctx.drawImage(logoImg, cx - r * 1.06, logoY - r * 1.06, r * 2.12, r * 2.12);
        }
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, logoY, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 34, 40, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Single-color muted charcoal stencil simulation (limited silkscreen)
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(41, 37, 36, 0.72)';
        ctx.font = `800 ${Math.round(topR * 0.34)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText('DALI', cx, logoY + topR * 0.08);
        ctx.font = `600 ${Math.round(topR * 0.11)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText('IN 1 MÀU ĐƠN SẮC', cx, logoY + topR * 0.25);
        ctx.restore();
      }

      // Cylindrical lighting shading
      const shade = ctx.createLinearGradient(cx - topR, topY, cx + topR, topY);
      shade.addColorStop(0, 'rgba(0,0,0,0.22)');
      shade.addColorStop(0.24, 'rgba(255,255,255,0.16)');
      shade.addColorStop(0.65, 'rgba(0,0,0,0.02)');
      shade.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - topR, topY - perspTop, topR * 2, cupH + perspBot * 3);
      ctx.restore();

      // Rolled cup lip
      ctx.beginPath();
      ctx.ellipse(cx, topY, topR * 1.02, perspTop * 1.08, 0, 0, Math.PI * 2);
      ctx.strokeStyle = mode === 'offset6' ? '#fbfaf7' : '#ecebe6';
      ctx.lineWidth = Math.max(5, topR * 0.08);
      ctx.stroke();

      // Loupe magnification callout showing 300 DPI micro-dots vs silkscreen edges
      const lx = mode === 'offset6' ? w * 0.19 : w * 0.81;
      const ly = h * 0.36;
      const lr = Math.min(w, h) * 0.12;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fillStyle = mode === 'offset6' ? '#fff7f7' : '#efede8';
      ctx.fill();
      ctx.clip();

      if (mode === 'offset6') {
        // Ultra-fine crisp CMYK + Spot halftone rosette dots
        const step = Math.max(6, lr * 0.18);
        const inks = ['#00A3E0', '#E6007E', '#FFDD00', '#D42228'];
        for (let gy = ly - lr; gy < ly + lr; gy += step) {
          for (let gx = lx - lr; gx < lx + lr; gx += step) {
            const idx = Math.abs(Math.floor(gx + gy)) % inks.length;
            ctx.fillStyle = inks[idx];
            ctx.beginPath();
            ctx.arc(gx, gy, step * 0.24, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Coarse mesh screen pattern showing ink spread limitation
        ctx.fillStyle = 'rgba(41, 37, 36, 0.72)';
        const block = Math.max(10, lr * 0.26);
        for (let gy = ly - lr; gy < ly + lr; gy += block) {
          for (let gx = lx - lr; gx < lx + lr; gx += block) {
            if ((gx - lx) + (gy - ly) > -lr * 0.2) {
              ctx.fillRect(gx, gy, block * 0.78, block * 0.78);
            }
          }
        }
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.strokeStyle = mode === 'offset6' ? '#d42228' : '#78716c';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = mode === 'offset6' ? '#f8fafc' : '#292524';
      ctx.font = `600 ${Math.max(11, Math.round(w * 0.017))}px "JetBrains Mono", monospace`;
      ctx.fillText(
        mode === 'offset6' ? '300 DPI · 6 BẢN KẼM' : 'TRAM LỤA · 1–2 MÀU',
        lx,
        ly + lr + Math.max(18, h * 0.045)
      );
    };

    logoImg.onload = draw;
    draw();
    window.addEventListener('resize', draw, { passive: true });
    return () => window.removeEventListener('resize', draw);
  }, [mode, logoSrc]);

  return (
    <canvas
      ref={canvasRef}
      className="comparison-canvas"
      aria-label={
        mode === 'offset6'
          ? 'Mẫu in ly giấy Offset 6 màu DALI sắc nét 300 DPI'
          : 'Mẫu in lụa 1-2 màu truyền thống giới hạn vùng in'
      }
    />
  );
}
