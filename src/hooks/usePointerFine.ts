import { useEffect, useState } from 'react';

const QUERY = '(pointer: fine)';

export const usePointerFine = (): boolean => {
  const [fine, setFine] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(QUERY);
    const update = (e: MediaQueryListEvent): void => setFine(e.matches);
    setFine(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return fine;
};
