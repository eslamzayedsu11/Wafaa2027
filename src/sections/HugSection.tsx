import { useEffect, useRef, useState } from 'react';
import { burstHearts } from '../components/burst';
import { Ornament } from '../components/Ornament';
import { asset } from '../config';
import { TEXT } from '../text';
import './HugSection.css';

interface HugSectionProps {
  reduced: boolean;
  onWarmBg: (warm: boolean) => void;
}

const PRIMARY_HUG_SRC = 'photos/hug.jpg';
const FALLBACK_HUG_SRC = 'assets/aistudio/file_00000000f6e08210a72faebc12c55f33_2cb4183e.png';

function CornerSpark({ className }: { className: string }) {
  return (
    <svg className={`hug-corner-spark ${className}`} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 0l1.6 6.4L16 8l-6.4 1.6L8 16l-1.6-6.4L0 8l6.4-1.6z" />
    </svg>
  );
}

export function HugSection({ reduced, onWarmBg }: HugSectionProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [stage, setStage] = useState<'idle' | 'leaving' | 'photo'>('idle');
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [imgSrc, setImgSrc] = useState<string>(() => asset(PRIMARY_HUG_SRC));
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    // Preload the hug photo so it appears instantaneously when tapped
    const pre = new Image();
    pre.src = asset(PRIMARY_HUG_SRC);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const triggerHug = (): void => {
    if (stage !== 'idle') return;
    setPulseKey((k) => k + 1);

    try {
      navigator.vibrate?.([22, 45, 30]);
    } catch {
      // ignore unsupported vibration
    }

    const r = btnRef.current?.getBoundingClientRect();
    if (r && !reduced) {
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      burstHearts(cx, cy, 18, 125, 0.98);
      timersRef.current.push(
        window.setTimeout(() => {
          burstHearts(cx, cy, 12, 165, 0.72);
        }, 260),
      );
    }

    onWarmBg(true);
    timersRef.current.push(
      window.setTimeout(() => {
        onWarmBg(false);
      }, 2400),
    );

    if (reduced) {
      setStage('photo');
      return;
    }

    setStage('leaving');
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('photo');
      }, 360),
    );
  };

  const isHugged = stage === 'photo';

  return (
    <section className="hug-sec" id="hug">
      <div className="col">
        <div className={`hug-stage ${isHugged ? 'is-hugged' : ''}`.trim()}>
          <div className="hug-aura" aria-hidden="true" />

          {pulseKey > 0 ? (
            <span key={`hug-ring-${pulseKey}`} className="hug-ring" aria-hidden="true" />
          ) : null}

          {!isHugged ? (
            <button
              ref={btnRef}
              type="button"
              className={`hug-prompt ${stage === 'leaving' ? 'is-leaving' : ''}`.trim()}
              aria-label={TEXT.hugTitle}
              onClick={triggerHug}
            >
              <Ornament />

              <span className="hug-embrace-wrap" aria-hidden="true">
                <svg className="hug-svg" viewBox="0 0 170 140">
                  <defs>
                    <linearGradient id="hugGradLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fff1cf" stopOpacity="0.95" />
                      <stop offset="55%" stopColor="#f4d9a6" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#e3697f" stopOpacity="0.72" />
                    </linearGradient>
                    <linearGradient id="hugGradRight" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ff7a9a" stopOpacity="0.9" />
                      <stop offset="55%" stopColor="#e3a893" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#f4d9a6" stopOpacity="0.82" />
                    </linearGradient>
                  </defs>

                  <path
                    className="hug-arc hug-arc--left"
                    d="M78 24 C32 24, 16 62, 34 94 C44 112, 66 122, 85 118"
                  />
                  <path
                    className="hug-arc hug-arc--right"
                    d="M92 24 C138 24, 154 62, 136 94 C126 112, 104 122, 85 118"
                  />

                  <g className="hug-center-heart">
                    <svg x="59" y="44" width="52" height="52" viewBox="0 0 32 32">
                      <use href="#h" fill="url(#bigHeartGrad)" />
                    </svg>
                  </g>
                </svg>
              </span>

              <span className="hug-title">{TEXT.hugTitle}</span>
            </button>
          ) : (
            <div className="hug-reveal">
              <div className="hug-photo-frame">
                <CornerSpark className="hug-corner-spark--1" />
                <CornerSpark className="hug-corner-spark--2" />
                <CornerSpark className="hug-corner-spark--3" />
                <CornerSpark className="hug-corner-spark--4" />

                <div className="hug-photo-inner">
                  <img
                    className="hug-photo"
                    src={imgSrc}
                    alt={TEXT.letterAlt}
                    width={1211}
                    height={1299}
                    decoding="async"
                    loading="eager"
                    onError={() => {
                      const fb = asset(FALLBACK_HUG_SRC);
                      if (imgSrc !== fb) setImgSrc(fb);
                    }}
                  />
                  <span className="hug-photo-sheen" aria-hidden="true" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
