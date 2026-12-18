import './burst.css';

let layerEl: HTMLDivElement | null = null;
const heartPool: HTMLSpanElement[] = [];
const sparkPool: HTMLSpanElement[] = [];
const MAX_HEARTS = 26;
const MAX_SPARKS = 24;
const timers = new Set<number>();

const isReduced = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const ensureLayer = (): HTMLDivElement | null => {
  if (typeof document === 'undefined') return null;
  if (layerEl && document.body.contains(layerEl)) return layerEl;
  const el = document.createElement('div');
  el.className = 'burst-layer';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  layerEl = el;
  return el;
};

const acquireHeart = (): HTMLSpanElement | null => {
  const layer = ensureLayer();
  if (!layer) return null;

  let node = heartPool.find((h) => !h.dataset.busy);
  if (!node) {
    if (heartPool.length >= MAX_HEARTS) {
      node = heartPool.shift()!;
      heartPool.push(node);
    } else {
      node = document.createElement('span');
      node.className = 'p-heart';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 32 32');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#h');
      svg.appendChild(use);
      node.appendChild(svg);
      layer.appendChild(node);
      heartPool.push(node);
    }
  }
  node.dataset.busy = '1';
  node.classList.remove('is-burst', 'is-click');
  return node;
};

export const spawnClickHeart = (x: number, y: number): void => {
  if (isReduced()) return;
  const node = acquireHeart();
  if (!node) return;
  const size = 12 + Math.random() * 9;
  const gold = Math.random() < 0.36;
  node.style.setProperty('--sz', `${size.toFixed(1)}px`);
  node.style.setProperty('--c', gold ? '#f4d9a6' : '#e3697f');
  node.style.setProperty('--sx', `${x.toFixed(1)}px`);
  node.style.setProperty('--sy', `${y.toFixed(1)}px`);
  node.style.setProperty('--bx', `${((Math.random() - 0.5) * 44).toFixed(1)}px`);
  node.style.setProperty('--br', `${((Math.random() - 0.5) * 26).toFixed(1)}deg`);
  void node.offsetWidth;
  node.classList.add('is-click');

  const tid = window.setTimeout(() => {
    timers.delete(tid);
    node.dataset.busy = '';
    node.classList.remove('is-click');
  }, 2650);
  timers.add(tid);
};

export const burstHearts = (
  cx: number,
  cy: number,
  count: number,
  spread = 90,
  sizeScale = 1,
): void => {
  if (isReduced()) return;
  for (let i = 0; i < count; i += 1) {
    const tid = window.setTimeout(() => {
      timers.delete(tid);
      const node = acquireHeart();
      if (!node) return;
      const sx = cx + (Math.random() - 0.5) * 60;
      const sy = cy + (Math.random() - 0.5) * 48;
      const angle = Math.random() * Math.PI * 2;
      const dist = (0.35 + Math.random() * 0.75) * spread;
      const size = (11 + Math.random() * 9) * sizeScale;
      const dur = 1.2 + Math.random() * 0.55;
      const gold = Math.random() < 0.35;

      node.style.setProperty('--sz', `${size.toFixed(1)}px`);
      node.style.setProperty('--c', gold ? '#f4d9a6' : '#e3697f');
      node.style.setProperty('--sx', `${sx.toFixed(1)}px`);
      node.style.setProperty('--sy', `${sy.toFixed(1)}px`);
      node.style.setProperty('--bx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      node.style.setProperty('--by', `${(Math.sin(angle) * dist - 42).toFixed(1)}px`);
      node.style.setProperty('--br', `${((Math.random() - 0.5) * 46).toFixed(1)}deg`);
      node.style.setProperty('--dur', `${dur.toFixed(2)}s`);
      void node.offsetWidth;
      node.classList.add('is-burst');

      const endTid = window.setTimeout(() => {
        timers.delete(endTid);
        node.dataset.busy = '';
        node.classList.remove('is-burst');
      }, Math.ceil(dur * 1000) + 60);
      timers.add(endTid);
    }, i * 55);
    timers.add(tid);
  }
};

export const spawnSparkTrail = (cx: number, cy: number, count = 6): void => {
  if (isReduced()) return;
  const layer = ensureLayer();
  if (!layer) return;

  for (let i = 0; i < count; i += 1) {
    let node = sparkPool.find((s) => !s.dataset.busy);
    if (!node) {
      if (sparkPool.length >= MAX_SPARKS) {
        node = sparkPool.shift()!;
        sparkPool.push(node);
      } else {
        node = document.createElement('span');
        node.className = 'p-spark';
        layer.appendChild(node);
        sparkPool.push(node);
      }
    }
    node.dataset.busy = '1';
    node.classList.remove('is-go');
    const sx = cx + (Math.random() - 0.5) * 48;
    const sy = cy + (Math.random() - 0.5) * 20;
    const sz = 2 + Math.random() * 2;
    node.style.setProperty('--sz', `${sz.toFixed(1)}px`);
    node.style.setProperty('--c', Math.random() < 0.5 ? '#f4d9a6' : '#e3a893');
    node.style.setProperty('--sx', `${sx.toFixed(1)}px`);
    node.style.setProperty('--sy', `${sy.toFixed(1)}px`);
    node.style.setProperty('--bx', `${((Math.random() - 0.5) * 22).toFixed(1)}px`);
    void node.offsetWidth;
    node.classList.add('is-go');

    const captured = node;
    const tid = window.setTimeout(() => {
      timers.delete(tid);
      captured.dataset.busy = '';
      captured.classList.remove('is-go');
    }, 740);
    timers.add(tid);
  }
};

export const clearBursts = (): void => {
  timers.forEach((id) => window.clearTimeout(id));
  timers.clear();
  heartPool.forEach((n) => {
    n.dataset.busy = '';
    n.classList.remove('is-burst', 'is-click');
  });
  sparkPool.forEach((n) => {
    n.dataset.busy = '';
    n.classList.remove('is-go');
  });
};
