import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import './FloatingHearts.css';

interface FloatingHeartsProps {
  count: number;
  lite: boolean;
  seed?: number;
}

interface HeartSpec {
  size: number;
  dur: number;
  del: number;
  dx: number;
  rot: number;
  op: number;
  x: number;
  gold: boolean;
}

const seeded = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

export function FloatingHearts({ count, lite, seed = 1 }: FloatingHeartsProps) {
  const effectiveCount = useMemo(() => {
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 420;
    let n = isNarrow ? count * 0.7 : count;
    if (lite) n *= 0.5;
    return Math.max(2, Math.round(n));
  }, [count, lite]);

  const hearts = useMemo<HeartSpec[]>(() => {
    return Array.from({ length: effectiveCount }, (_, i) => {
      const k = seed * 100 + i * 7;
      const dur = 15 + seeded(k + 1) * 12;
      return {
        size: 8 + seeded(k) * 9,
        dur,
        del: -seeded(k + 2) * dur,
        dx: (seeded(k + 3) - 0.5) * 68,
        rot: (seeded(k + 4) - 0.5) * 52,
        op: 0.3 + seeded(k + 5) * 0.32,
        x: 2 + seeded(k + 6) * 94,
        gold: seeded(k + 8) < 0.32,
      };
    });
  }, [effectiveCount, seed]);

  return (
    <div className="float-hearts" aria-hidden="true">
      {hearts.map((h, i) => (
        <b
          key={i}
          style={
            {
              '--sz': `${h.size.toFixed(1)}px`,
              '--dur': `${h.dur.toFixed(2)}s`,
              '--del': `${h.del.toFixed(2)}s`,
              '--dx': `${h.dx.toFixed(1)}px`,
              '--rot': `${h.rot.toFixed(1)}deg`,
              '--op': h.op.toFixed(2),
              '--x': `${h.x.toFixed(1)}%`,
              '--hc': h.gold ? 'rgba(244,217,166,.55)' : 'rgba(227,105,127,.5)',
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 32 32">
            <use href="#h" />
          </svg>
        </b>
      ))}
    </div>
  );
}
