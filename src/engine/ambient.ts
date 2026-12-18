import { getScrollY, subscribe } from './raf';

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  period: number;
  phase: number;
  color: string;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  age: number;
  dur: number;
}

export interface AmbientOptions {
  lite: boolean;
  reduced: boolean;
}

export const mountAmbientCanvas = (
  canvas: HTMLCanvasElement,
  opts: AmbientOptions,
): (() => void) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, opts.lite ? 1.5 : 2);

  const resize = (): void => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, opts.lite ? 1.5 : 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  const isPhone = width < 768;
  const starCount = opts.lite ? 24 : isPhone ? 40 : 70;
  const stars: Star[] = Array.from({ length: starCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.4 + Math.random() * 0.9,
    baseAlpha: 0.25 + Math.random() * 0.65,
    period: 2.5 + Math.random() * 4.5,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() < 0.4 ? '244,217,166' : '246,230,224',
  }));

  const dust: DustMote[] = opts.lite
    ? []
    : Array.from({ length: 18 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 1.5,
        alpha: 0.15 + Math.random() * 0.25,
        speedY: 7 + Math.random() * 12,
        swayAmp: 10 + Math.random() * 18,
        swayFreq: 0.35 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      }));

  let shooter: ShootingStar | null = null;
  let nextShooterIn = 9 + Math.random() * 7;
  let elapsed = 0;

  const drawFrame = (dt: number, staticOnly = false): void => {
    elapsed += dt;
    ctx.clearRect(0, 0, width, height);

    // Stars
    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      const twinkle = staticOnly
        ? 0.85
        : 0.45 + 0.55 * Math.sin((elapsed * Math.PI * 2) / s.period + s.phase);
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.color},${(s.baseAlpha * twinkle).toFixed(3)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gold dust motes
    for (let i = 0; i < dust.length; i += 1) {
      const m = dust[i];
      if (!staticOnly) {
        m.y -= m.speedY * dt;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
      }
      const swayX = m.x + Math.sin(elapsed * m.swayFreq + m.phase) * m.swayAmp;
      ctx.beginPath();
      ctx.fillStyle = `rgba(244,217,166,${m.alpha.toFixed(3)})`;
      ctx.arc(swayX, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shooting star
    if (!opts.lite && !staticOnly) {
      if (!shooter) {
        nextShooterIn -= dt;
        if (nextShooterIn <= 0) {
          const fromRight = Math.random() < 0.5;
          const startX = fromRight ? width * (0.65 + Math.random() * 0.35) : Math.random() * width * 0.35;
          const startY = Math.random() * height * 0.25;
          const dirX = fromRight ? -1 : 1;
          const len = 90 + Math.random() * 50;
          const dist = Math.min(width * 0.65, 560);
          shooter = {
            x: startX,
            y: startY,
            vx: (dirX * dist) / 0.9,
            vy: (height * 0.14 + Math.random() * 60) / 0.9,
            len,
            age: 0,
            dur: 0.9,
          };
          nextShooterIn = 9 + Math.random() * 7;
        }
      } else {
        shooter.age += dt;
        const t = shooter.age / shooter.dur;
        if (t >= 1) {
          shooter = null;
        } else {
          const hx = shooter.x + shooter.vx * shooter.age;
          const hy = shooter.y + shooter.vy * shooter.age;
          const mag = Math.hypot(shooter.vx, shooter.vy) || 1;
          const tx = hx - (shooter.vx / mag) * shooter.len;
          const ty = hy - (shooter.vy / mag) * shooter.len;
          const alpha = Math.sin(t * Math.PI) * 0.85;
          const grad = ctx.createLinearGradient(hx, hy, tx, ty);
          grad.addColorStop(0, `rgba(244,217,166,${alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(244,217,166,0)');
          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }
    }

    if (!opts.lite && !staticOnly) {
      const shift = Math.min(60, getScrollY() * 0.04);
      canvas.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  };

  if (opts.reduced) {
    drawFrame(0, true);
    const onResize = (): void => {
      resize();
      drawFrame(0, true);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
    };
  }

  let resizeTimer: number | null = null;
  const onResize = (): void => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const oldW = width || 1;
      const oldH = height || 1;
      resize();
      for (const s of stars) {
        s.x = (s.x / oldW) * width;
        s.y = (s.y / oldH) * height;
      }
      for (const m of dust) {
        m.x = (m.x / oldW) * width;
        m.y = (m.y / oldH) * height;
      }
    }, 120);
  };

  window.addEventListener('resize', onResize, { passive: true });
  const unsub = subscribe((dt) => drawFrame(dt, false));

  return () => {
    unsub();
    window.removeEventListener('resize', onResize);
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
  };
};
