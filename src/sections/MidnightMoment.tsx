import { useCallback, useEffect, useRef, useState } from 'react';
import { createFireworksEngine } from '../engine/fireworks';
import { TEXT } from '../text';
import { YearRoll } from './Finale';
import './MidnightMoment.css';

interface MidnightMomentProps {
  open: boolean;
  lite: boolean;
  reduced: boolean;
  onDone: () => void;
}

export function MidnightMoment({ open, lite, reduced, onDone }: MidnightMomentProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'enter' | 'open' | 'leaving'>('enter');
  const [rolled, setRolled] = useState<boolean>(reduced);
  const closedRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const close = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    setPhase('leaving');
    timersRef.current.push(
      window.setTimeout(() => {
        onDone();
      }, 1200),
    );
  }, [onDone]);

  useEffect(() => {
    if (!open) return;
    closedRef.current = false;

    try {
      navigator.vibrate?.([30, 60, 30, 60, 120]);
    } catch {
      // ignore
    }

    const r1 = requestAnimationFrame(() => {
      setPhase('open');
      setRolled(true);
    });

    timersRef.current.push(window.setTimeout(close, 11000));

    let destroyFw = () => {};
    if (!reduced && canvasRef.current) {
      const engine = createFireworksEngine(canvasRef.current, {
        lite,
        launchMinMs: 350,
        launchMaxMs: 700,
      });
      engine.start();
      const onResize = (): void => engine.resize();
      window.addEventListener('resize', onResize, { passive: true });
      destroyFw = () => {
        window.removeEventListener('resize', onResize);
        engine.destroy();
      };
    }

    return () => {
      cancelAnimationFrame(r1);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      destroyFw();
    };
  }, [open, lite, reduced, close]);

  if (!open) return null;

  return (
    <div
      className={`midnight-overlay ${phase === 'open' ? 'is-open' : ''} ${phase === 'leaving' ? 'is-leaving' : ''}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label={TEXT.finaleYear}
      onClick={close}
    >
      {!reduced ? <canvas ref={canvasRef} className="midnight-canvas" aria-hidden="true" /> : null}
      <div className="midnight-content">
        <YearRoll rolled={rolled} />
        <p className="final-line">{TEXT.finaleLine}</p>
      </div>
    </div>
  );
}
