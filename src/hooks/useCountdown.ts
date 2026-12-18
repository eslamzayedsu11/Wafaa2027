import { useEffect, useRef, useState } from 'react';
import { INITIAL_WAS_AFTER_TARGET, now, TARGET_MS } from '../engine/clock';

export interface CountdownState {
  done: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  under24h: boolean;
  under60s: boolean;
  justCrossedZero: boolean;
}

const computeState = (crossed: boolean): CountdownState => {
  const diff = TARGET_MS - now();
  if (diff <= 0) {
    return {
      done: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      under24h: true,
      under60s: false,
      justCrossedZero: crossed,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    done: false,
    days,
    hours,
    minutes,
    seconds,
    under24h: totalSec < 86400,
    under60s: totalSec < 60,
    justCrossedZero: false,
  };
};

export const useCountdown = (onCrossZero?: () => void): CountdownState => {
  const crossedRef = useRef<boolean>(false);
  const [state, setState] = useState<CountdownState>(() => computeState(false));
  const onCrossZeroRef = useRef(onCrossZero);
  onCrossZeroRef.current = onCrossZero;

  useEffect(() => {
    let timer: number | null = null;

    const schedule = (): void => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      if (document.hidden) return;
      const diff = TARGET_MS - now();
      if (diff <= 0) {
        const shouldFire = !INITIAL_WAS_AFTER_TARGET && !crossedRef.current;
        if (shouldFire) {
          crossedRef.current = true;
          setState(computeState(true));
          onCrossZeroRef.current?.();
        } else {
          setState(computeState(crossedRef.current));
        }
        return;
      }
      setState(computeState(false));
      const msToNext = (diff % 1000) || 1000;
      timer = window.setTimeout(schedule, Math.max(80, msToNext + 12));
    };

    const onVis = (): void => {
      if (document.hidden) {
        if (timer !== null) {
          window.clearTimeout(timer);
          timer = null;
        }
      } else {
        schedule();
      }
    };

    schedule();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return state;
};
