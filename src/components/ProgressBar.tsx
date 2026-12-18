import { useEffect, useRef } from 'react';
import { getScrollY, subscribe } from '../engine/raf';
import './ProgressBar.css';

export function ProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let last = -1;
    return subscribe(() => {
      const el = barRef.current;
      if (!el) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, getScrollY() / max));
      if (Math.abs(p - last) > 0.0005) {
        last = p;
        el.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    });
  }, []);

  return <div ref={barRef} className="progress-bar" aria-hidden="true" />;
}
