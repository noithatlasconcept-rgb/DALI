import { RefObject, useEffect, useState } from 'react';

export type GlassTone = 'light' | 'dark';

/**
 * Dynamically adapts a floating Liquid Glass control's tone ('light' | 'dark')
 * based on whether dark content regions (tagged with data-glass-dark-surface="true")
 * are currently passing directly behind the floating control.
 */
export function useAdaptiveGlassTone(
  barRef: RefObject<HTMLElement | null>,
  theme: 'light' | 'dark',
  activeTab: string
): GlassTone {
  const [tone, setTone] = useState<GlassTone>(theme);

  useEffect(() => {
    if (theme === 'dark') {
      setTone('dark');
      return;
    }

    let rafId = 0;

    const evaluateUnderlyingSurface = () => {
      rafId = 0;
      const bar = barRef.current;
      if (!bar) {
        setTone('light');
        return;
      }

      const barRect = bar.getBoundingClientRect();
      if (barRect.width === 0 || barRect.height === 0) {
        setTone('light');
        return;
      }

      const darkSurfaces = document.querySelectorAll<HTMLElement>(
        '[data-glass-dark-surface="true"]'
      );

      let coveredArea = 0;
      const barArea = barRect.width * barRect.height;

      for (let i = 0; i < darkSurfaces.length; i++) {
        const rect = darkSurfaces[i].getBoundingClientRect();
        const overlapX = Math.max(
          0,
          Math.min(barRect.right, rect.right) - Math.max(barRect.left, rect.left)
        );
        const overlapY = Math.max(
          0,
          Math.min(barRect.bottom, rect.bottom) - Math.max(barRect.top, rect.top)
        );
        coveredArea += overlapX * overlapY;
      }

      const nextTone: GlassTone =
        coveredArea / barArea >= 0.38 ? 'dark' : 'light';
      setTone((prev) => (prev === nextTone ? prev : nextTone));
    };

    const scheduleCheck = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(evaluateUnderlyingSurface);
    };

    evaluateUnderlyingSurface();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [barRef, theme, activeTab]);

  return theme === 'dark' ? 'dark' : tone;
}

/**
 * Tracks horizontal pointer position over a floating Liquid Glass capsule
 * to shift its subtle specular rim catch-light. Disabled automatically under
 * prefers-reduced-motion or prefers-reduced-transparency.
 */
export function useGlassSpecularPointer(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const reducedTransparency = window.matchMedia(
      '(prefers-reduced-transparency: reduce)'
    ).matches;
    if (reducedMotion || reducedTransparency) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = Math.max(
        8,
        Math.min(92, ((e.clientX - rect.left) / rect.width) * 100)
      );
      el.style.setProperty('--glass-px', `${pct.toFixed(1)}%`);
    };

    const onLeave = () => {
      el.style.setProperty('--glass-px', '50%');
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref]);
}
