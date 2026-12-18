export type RafCallback = (dt: number, now: number) => void;

const subscribers = new Set<RafCallback>();
let rafId: number | null = null;
let lastTime = 0;
let scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let scrollListening = false;

const onScroll = (): void => {
  scrollY = window.scrollY || document.documentElement.scrollTop || 0;
};

const ensureScrollListener = (): void => {
  if (scrollListening || typeof window === 'undefined') return;
  scrollY = window.scrollY || 0;
  window.addEventListener('scroll', onScroll, { passive: true });
  scrollListening = true;
};

export const getScrollY = (): number => {
  ensureScrollListener();
  return scrollY;
};

export const syncScrollY = (): number => {
  if (typeof window === 'undefined') return 0;
  scrollY = window.scrollY || document.documentElement.scrollTop || 0;
  return scrollY;
};

const tick = (time: number): void => {
  if (document.hidden || subscribers.size === 0) {
    rafId = null;
    lastTime = 0;
    return;
  }
  const dt = lastTime ? Math.min(0.05, Math.max(0.001, (time - lastTime) / 1000)) : 0.016;
  lastTime = time;

  subscribers.forEach((cb) => {
    cb(dt, time);
  });

  if (subscribers.size > 0 && !document.hidden) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = null;
    lastTime = 0;
  }
};

const startLoop = (): void => {
  if (rafId !== null || document.hidden || subscribers.size === 0) return;
  lastTime = 0;
  rafId = requestAnimationFrame(tick);
};

const onVisibilityChange = (): void => {
  if (document.hidden) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = 0;
    }
  } else if (subscribers.size > 0) {
    startLoop();
  }
};

let visListening = false;

export const subscribe = (cb: RafCallback): (() => void) => {
  ensureScrollListener();
  if (!visListening && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
    visListening = true;
  }
  subscribers.add(cb);
  startLoop();

  return () => {
    subscribers.delete(cb);
    if (subscribers.size === 0 && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = 0;
    }
  };
};
