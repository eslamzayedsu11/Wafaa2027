import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export interface UseRevealOptions {
  enabled?: boolean;
  threshold?: number;
  rootMargin?: string;
}

export const useReveal = <T extends HTMLElement>(
  options: UseRevealOptions = {},
): [RefObject<T | null>, boolean] => {
  const { enabled = true, threshold = 0.1, rootMargin = '0px 0px -8% 0px' } = options;
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState<boolean>(false);

  useEffect(() => {
    if (!enabled || revealed) return;
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('in');
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('in');
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, revealed, threshold, rootMargin]);

  return [ref, revealed];
};
