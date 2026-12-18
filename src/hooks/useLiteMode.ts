import { useEffect, useState } from 'react';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

const detectStaticLite = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as NavigatorWithHints;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) return true;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 3) return true;
  if (nav.connection?.saveData) return true;
  return false;
};

let latchedLite = detectStaticLite();

export const useLiteMode = (): boolean => {
  const [lite, setLite] = useState<boolean>(latchedLite);

  useEffect(() => {
    if (latchedLite) {
      document.documentElement.classList.add('lite');
      setLite(true);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];
    let probeRaf: number | null = null;

    const runProbe = (): void => {
      if (cancelled || latchedLite || document.hidden) return;
      let count = 0;
      let total = 0;
      let prev = 0;

      const step = (ts: number): void => {
        if (cancelled || latchedLite || document.hidden) return;
        if (prev > 0) {
          total += ts - prev;
          count += 1;
        }
        prev = ts;
        if (count >= 60) {
          const avg = total / count;
          if (avg > 24) {
            latchedLite = true;
            document.documentElement.classList.add('lite');
            setLite(true);
          }
          probeRaf = null;
          return;
        }
        probeRaf = requestAnimationFrame(step);
      };

      probeRaf = requestAnimationFrame(step);
    };

    timers.push(window.setTimeout(runProbe, 4000));
    timers.push(window.setTimeout(runProbe, 15000));

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      if (probeRaf !== null) cancelAnimationFrame(probeRaf);
    };
  }, []);

  return lite;
};
