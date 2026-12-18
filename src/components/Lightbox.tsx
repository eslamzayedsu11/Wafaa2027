import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { asset, GALLERY_ORDER, PHOTOS } from '../config';
import type { GalleryPhotoKey } from '../config';
import { TEXT } from '../text';
import './Lightbox.css';

export interface GalleryMeta {
  key: GalleryPhotoKey;
  cap: string;
  alt: string;
  slot: string;
}

export const GALLERY_ITEMS: readonly GalleryMeta[] = [
  { key: 'letter', cap: TEXT.letterCap, alt: TEXT.letterAlt, slot: '01' },
  { key: 'feature', cap: TEXT.featureCap, alt: TEXT.featureAlt, slot: '02' },
  ...TEXT.timeline.map((item, i) => ({
    key: item.key,
    cap: item.cap,
    alt: item.alt,
    slot: String(i + 3).padStart(2, '0'),
  })),
];

interface LightboxProps {
  activeKey: GalleryPhotoKey | null;
  reduced: boolean;
  onChangeKey: (key: GalleryPhotoKey) => void;
  onClose: (lastKey: GalleryPhotoKey) => void;
}

export function Lightbox({ activeKey, reduced, onChangeKey, onClose }: LightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    startTime: number;
    dx: number;
    dy: number;
  } | null>(null);

  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const idx = activeKey ? GALLERY_ORDER.indexOf(activeKey) : -1;
  const item = idx >= 0 ? GALLERY_ITEMS[idx] : null;

  const goPrev = useCallback(() => {
    if (idx < 0) return;
    const nextIdx = (idx - 1 + GALLERY_ORDER.length) % GALLERY_ORDER.length;
    onChangeKey(GALLERY_ORDER[nextIdx]);
  }, [idx, onChangeKey]);

  const goNext = useCallback(() => {
    if (idx < 0) return;
    const nextIdx = (idx + 1) % GALLERY_ORDER.length;
    onChangeKey(GALLERY_ORDER[nextIdx]);
  }, [idx, onChangeKey]);

  useEffect(() => {
    setImgFailed(false);
    if (idx < 0) return;
    // Preload neighbouring images
    const prevKey = GALLERY_ORDER[(idx - 1 + GALLERY_ORDER.length) % GALLERY_ORDER.length];
    const nextKey = GALLERY_ORDER[(idx + 1) % GALLERY_ORDER.length];
    [prevKey, nextKey].forEach((k) => {
      const preload = new Image();
      preload.src = asset(PHOTOS[k].src);
    });
  }, [idx]);

  useEffect(() => {
    if (!activeKey) {
      document.documentElement.classList.remove('lb-open');
      return;
    }
    document.documentElement.classList.add('lb-open');
    const raf = requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose(activeKey);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goPrev();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('lb-open');
    };
  }, [activeKey, goNext, goPrev, onClose]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!activeKey || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      dx: 0,
      dy: 0,
    };
    imgRef.current?.classList.add('is-dragging');
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.startX;
    d.dy = e.clientY - d.startY;
    if (imgRef.current && !reduced) {
      imgRef.current.style.transform = `translate3d(${d.dx.toFixed(1)}px, ${d.dy.toFixed(1)}px, 0)`;
    }
    if (bgRef.current && d.dy > 0) {
      const fade = Math.max(0.25, 1 - d.dy / 260);
      bgRef.current.style.background = `rgba(6, 2, 4, ${(0.92 * fade).toFixed(2)})`;
    }
  };

  const endDrag = (): void => {
    const d = dragRef.current;
    if (!d || !activeKey) return;
    dragRef.current = null;
    const elapsed = Math.max(1, performance.now() - d.startTime);
    const vx = d.dx / elapsed;

    if (imgRef.current) {
      imgRef.current.classList.remove('is-dragging');
      imgRef.current.style.transform = '';
    }
    if (bgRef.current) {
      bgRef.current.style.background = '';
    }

    if (d.dy > 90 && Math.abs(d.dy) > Math.abs(d.dx)) {
      onClose(activeKey);
      return;
    }

    // In RTL: swiping right (positive dx) or fast flick -> next (left side), swiping left -> prev
    if (d.dx > 48 || vx > 0.35) {
      goNext();
    } else if (d.dx < -48 || vx < -0.35) {
      goPrev();
    }
  };

  if (!activeKey || !item) return null;

  return (
    <div
      ref={bgRef}
      className="lightbox is-open"
      role="dialog"
      aria-modal="true"
      aria-label={item.cap}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(activeKey);
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        className="lb-close"
        aria-label={TEXT.galleryClose}
        onClick={() => onClose(activeKey)}
      >
        ✕
      </button>

      <button
        type="button"
        className="lb-nav lb-prev"
        aria-label={TEXT.galleryPrev}
        onClick={goPrev}
      >
        ›
      </button>

      <button
        type="button"
        className="lb-nav lb-next"
        aria-label={TEXT.galleryNext}
        onClick={goNext}
      >
        ‹
      </button>

      <div
        className="lb-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {imgFailed ? (
          <div className="lb-missing" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <use href="#h" />
            </svg>
            <span>{item.slot}</span>
          </div>
        ) : (
          <img
            ref={imgRef}
            className="lb-img"
            src={asset(PHOTOS[item.key].src)}
            alt={item.alt}
            onError={() => setImgFailed(true)}
            draggable={false}
          />
        )}
      </div>

      <div className="lb-meta">
        <p className="lb-counter">
          {idx + 1} / {GALLERY_ORDER.length}
        </p>
        <p className="lb-cap">{item.cap}</p>
      </div>
    </div>
  );
}
