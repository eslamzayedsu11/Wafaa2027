import { subscribe } from './raf';

const PALETTE = ['#f4d9a6', '#fff1cf', '#e3a893', '#e3b0a0', '#ff7a9a', '#c98a6b'];
const HEART_PALETTE = ['#ff7a9a', '#e3697f', '#f4d9a6'];

interface Point {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  width: number;
  color: string;
  gravity: number;
  dragX: number;
  dragY: number;
  trail: Point[];
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Point[];
}

interface Glow {
  x: number;
  y: number;
  r: number;
  color: string;
  age: number;
  dur: number;
}

export interface FireworksOptions {
  lite: boolean;
  launchMinMs?: number;
  launchMaxMs?: number;
  onBurst?: (xNorm: number, yNorm: number, color: string) => void;
}

export interface FireworksController {
  start: () => void;
  stop: (clear?: boolean) => void;
  resize: () => void;
  destroy: () => void;
}

const hexToRgba = (hex: string, alpha: number): string => {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
};

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const createFireworksEngine = (
  canvas: HTMLCanvasElement,
  opts: FireworksOptions,
): FireworksController => {
  const ctx = canvas.getContext('2d');
  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, opts.lite ? 1.5 : 2);

  const rockets: Rocket[] = [];
  const particles: Particle[] = [];
  const glows: Glow[] = [];

  let running = false;
  let unsub: (() => void) | null = null;
  let launchTimer = 0;
  let pendingSecond: number | null = null;

  const launchMin = (opts.launchMinMs ?? 700) / 1000;
  const launchMax = (opts.launchMaxMs ?? 1500) / 1000;

  const resize = (): void => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect?.width ?? window.innerWidth));
    height = Math.max(1, Math.floor(rect?.height ?? window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, opts.lite ? 1.5 : 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const spawnBurst = (cx: number, cy: number, baseColor?: string): void => {
    const roll = Math.random();
    const isHeart = roll < 0.25;
    const isWillow = !opts.lite && !isHeart && roll < 0.45;

    const mainColor = isHeart
      ? pick(HEART_PALETTE)
      : isWillow
        ? '#f4d9a6'
        : baseColor ?? pick(PALETTE);

    const power = 130 + Math.random() * 160;
    glows.push({
      x: cx,
      y: cy,
      r: power * 0.88,
      color: mainColor,
      age: 0,
      dur: 0.55,
    });

    opts.onBurst?.(cx / width, cy / height, mainColor);

    if (isHeart) {
      const count = opts.lite ? 46 : 90;
      const scale = (power * 0.055);
      for (let i = 0; i < count; i += 1) {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        const jitter = 0.92 + Math.random() * 0.16;
        particles.push({
          x: cx,
          y: cy,
          vx: hx * scale * jitter,
          vy: hy * scale * jitter,
          life: 0,
          maxLife: 1.3 + Math.random() * 0.7,
          width: 1.3 + Math.random() * 1.1,
          color: pick(HEART_PALETTE),
          gravity: 46,
          dragX: 0.85,
          dragY: 0.42,
          trail: [{ x: cx, y: cy }],
        });
      }
      return;
    }

    if (isWillow) {
      const count = 60;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.3 + Math.random() * 0.55) * power * 0.72;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 2.4 + Math.random() * 0.8,
          width: 1.2 + Math.random() * 0.9,
          color: Math.random() < 0.25 ? '#fff1cf' : '#f4d9a6',
          gravity: 164,
          dragX: 0.75,
          dragY: 0.25,
          trail: [{ x: cx, y: cy }],
        });
      }
      return;
    }

    const baseCount = opts.lite ? 36 + Math.floor(Math.random() * 22) : 72 + Math.floor(Math.random() * 43);
    for (let i = 0; i < baseCount; i += 1) {
      const angle = (i / baseCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const speed = (0.42 + Math.random() * 0.66) * power;
      const color = Math.random() < 0.24 ? '#fff3e4' : mainColor;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 1.05 + Math.random() * 1.2,
        width: 1.1 + Math.random() * 1.2,
        color,
        gravity: 82,
        dragX: 0.85,
        dragY: 0.3,
        trail: [{ x: cx, y: cy }],
      });
    }
  };

  const launchRocket = (): void => {
    const x = width * (0.12 + Math.random() * 0.76);
    const y = height + 14;
    const targetY = height * (0.1 + Math.random() * 0.24);
    const upSpeed = height * (0.55 + Math.random() * 0.23);
    rockets.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 48,
      vy: -Math.max(320, upSpeed),
      targetY,
      color: pick(PALETTE),
      trail: [{ x, y }],
    });
  };

  const scheduleNext = (): void => {
    launchTimer = launchMin + Math.random() * (launchMax - launchMin);
  };

  const step = (dt: number): void => {
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    // Launch cadence
    launchTimer -= dt;
    if (launchTimer <= 0) {
      launchRocket();
      if (Math.random() < 0.35 && pendingSecond === null) {
        pendingSecond = 0.22;
      }
      scheduleNext();
    }
    if (pendingSecond !== null) {
      pendingSecond -= dt;
      if (pendingSecond <= 0) {
        launchRocket();
        pendingSecond = null;
      }
    }

    // Update & draw glows
    for (let i = glows.length - 1; i >= 0; i -= 1) {
      const g = glows[i];
      g.age += dt;
      const t = g.age / g.dur;
      if (t >= 1) {
        glows.splice(i, 1);
        continue;
      }
      const alpha = (1 - t) * 0.24;
      const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
      grad.addColorStop(0, hexToRgba(g.color, alpha));
      grad.addColorStop(1, hexToRgba(g.color, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & draw rockets
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 120 * dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      if (r.trail.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = hexToRgba(r.color, 0.7);
        ctx.lineWidth = 1.6;
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let j = 1; j < r.trail.length; j += 1) {
          ctx.lineTo(r.trail[j].x, r.trail[j].y);
        }
        ctx.stroke();
      }

      if (r.y <= r.targetY || r.vy >= -40) {
        rockets.splice(i, 1);
        spawnBurst(r.x, r.y, r.color);
      }
    }

    // Update & draw particles
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      const dragXF = Math.pow(p.dragX, dt);
      const dragYF = Math.pow(p.dragY, dt);
      p.vx *= dragXF;
      p.vy = p.vy * dragYF + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 10) p.trail.shift();

      const progress = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - Math.pow(progress, 1.45));

      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = hexToRgba(p.color, alpha);
        ctx.lineWidth = p.width;
        ctx.lineCap = 'round';
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let j = 1; j < p.trail.length; j += 1) {
          ctx.lineTo(p.trail[j].x, p.trail[j].y);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = hexToRgba(p.color, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.width, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalCompositeOperation = 'source-over';
  };

  const start = (): void => {
    if (running) return;
    running = true;
    resize();
    // Start with two explosions already in the air
    spawnBurst(width * (0.28 + Math.random() * 0.14), height * (0.18 + Math.random() * 0.12));
    spawnBurst(width * (0.58 + Math.random() * 0.16), height * (0.2 + Math.random() * 0.14));
    scheduleNext();
    unsub = subscribe(step);
  };

  const stop = (clear = true): void => {
    if (unsub) {
      unsub();
      unsub = null;
    }
    running = false;
    pendingSecond = null;
    if (clear) {
      rockets.length = 0;
      particles.length = 0;
      glows.length = 0;
      ctx?.clearRect(0, 0, width, height);
    }
  };

  const destroy = (): void => {
    stop(true);
  };

  return { start, stop, resize, destroy };
};
