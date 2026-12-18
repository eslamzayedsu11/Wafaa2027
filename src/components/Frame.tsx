import { forwardRef, useEffect, useState } from 'react';
import { asset, PHOTOS } from '../config';
import type { GalleryPhotoKey } from '../config';
import './Frame.css';

interface FrameProps {
  photoKey: GalleryPhotoKey;
  slotNumber: string;
  alt: string;
  cap: string;
  aspect: '3x4' | '1x1' | '4x5' | '16x9';
  variant?: 'default' | 'letter' | 'feature';
  developed?: boolean;
  width: number;
  height: number;
  className?: string;
  showCaptionTag?: boolean;
  onOpen?: (key: GalleryPhotoKey, trigger: HTMLButtonElement) => void;
}

export const Frame = forwardRef<HTMLButtonElement, FrameProps>(function Frame(
  {
    photoKey,
    slotNumber,
    alt,
    cap,
    aspect,
    variant = 'default',
    developed = true,
    width,
    height,
    className = '',
    showCaptionTag = false,
    onOpen,
  },
  ref,
) {
  const [failed, setFailed] = useState<boolean>(false);
  const cfg = PHOTOS[photoKey];

  useEffect(() => {
    setFailed(false);
  }, [cfg.src]);

  const cls = [
    'frame',
    variant === 'letter' ? 'frame--letter' : '',
    variant === 'feature' ? 'frame--feature' : '',
    showCaptionTag ? 'frame--tagged' : '',
    developed ? 'is-developed' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const isContain = cfg.fit === 'contain';

  return (
    <button
      ref={ref}
      type="button"
      className={cls}
      data-photo={photoKey}
      data-cap={cap}
      aria-label={cap}
      onClick={(e) => onOpen?.(photoKey, e.currentTarget)}
    >
      <div
        className={`ph ph--${aspect} ${isContain ? 'is-contain' : ''}`.trim()}
        style={cfg.bg ? { background: cfg.bg } : undefined}
      >
        {failed ? (
          <div className="ph-missing" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <use href="#h" />
            </svg>
            <span>{slotNumber}</span>
          </div>
        ) : (
          <img
            src={asset(cfg.src)}
            alt={alt}
            width={width}
            height={height}
            decoding="async"
            loading="eager"
            style={{ objectPosition: cfg.pos }}
            onError={() => {
              console.warn(`Missing photo asset: ${cfg.src}`);
              setFailed(true);
            }}
          />
        )}
      </div>

      {showCaptionTag ? (
        <span className="frame-tag" aria-hidden="true">
          <span className="frame-tag-dot" />
          <span className="frame-tag-label">{cap}</span>
          <span className="frame-tag-num">{slotNumber}</span>
        </span>
      ) : null}
    </button>
  );
});
