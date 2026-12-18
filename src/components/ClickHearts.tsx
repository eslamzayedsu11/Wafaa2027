import { useEffect } from 'react';
import { spawnClickHeart } from './burst';

interface ClickHeartsProps {
  enabled: boolean;
}

export function ClickHearts({ enabled }: ClickHeartsProps) {
  useEffect(() => {
    if (!enabled) return;
    const onPointerDown = (e: PointerEvent): void => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          'button, a, textarea, input, canvas, .gate, .intro, .lightbox, .midnight-overlay',
        )
      ) {
        return;
      }
      spawnClickHeart(e.clientX, e.clientY);
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [enabled]);

  return null;
}
