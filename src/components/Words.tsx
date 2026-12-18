import { Fragment } from 'react';
import type { CSSProperties } from 'react';

interface WordsProps {
  text: string;
  shown: boolean;
  nowrapTail?: string;
  stepMs?: number;
  baseDelayMs?: number;
  durationSec?: number;
  offsetY?: number;
  capTotalMs?: number;
  className?: string;
  tailClassName?: string;
}

export function Words({
  text,
  shown,
  nowrapTail,
  stepMs = 140,
  baseDelayMs = 0,
  durationSec = 0.9,
  offsetY = 14,
  capTotalMs,
  className = '',
  tailClassName = '',
}: WordsProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const totalUnits = words.length + (nowrapTail ? 1 : 0);
  const effectiveStep =
    capTotalMs && totalUnits > 1 ? Math.min(stepMs, Math.floor(capTotalMs / (totalUnits - 1))) : stepMs;

  const ariaFull = nowrapTail ? `${text} ${nowrapTail}` : text;

  const wrapStyle = {
    '--ws': `${effectiveStep}ms`,
    '--wb': `${baseDelayMs}ms`,
    '--wd': `${durationSec}s`,
    '--wy': `${offsetY}px`,
  } as CSSProperties;

  return (
    <span className={`words ${shown ? 'in' : ''} ${className}`.trim()} style={wrapStyle} aria-label={ariaFull}>
      {words.map((word, idx) => (
        <Fragment key={`${word}-${idx}`}>
          <span
            className="w"
            style={{ '--wi': idx } as CSSProperties}
            aria-hidden="true"
          >
            {word}
          </span>
          {idx < words.length - 1 || nowrapTail ? ' ' : null}
        </Fragment>
      ))}
      {nowrapTail ? (
        <span
          className={`w ${tailClassName}`.trim()}
          style={{ '--wi': words.length, whiteSpace: 'nowrap' } as CSSProperties}
          aria-hidden="true"
        >
          {nowrapTail}
        </span>
      ) : null}
    </span>
  );
}
