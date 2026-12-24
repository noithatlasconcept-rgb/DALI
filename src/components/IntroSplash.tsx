import { useEffect, useState } from 'react';

interface IntroSplashProps {
  logoSrc: string;
}

export default function IntroSplash({ logoSrc }: IntroSplashProps) {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const exitDelay = reducedMotion ? 900 : 6450;
    const doneDelay = reducedMotion ? 1300 : 7000;

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, exitDelay);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, doneDelay);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setPhase('exiting');
        window.setTimeout(() => setPhase('done'), 450);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (phase === 'done') return null;

  const handleDismiss = () => {
    if (phase === 'exiting') return;
    setPhase('exiting');
    window.setTimeout(() => setPhase('done'), 450);
  };

  return (
    <div
      className={`intro-splash${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Đang mở giao diện Thương hiệu DALI"
      onClick={handleDismiss}
    >
      <div className="intro-splash-center">
        <div className="intro-logo-stage">
          <svg
            className="intro-ring-svg"
            viewBox="0 0 180 180"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="90"
              cy="90"
              r="84"
              className="intro-ring-track"
              strokeWidth="1.5"
            />
            <circle
              cx="90"
              cy="90"
              r="84"
              className="intro-ring-progress"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="intro-logo-circle">
            <img
              src={logoSrc}
              alt="Logo Thương hiệu DALI"
              className="intro-logo-img"
            />
          </div>
        </div>

        <div className="intro-brand-text">
          <span className="intro-brand-name">DALI</span>
          <span className="intro-brand-tagline">
            Đựng vị ngon - Giữ chất riêng
          </span>
        </div>

        <div className="intro-progress-bar" aria-hidden="true">
          <span className="intro-progress-fill" />
        </div>

        <span className="intro-skip-hint">Chạm để vào trang ngay</span>
      </div>
    </div>
  );
}
