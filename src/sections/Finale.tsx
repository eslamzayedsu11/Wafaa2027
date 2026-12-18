import { useEffect, useRef, useState } from 'react';
import { FloatingHearts } from '../components/FloatingHearts';
import { Ornament } from '../components/Ornament';
import { Reveal } from '../components/Reveal';
import { createFireworksEngine } from '../engine/fireworks';
import type { FireworksController } from '../engine/fireworks';
import { TEXT } from '../text';
import './Finale.css';

export function YearRoll({ rolled }: { rolled: boolean }) {
  return (
    <div
      className={`year ${rolled ? 'is-rolled' : ''}`.trim()}
      aria-label={TEXT.finaleYear}
    >
      <span className="dg" aria-hidden="true">2</span>
      <span className="dg" aria-hidden="true">0</span>
      <span className="dg" aria-hidden="true">2</span>
      <span className="dg" aria-hidden="true">
        <span className="dg-col dg-col--last">
          <span>6</span>
          <span>7</span>
        </span>
      </span>
      <span className="year-sheen" aria-hidden="true" />
    </div>
  );
}

interface FinaleProps {
  lite: boolean;
  reduced: boolean;
}

export function Finale({ lite, reduced }: FinaleProps) {
  const secRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<FireworksController | null>(null);
  const [rolled, setRolled] = useState<boolean>(reduced);

  useEffect(() => {
    const sec = secRef.current;
    const canvas = canvasRef.current;
    if (!sec || !canvas) return;

    if (reduced) {
      setRolled(true);
      return;
    }

    const engine = createFireworksEngine(canvas, {
      lite,
      onBurst: (xNorm, yNorm, color) => {
        const fl = flashRef.current;
        if (!fl) return;
        fl.style.setProperty('--fx', `${(xNorm * 100).toFixed(1)}%`);
        fl.style.setProperty('--fy', `${(yNorm * 100).toFixed(1)}%`);
        fl.style.setProperty('--fc', color);
        fl.classList.remove('is-flash');
        void fl.offsetWidth;
        fl.classList.add('is-flash');
      },
    });
    engineRef.current = engine;

    let inView = false;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.intersectionRatio >= 0.15) {
          inView = true;
          setRolled(true);
          if (!document.hidden) engine.start();
        } else if (entry.intersectionRatio < 0.04) {
          inView = false;
          engine.stop(true);
        }
      },
      { threshold: [0, 0.04, 0.15, 0.4] },
    );

    observer.observe(sec);

    const onResize = (): void => engine.resize();
    const onVis = (): void => {
      if (document.hidden) {
        engine.stop(false);
      } else if (inView) {
        engine.start();
      }
    };

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      engine.destroy();
      engineRef.current = null;
    };
  }, [lite, reduced]);

  return (
    <section ref={secRef} className="finale-sec" id="finale">
      <div ref={flashRef} className="finale-flash" aria-hidden="true" />
      <canvas ref={canvasRef} className="finale-canvas" aria-hidden="true" />
      <FloatingHearts count={12} lite={lite} seed={11} />

      <div className="finale-stack">
        <Reveal index={0}>
          <YearRoll rolled={rolled} />
        </Reveal>

        <Reveal index={1}>
          <p className="final-line">{TEXT.finaleLine}</p>
        </Reveal>

        <Reveal index={2}>
          <p className="final-sub">{TEXT.finaleSub}</p>
        </Reveal>

        <Reveal index={3}>
          <Ornament />
        </Reveal>

        <Reveal index={4}>
          <p className="final-love">{TEXT.finaleLove}</p>
        </Reveal>
      </div>
    </section>
  );
}
