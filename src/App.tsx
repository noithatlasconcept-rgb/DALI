import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';

import heroHeadphonesImg from './assets/images/klang_hero_headphones_1797996664210.jpg';
import sceneStudioImg from './assets/images/klang_scene_studio_1797996664515.jpg';
import sceneTransitImg from './assets/images/klang_scene_transit_1797996666276.jpg';
import macroCraftImg from './assets/images/klang_macro_craft_1797996667376.jpg';
import compareAncImg from './assets/images/klang_compare_anc_1797996666644.jpg';
import compareOpenImg from './assets/images/klang_compare_open_1797996666336.jpg';

gsap.registerPlugin(ScrollTrigger);

type FinishId = 'cobalt' | 'obsidian' | 'titanium';
type EditionLabel = 'Standard' | 'Studio Balanced' | 'Mastering Kit';

interface BagItem {
  finish: FinishId;
  edition: EditionLabel;
  price: number;
  qty: number;
}

const FINISH_META: Record<FinishId, { name: string; dot: string }> = {
  cobalt: { name: 'Cobalt Slate', dot: '#244B8A' },
  obsidian: { name: 'Obsidian', dot: '#1C1F26' },
  titanium: { name: 'Raw Titanium', dot: '#B6BDC7' },
};

const EDITION_OPTIONS: {
  edition: EditionLabel;
  price: number;
  scale: number;
  included: string;
}[] = [
  {
    edition: 'Standard',
    price: 380,
    scale: 1.0,
    included: 'USB-C lossless cable, 3.5 mm braided lead, hard shell case',
  },
  {
    edition: 'Studio Balanced',
    price: 420,
    scale: 1.03,
    included: '4.4 mm balanced Pentaconn cable, 6.3 mm studio adapter, case',
  },
  {
    edition: 'Mastering Kit',
    price: 480,
    scale: 1.06,
    included: 'Balanced + XLR studio leads, spare lambskin pads, flight case',
  },
];

const SHOWCASE_STAGES = [
  {
    src: sceneStudioImg,
    alt: 'Klang M1 cobalt-blue anodized aluminum headphones resting on a travertine studio desk beside an audio interface',
    title: 'Honest Studio Reference',
    sub: 'Tuned flat from 5 Hz to 40 kHz for transparent mastering and uncolored listening.',
  },
  {
    src: sceneTransitImg,
    alt: 'Klang M1 headphones on a brushed steel train table overlooking misty Nordic coastal mountains',
    title: 'Engineered for Quiet',
    sub: 'Eight beamforming microphones suppress cabin roar up to 46 dB with zero ear pressure.',
  },
  {
    src: macroCraftImg,
    alt: 'Close-up macro photograph of the CNC-milled cobalt aluminum hinge, knurled stainless steel wheel, and perforated lambskin cushion',
    title: 'CNC-Milled Aluminum',
    sub: 'Tactile knurled stainless volume wheel paired with magnetic perforated lambskin pads.',
  },
  {
    src: compareAncImg,
    alt: 'Klang M1 headphones resting on honed basalt inside a quiet twilight-blue acoustic chamber',
    title: 'After-Hours Immersion',
    sub: '45 hours of continuous wireless playback or zero-latency 24-bit/192 kHz USB-C audio.',
  },
];

interface ResilientImgProps {
  src: string;
  alt: string;
  className?: string;
  id?: string;
  dataFinish?: FinishId;
  style?: React.CSSProperties;
}

function ResilientImg({
  src,
  alt,
  className,
  id,
  dataFinish,
  style,
}: ResilientImgProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="img-fallback" role="img" aria-label={alt}>
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 18V16C7 11.0294 11.0294 7 16 7C20.9706 7 25 11.0294 25 16V18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="5.5"
            y="16.5"
            width="4.5"
            height="8.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="22"
            y="16.5"
            width="4.5"
            height="8.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      id={id}
      className={className}
      data-finish={dataFinish}
      style={style}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [finish, setFinish] = useState<FinishId>('cobalt');
  const [edition, setEdition] = useState<EditionLabel>('Studio Balanced');
  const [price, setPrice] = useState<number>(420);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    count: number;
  } | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const selectedConfigRef = useRef<{
    finish: FinishId;
    edition: EditionLabel;
    price: number;
  }>({ finish: 'cobalt', edition: 'Studio Balanced', price: 420 });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 9;
      targetRotX = -ny * 7;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 24,
          scale: 0.97,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 100);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const selectFinish = (nextFinish: FinishId) => {
    selectedConfigRef.current.finish = nextFinish;
    setFinish(nextFinish);
  };

  const selectEdition = (nextEdition: EditionLabel, nextPrice: number) => {
    selectedConfigRef.current.edition = nextEdition;
    selectedConfigRef.current.price = nextPrice;
    setEdition(nextEdition);
    setPrice(nextPrice);
  };

  const addToBag = () => {
    setConfirmedOrder(null);
    const activeCfg = selectedConfigRef.current;
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.finish === activeCfg.finish && item.edition === activeCfg.edition
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          finish: activeCfg.finish,
          edition: activeCfg.edition,
          price: activeCfg.price,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    setConfirmedOrder(null);
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleCheckout = () => {
    const orderTotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const itemCount = bag.reduce((sum, item) => sum + item.qty, 0);
    if (itemCount === 0) return;
    const randomRef = Math.floor(4000 + Math.random() * 5000);
    setConfirmedOrder({
      orderId: `KM-${randomRef}`,
      total: orderTotal,
      count: itemCount,
    });
    setBag([]);
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const activeEditionObj =
    EDITION_OPTIONS.find((e) => e.edition === edition) ?? EDITION_OPTIONS[1];

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      {/* Strict 3-Zone Top Bar */}
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="Klang M1 Home">
            <svg
              className="brand-mark"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 14V12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12V14"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <rect
                x="3"
                y="13"
                width="4"
                height="7"
                rx="1.5"
                fill="currentColor"
              />
              <rect
                x="17"
                y="13"
                width="4"
                height="7"
                rx="1.5"
                fill="currentColor"
              />
            </svg>
            <span>Klang</span>
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#showcase" className="nav-link">
              Showcase
            </a>
            <a href="#acoustics" className="nav-link">
              Acoustics
            </a>
            <a href="#engineering" className="nav-link">
              Engineering
            </a>
            <a href="#order" className="nav-link">
              Configure
            </a>
          </nav>

          <div className="header-action">
            <button
              type="button"
              className="bag-cta-btn"
              id="bag-trigger"
              aria-label={`Open order bag with ${totalQty} items`}
              onClick={() => setDrawerOpen(true)}
            >
              <span>Bag</span>
              <span aria-hidden="true">·</span>
              <span className="bag-cta-count" id="bag-count">
                {totalQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-meta">
                <span>Klang M1 Reference</span>
                <span aria-hidden="true">·</span>
                <span>50 mm Beryllium Driver</span>
                <span aria-hidden="true">·</span>
                <span>Berlin Acoustic Lab</span>
              </div>

              <h1 className="hero-title">Precision in every silence.</h1>
              <p className="hero-sub">
                Milled from solid anodized aluminum and tuned for studio
                accuracy, Klang M1 delivers flat reference acoustics and
                adaptive silence without adding coloration or fatigue.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  Configure M1
                </a>
                <a href="#showcase" className="btn btn-ghost">
                  Explore Sound
                </a>
              </div>

              <div className="hero-specs-strip">
                <div className="hero-spec-item">
                  <span className="hero-spec-val">5 Hz – 40 kHz</span>
                  <span className="hero-spec-key">Frequency response</span>
                </div>
                <div className="hero-spec-item">
                  <span className="hero-spec-val">-46 dB</span>
                  <span className="hero-spec-key">Adaptive ANC</span>
                </div>
                <div className="hero-spec-item">
                  <span className="hero-spec-val">45 hrs</span>
                  <span className="hero-spec-key">Continuous playback</span>
                </div>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="product-tilt-wrap"
                ref={tiltWrapRef}
                id="product-tilt-wrap"
              >
                <ResilientImg
                  src={heroHeadphonesImg}
                  alt={`Klang M1 studio headphones in ${FINISH_META[finish].name} anodized aluminum`}
                  className="product-hero-img"
                  id="hero-product-img"
                  dataFinish={finish}
                />
              </div>
              <div className="product-shadow" ref={shadowRef} aria-hidden="true" />

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="Select headphone finish"
              >
                {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
                  const meta = FINISH_META[key];
                  const isActive = finish === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      data-finish={key}
                      aria-checked={isActive}
                      aria-label={`${meta.name} finish`}
                      onClick={() => selectFinish(key)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ background: meta.dot }}
                      />
                      <span>{meta.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Chapter Environmental Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.title}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <ResilientImg
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <span className="caption-index">
                  0{activeStage + 1} / 0{SHOWCASE_STAGES.length}
                </span>
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Showcase chapters"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`Chapter ${i + 1}: ${stage.title}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Acoustic Isolation Comparison Slider */}
        <section id="acoustics" className="acoustic-section">
          <div className="container acoustic-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-open">
                <ResilientImg
                  src={compareOpenImg}
                  alt="Klang M1 headphones in sunlit studio loft representing Studio Transparency mode"
                  className="comparison-img"
                />
                <span className="comparison-tag comparison-tag-right">
                  Transparency · 0.2 ms
                </span>
              </div>

              <div
                className="comparison-layer comparison-anc"
                id="comparison-anc"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 340ms var(--ease-out)'
                    : 'none',
                }}
              >
                <ResilientImg
                  src={compareAncImg}
                  alt="Klang M1 headphones in deep cobalt twilight acoustic chamber representing Active Isolation mode"
                  className="comparison-img"
                />
                <span className="comparison-tag comparison-tag-left">
                  Active Isolation · -46 dB
                </span>
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare Active Isolation and Studio Transparency"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 340ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M8 7L3 12L8 17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 7L21 12L16 17"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="acoustic-copy">
              <span className="section-kicker">
                Adaptive DSP · Dual-Chamber Architecture
              </span>
              <h2 className="section-title">Silence on demand, space at a tap.</h2>
              <p className="section-sub">
                Switch effortlessly between anechoic stillness and phase-aligned
                acoustic transparency. Eight calibrated MEMS microphones sample
                ambient noise 48,000 times per second without altering midrange
                timbre.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Acoustic mode preview"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Active Isolation
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Transparency
                </button>
              </div>

              <div className="acoustic-metrics">
                <div className="metric-item">
                  <span className="metric-value">-46 dB</span>
                  <span className="metric-label">Broadband attenuation</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">0.2 ms</span>
                  <span className="metric-label">Pass-through latency</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Engineering Bento */}
        <section id="engineering" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <span className="section-kicker">
                Acoustic Engineering · Materials
              </span>
              <h2 className="section-title">Built like a studio instrument.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <ResilientImg
                  src={macroCraftImg}
                  alt="Macro detail of CNC-milled cobalt anodized aluminum earcup hinge, knurled stainless steel wheel, and perforated lambskin cushion"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Knurled Steel Controls</h3>
                  <p className="bento-sub">
                    Weighted stainless detent wheel with zero-play CNC-milled
                    aluminum yokes
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <div className="freq-card-header">
                  <h3 className="bento-title">Flat Reference Curve</h3>
                  <span className="freq-card-meta">±1.2 dB · 0.08% THD</span>
                </div>

                <svg
                  className="freq-svg"
                  viewBox="0 0 420 140"
                  fill="none"
                  role="img"
                  aria-label="Klang M1 frequency response graph showing flat response within plus or minus 1.2 dB from 20 Hz to 20 kHz"
                >
                  {/* Reference horizontal dB lines */}
                  <line x1="0" y1="24" x2="420" y2="24" stroke="var(--border)" strokeWidth="1" />
                  <line x1="0" y1="68" x2="420" y2="68" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="0" y1="112" x2="420" y2="112" stroke="var(--border)" strokeWidth="1" />

                  {/* Vertical frequency grid ticks */}
                  <line x1="52" y1="12" x2="52" y2="118" stroke="var(--border)" strokeWidth="1" />
                  <line x1="150" y1="12" x2="150" y2="118" stroke="var(--border)" strokeWidth="1" />
                  <line x1="255" y1="12" x2="255" y2="118" stroke="var(--border)" strokeWidth="1" />
                  <line x1="365" y1="12" x2="365" y2="118" stroke="var(--border)" strokeWidth="1" />

                  {/* Typical consumer V-shaped curve (muted dashed comparison) */}
                  <path
                    d="M 8 54 C 45 26, 95 28, 150 72 C 205 104, 260 98, 315 56 C 350 32, 385 48, 412 86"
                    stroke="var(--text-secondary)"
                    strokeOpacity="0.4"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Klang M1 Studio Flat Reference Curve */}
                  <path
                    d="M 8 72 C 42 66, 92 65, 150 67 C 215 69, 275 66, 335 64 C 372 63, 396 68, 412 73"
                    stroke="var(--accent)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />

                  {/* Axis labels */}
                  <text x="6" y="135" fill="var(--text-secondary)" fontSize="10.5" fontFamily="var(--font-mono)">20 Hz</text>
                  <text x="134" y="135" fill="var(--text-secondary)" fontSize="10.5" fontFamily="var(--font-mono)">200 Hz</text>
                  <text x="242" y="135" fill="var(--text-secondary)" fontSize="10.5" fontFamily="var(--font-mono)">2 kHz</text>
                  <text x="348" y="135" fill="var(--text-secondary)" fontSize="10.5" fontFamily="var(--font-mono)">20 kHz</text>
                  <text x="384" y="61" fill="var(--accent)" fontSize="10.5" fontFamily="var(--font-mono)">0 dB</text>
                </svg>

                <div className="bento-footer-plain">
                  <p className="bento-sub">
                    Solid cobalt curve tracks studio target vs. bloated consumer
                    bass shelf (dashed).
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">50 mm Driver</h3>
                    <p className="bento-sub">285 g anodized chassis</p>
                  </div>
                  <span className="spec-inline-meta">Beryllium · 32 Ω</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Finish & Edition Configurator + Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <ResilientImg
                src={heroHeadphonesImg}
                alt={`Configured Klang M1 headphones in ${FINISH_META[finish].name}`}
                className="order-product-img"
                id="order-product-img"
                dataFinish={finish}
                style={{ transform: `scale(${activeEditionObj.scale})` }}
              />
              <div className="order-preview-caption">
                <span>{FINISH_META[finish].name}</span>
                <span>{edition}</span>
              </div>
            </div>

            <div className="order-panel">
              <span className="section-kicker">Direct Studio Dispatch</span>
              <h2 className="section-title">Klang M1</h2>
              <div className="order-price-row">
                <p className="order-price" id="order-price">
                  ${price}
                </p>
                <span className="order-availability">
                  In stock · Ships in 2 business days
                </span>
              </div>

              <div className="config-group">
                <span className="config-label">Anodized Finish</span>
                <div className="option-row" id="order-finish-row">
                  {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
                    const meta = FINISH_META[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`config-option${
                          finish === key ? ' is-active' : ''
                        }`}
                        onClick={() => selectFinish(key)}
                      >
                        <span
                          className="dot"
                          style={{ background: meta.dot }}
                        />
                        {meta.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Edition &amp; Cables</span>
                <div className="option-row" id="order-edition-row">
                  {EDITION_OPTIONS.map((opt) => (
                    <button
                      key={opt.edition}
                      type="button"
                      className={`config-option${
                        edition === opt.edition ? ' is-active' : ''
                      }`}
                      onClick={() => selectEdition(opt.edition, opt.price)}
                    >
                      {opt.edition}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Transducer</span>
                  <span className="spec-val">50 mm pure beryllium dome</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">In the box</span>
                  <span className="spec-val">{activeEditionObj.included}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Warranty</span>
                  <span className="spec-val">5-year studio repair coverage</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                <span id="add-to-bag-label" className="tabular-nums">
                  Add to Bag — ${price}
                </span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <span className="footer-brand">Klang</span>
            <span aria-hidden="true">·</span>
            <span>Precision in every silence.</span>
          </div>

          <div className="footer-right">
            <span>© 2026 Klang Audio Berlin</span>
            <button
              type="button"
              className="theme-switch-btn"
              id="theme-toggle"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? 'Dark mode' : 'Light mode'}
            </button>
          </div>
        </div>
      </footer>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Order Bag
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close bag"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="18"
                y1="6"
                x2="6"
                y2="18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="6"
                y1="6"
                x2="18"
                y2="18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {confirmedOrder ? (
            <div className="drawer-confirmed">
              <span className="drawer-confirmed-code">
                Order #{confirmedOrder.orderId} Confirmed
              </span>
              <h3 className="drawer-confirmed-title">
                Preparing studio dispatch
              </h3>
              <p>
                {confirmedOrder.count}{' '}
                {confirmedOrder.count === 1 ? 'unit' : 'units'} reserved · Total{' '}
                <strong className="tabular-nums">${confirmedOrder.total}</strong>
                . Insured express shipping included.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setConfirmedOrder(null);
                  setDrawerOpen(false);
                }}
              >
                Continue Exploring
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="drawer-empty" id="drawer-empty">
              <p>Your order bag is empty.</p>
              <a
                href="#order"
                className="btn btn-primary btn-sm"
                id="drawer-empty-cta"
                onClick={() => setDrawerOpen(false)}
              >
                Configure M1
              </a>
            </div>
          ) : (
            <div className="drawer-items" id="drawer-items">
              {bag.map((item, idx) => (
                <div key={`${item.finish}-${item.edition}`} className="bag-item">
                  <ResilientImg
                    src={heroHeadphonesImg}
                    alt={`Klang M1 in ${FINISH_META[item.finish].name}`}
                    className="bag-item-thumb"
                    dataFinish={item.finish}
                  />
                  <div className="bag-item-info">
                    <div className="bag-item-name">Klang M1</div>
                    <div className="bag-item-meta">
                      {FINISH_META[item.finish].name} · {item.edition} ($
                      {item.price})
                    </div>
                    <div className="bag-qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateBagQty(idx, -1)}
                      >
                        -
                      </button>
                      <span className="bag-qty">{item.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => updateBagQty(idx, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="drawer-footer"
          id="drawer-footer"
          hidden={bag.length === 0}
        >
          <div className="drawer-total-row">
            <span>Subtotal</span>
            <span className="drawer-total" id="drawer-total">
              ${totalPrice}
            </span>
          </div>
          <p className="drawer-shipping-note">
            Free insured express delivery and 30-day studio audition.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            onClick={handleCheckout}
          >
            Place Order — ${totalPrice}
          </button>
        </div>
      </aside>
    </>
  );
}
