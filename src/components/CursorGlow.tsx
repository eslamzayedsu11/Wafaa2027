import { useEffect, useRef } from 'react';
import { subscribe } from '../engine/raf';
import './CursorGlow.css';

interface CursorGlowProps {
  active: boolean;
}

export function CursorGlow({ active }: CursorGlowProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;
    let tx = -999;
    let ty = -999;
    let cx = -999;
    let cy = -999;
    let shown = false;

    const onMove = (e: PointerEvent): void => {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        cx = tx;
        cy = ty;
        ref.current?.classList.add('is-on');
      }
    };

    const onLeave = (): void => {
      shown = false;
      ref.current?.classList.remove('is-on');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });

    const unsub = subscribe(() => {
      const el = ref.current;
      if (!el || !shown) return;
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    });

    return () => {
      unsub();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [active]);

  if (!active) return null;
  return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
}
