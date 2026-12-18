import { useEffect, useRef, useState } from 'react';
import { burstHearts } from '../components/burst';
import { Ornament } from '../components/Ornament';
import { Words } from '../components/Words';
import { TEXT } from '../text';
import './Intro.css';

interface IntroProps {
  active: boolean;
  fontsReady: boolean;
  onEnter: () => void;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'dust' | 'confetti' | 'star';
  rot: number;
  vRot: number;
}

const COLORS = ['#fff1cf', '#f4d9a6', '#e3a893', '#ff7a9a', '#e3697f'];

const safeVibrate = (pattern: number | number[]): void => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // ignore unsupported vibration
  }
};

export function Intro({ active, fontsReady, onEnter }: IntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [opening, setOpening] = useState<boolean>(false);
  const [gone, setGone] = useState<boolean>(false);
  const openedRef = useRef<boolean>(false);
  const triggerBurstRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);

  const shown = active && fontsReady;

  // Ambient falling golden New Year glitter + celebratory burst canvas
  useEffect(() => {
    if (!shown || gone) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = (): void => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks: Spark[] = [];
    const ambientCount = width < 600 ? 34 : 58;
    for (let i = 0; i < ambientCount; i += 1) {
      sparks.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 14,
        vy: 14 + Math.random() * 26,
        size: 1.2 + Math.random() * 2.2,
        color: COLORS[Math.floor(Math.random() * 3)],
        alpha: 0.25 + Math.random() * 0.55,
        life: 0,
        maxLife: 999,
        kind: Math.random() < 0.25 ? 'star' : 'dust',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.4,
      });
    }

    let burstMode = false;

    const triggerCelebration = (): void => {
      burstMode = true;
      const cx = width / 2;
      const cy = height * 0.48;
      const count = width < 600 ? 95 : 140;

      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 120 + Math.random() * (width < 600 ? 340 : 520);
        const isConfetti = Math.random() < 0.46;
        sparks.push({
          x: cx + (Math.random() - 0.5) * 24,
          y: cy + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 120,
          size: isConfetti ? 4 + Math.random() * 5 : 1.8 + Math.random() * 3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 0.95,
          life: 0,
          maxLife: 1.3 + Math.random() * 1.1,
          kind: isConfetti ? 'confetti' : 'star',
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 9,
        });
      }
    };

    triggerBurstRef.current = triggerCelebration;

    let rafId = 0;
    let prev = performance.now();

    const drawStar = (x: number, y: number, r: number, rot: number, fill: string): void => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.8);
      ctx.lineTo(r * 0.45, -r * 0.45);
      ctx.lineTo(r * 1.8, 0);
      ctx.lineTo(r * 0.45, r * 0.45);
      ctx.lineTo(0, r * 1.8);
      ctx.lineTo(-r * 0.45, r * 0.45);
      ctx.lineTo(-r * 1.8, 0);
      ctx.lineTo(-r * 0.45, -r * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (nowTs: number): void => {
      const dt = Math.min(0.05, Math.max(0.001, (nowTs - prev) / 1000));
      prev = nowTs;
      ctx.clearRect(0, 0, width, height);

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.rot += s.vRot * dt;

        if (s.maxLife === 999) {
          // Gentle ambient falling golden snow / glints
          s.x += (s.vx + Math.sin(nowTs * 0.001 + i) * 8) * dt;
          s.y += s.vy * dt;
          if (s.y > height + 12) {
            s.y = -12;
            s.x = Math.random() * width;
          }
          if (s.x < -12) s.x = width + 12;
          if (s.x > width + 12) s.x = -12;
          const fade = burstMode ? 0.25 : 1;
          ctx.globalAlpha = s.alpha * fade;
          if (s.kind === 'star') {
            drawStar(s.x, s.y, s.size, s.rot, s.color);
          } else {
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Celebratory New Year burst particles
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          s.vx *= Math.pow(0.45, dt);
          s.vy = s.vy * Math.pow(0.62, dt) + 210 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const p = s.life / s.maxLife;
          ctx.globalAlpha = Math.max(0, (1 - Math.pow(p, 1.5)) * s.alpha);

          if (s.kind === 'confetti') {
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            ctx.fillStyle = s.color;
            ctx.fillRect(-s.size, -s.size * 0.4, s.size * 2, s.size * 0.8);
            ctx.restore();
          } else {
            drawStar(s.x, s.y, s.size * 0.85, s.rot, s.color);
          }
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      triggerBurstRef.current = null;
    };
  }, [shown, gone]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
    };
  }, []);

  const handleOpen = (): void => {
    if (openedRef.current) return;
    openedRef.current = true;

    safeVibrate([20, 35, 30]);
    triggerBurstRef.current?.();

    const r = btnRef.current?.getBoundingClientRect();
    if (r) {
      burstHearts(r.left + r.width / 2, r.top + r.height / 2, 18, 95);
    }

    setOpening(true);

    // Reveal the Hero right as the doors begin parting so she sees it through the doorway
    enterTimerRef.current = window.setTimeout(() => {
      onEnter();
    }, 260);

    timerRef.current = window.setTimeout(() => {
      setGone(true);
    }, 2050);
  };

  if (gone) return null;

  const clockTicks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div
      className={`intro-portal ${shown ? 'is-active' : ''} ${opening ? 'is-opening' : ''}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label={TEXT.introButton}
    >
      {/* Golden light flood behind the doors */}
      <div className="portal-backlight" aria-hidden="true" />

      {/* Left Grand Velvet & Gold Door */}
      <div className="portal-door portal-door--left" aria-hidden="true">
        <div className="door-panel">
          <div className="door-panel-inner" />
        </div>
        <svg className="door-filigree" viewBox="0 0 200 700" preserveAspectRatio="none">
          <path
            d="M170 90 C130 90, 95 140, 95 210 L95 570 C95 615, 130 640, 175 640"
            fill="none"
            stroke="rgba(244,217,166,0.22)"
            strokeWidth="1.2"
          />
          <circle cx="156" cy="350" r="3" fill="rgba(244,217,166,0.45)" />
          <path
            d="M156 170 L162 182 L156 194 L150 182 Z"
            fill="none"
            stroke="rgba(244,217,166,0.32)"
            strokeWidth="1"
          />
          <path
            d="M156 506 L162 518 L156 530 L150 518 Z"
            fill="none"
            stroke="rgba(244,217,166,0.32)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Right Grand Velvet & Gold Door */}
      <div className="portal-door portal-door--right" aria-hidden="true">
        <div className="door-panel">
          <div className="door-panel-inner" />
        </div>
        <svg className="door-filigree" viewBox="0 0 200 700" preserveAspectRatio="none">
          <path
            d="M30 90 C70 90, 105 140, 105 210 L105 570 C105 615, 70 640, 25 640"
            fill="none"
            stroke="rgba(244,217,166,0.22)"
            strokeWidth="1.2"
          />
          <circle cx="44" cy="350" r="3" fill="rgba(244,217,166,0.45)" />
          <path
            d="M44 170 L50 182 L44 194 L38 182 Z"
            fill="none"
            stroke="rgba(244,217,166,0.32)"
            strokeWidth="1"
          />
          <path
            d="M44 506 L50 518 L44 530 L38 518 Z"
            fill="none"
            stroke="rgba(244,217,166,0.32)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Luminous Golden Center Seam */}
      <div className="portal-seam" aria-hidden="true" />

      {/* New Year Glitter & Celebration Burst Canvas */}
      <canvas ref={canvasRef} className="portal-canvas" aria-hidden="true" />

      {/* Floating UI on top of the doors */}
      <div className="portal-ui">
        <div className="portal-top">
          <Ornament draw shown={shown} />
          <h2 className="intro-title">
            <Words
              text={TEXT.introTitleStart}
              nowrapTail={TEXT.introTitleEnd.replace(/\s*❤️/, '')}
              shown={shown}
              stepMs={130}
              durationSec={0.85}
            />{' '}
            <svg className="intro-title-heart" viewBox="0 0 32 32" aria-hidden="true">
              <use href="#h" fill="url(#bigHeartGrad)" />
            </svg>
          </h2>
        </div>

        <button
          type="button"
          className="portal-lock"
          aria-label={TEXT.introButton}
          onClick={handleOpen}
        >
          <span className="portal-lock-halo" aria-hidden="true" />
          <span className="portal-lock-halo portal-lock-halo--2" aria-hidden="true" />

          <svg className="portal-lock-svg" viewBox="0 0 180 180" aria-hidden="true">
            <g className="lock-ring-outer">
              <circle
                cx="90"
                cy="90"
                r="82"
                fill="none"
                stroke="rgba(244,217,166,0.34)"
                strokeWidth="1"
                strokeDasharray="3 7"
              />
              {clockTicks.map((deg) => (
                <line
                  key={deg}
                  x1="90"
                  y1="14"
                  x2="90"
                  y2={deg % 90 === 0 ? '24' : '20'}
                  stroke={deg % 90 === 0 ? '#f4d9a6' : 'rgba(227,176,160,0.45)'}
                  strokeWidth={deg % 90 === 0 ? '1.8' : '1'}
                  strokeLinecap="round"
                  transform={`rotate(${deg} 90 90)`}
                />
              ))}
            </g>

            <g className="lock-ring-inner">
              <circle
                cx="90"
                cy="90"
                r="60"
                fill="none"
                stroke="rgba(227,168,147,0.36)"
                strokeWidth="1"
                strokeDasharray="16 10"
              />
              <path
                d="M90 25 L92.6 30.4 L98 33 L92.6 35.6 L90 41 L87.4 35.6 L82 33 L87.4 30.4 Z"
                fill="#f4d9a6"
              />
              <path
                d="M90 139 L92.2 143.6 L96.8 145.8 L92.2 148 L90 152.6 L87.8 148 L83.2 145.8 L87.8 143.6 Z"
                fill="rgba(244,217,166,0.72)"
              />
            </g>
          </svg>

          <span className="portal-lock-center">
            <span className="portal-lock-year">2027</span>
            <svg className="portal-lock-heart" viewBox="0 0 32 32" aria-hidden="true">
              <use href="#h" />
            </svg>
          </span>
        </button>

        <div className="portal-bottom">
          <p className="portal-sub">{TEXT.introSub}</p>
          <button
            ref={btnRef}
            type="button"
            className="pill-btn portal-cta-btn"
            onClick={handleOpen}
          >
            {TEXT.introButton}
          </button>
          <p className="portal-note">{TEXT.introNote}</p>
        </div>
      </div>
    </div>
  );
}
