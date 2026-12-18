import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Frame } from '../components/Frame';
import { Kicker } from '../components/Kicker';
import { Ornament } from '../components/Ornament';
import { Reveal } from '../components/Reveal';
import { asset, CONFIG, GALLERY_ORDER, PHOTOS } from '../config';
import type { GalleryPhotoKey } from '../config';
import { getCairoDaysTogether } from '../engine/clock';
import { getScrollY, subscribe } from '../engine/raf';
import { useReveal } from '../hooks/useReveal';
import { TEXT } from '../text';
import './Memories.css';

interface MemoriesProps {
  lite: boolean;
  reduced: boolean;
  pointerFine: boolean;
  onOpenPhoto: (key: GalleryPhotoKey, trigger: HTMLButtonElement) => void;
  registerFrameRef: (key: GalleryPhotoKey, el: HTMLButtonElement | null) => void;
}

function TimelineItem({
  item,
  index,
  onOpenPhoto,
  registerFrameRef,
  registerItemRef,
}: {
  item: (typeof TEXT.timeline)[number];
  index: number;
  onOpenPhoto: (key: GalleryPhotoKey, trigger: HTMLButtonElement) => void;
  registerFrameRef: (key: GalleryPhotoKey, el: HTMLButtonElement | null) => void;
  registerItemRef: (idx: number, el: HTMLLIElement | null) => void;
}) {
  const [revealRef, revealed] = useReveal<HTMLLIElement>();
  const isWide = item.key === 't7';

  return (
    <li
      ref={(el) => {
        revealRef.current = el;
        registerItemRef(index, el);
      }}
      data-reveal=""
      className={`rail-item ${isWide ? 'rail-item--wide' : ''}`.trim()}
      style={{ '--i': index % 2 } as React.CSSProperties}
    >
      <span className="rail-diamond" aria-hidden="true" />
      <div className="mem-card">
        <Frame
          ref={(el) => registerFrameRef(item.key, el)}
          photoKey={item.key}
          slotNumber={String(index + 2).padStart(2, '0')}
          alt={item.alt}
          cap={item.cap}
          aspect={isWide ? '16x9' : '4x5'}
          developed={revealed}
          showCaptionTag
          width={isWide ? 760 : 800}
          height={isWide ? 475 : 1000}
          onOpen={onOpenPhoto}
        />
        <p className="cap">{item.text}</p>
      </div>
    </li>
  );
}

export function Memories({
  lite,
  reduced,
  pointerFine,
  onOpenPhoto,
  registerFrameRef,
}: MemoriesProps) {
  const railRef = useRef<HTMLOListElement | null>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imgRefs = useRef<HTMLImageElement[]>([]);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const [featureRef, featureRevealed] = useReveal<HTMLDivElement>();
  const [daysRef, daysRevealed] = useReveal<HTMLDivElement>();

  const targetDays = useMemo(() => getCairoDaysTogether(CONFIG.TOGETHER_SINCE), []);
  const [displayDays, setDisplayDays] = useState<number>(0);

  // Preload and decode every gallery photo immediately on mount so scrolling is instant
  useEffect(() => {
    let cancelled = false;
    const preloads: HTMLImageElement[] = [];

    GALLERY_ORDER.forEach((key) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = asset(PHOTOS[key].src);
      preloads.push(img);
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // ignore decode rejections in older browsers
        });
      }
    });

    // Cache parallax image references once after mount
    const timer = window.setTimeout(() => {
      if (cancelled || !railRef.current) return;
      imgRefs.current = Array.from(
        railRef.current.querySelectorAll<HTMLImageElement>('.ph:not(.is-contain) img'),
      );
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      preloads.length = 0;
    };
  }, []);

  // Count up days together once visible
  useEffect(() => {
    if (targetDays === null || !daysRevealed) return;
    if (reduced) {
      setDisplayDays(targetDays);
      return;
    }
    let start: number | null = null;
    let rafId = 0;
    const dur = 2200;

    const step = (ts: number): void => {
      if (start === null) start = ts;
      const t = Math.min(1, (ts - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayDays(Math.round(targetDays * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayDays(targetDays);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targetDays, daysRevealed, reduced]);

  // Smooth scroll-linked rail progress & gentle parallax (only updates when scrollY changes)
  useEffect(() => {
    if (reduced) return;
    const rail = railRef.current;
    if (!rail) return;

    let lastY = -1;

    return subscribe(() => {
      const y = getScrollY();
      if (Math.abs(y - lastY) < 0.5) return;
      lastY = y;

      const vh = window.innerHeight;
      const r = rail.getBoundingClientRect();

      if (r.bottom > -160 && r.top < vh + 160) {
        const trigger = vh * 0.64;
        const p = Math.max(0, Math.min(1, (trigger - r.top) / Math.max(1, r.height)));
        rail.style.setProperty('--p', p.toFixed(4));

        const fillY = r.top + r.height * p;
        for (let i = 0; i < itemRefs.current.length; i += 1) {
          const li = itemRefs.current[i];
          if (!li) continue;
          const lr = li.getBoundingClientRect();
          li.classList.toggle('is-lit', fillY >= lr.top + 30);
        }

        if (!lite) {
          const imgs = imgRefs.current;
          for (let i = 0; i < imgs.length; i += 1) {
            const img = imgs[i];
            const parent = img.parentElement;
            if (!parent) continue;
            const fr = parent.getBoundingClientRect();
            if (fr.bottom < -60 || fr.top > vh + 60) continue;
            const center = fr.top + fr.height / 2;
            const norm = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.65)));
            img.style.setProperty('--py', `${(norm * 10).toFixed(1)}px`);
          }
        }
      }
    });
  }, [lite, reduced]);

  const onTiltMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!pointerFine || lite || reduced) return;
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const rotY = (nx - 0.5) * 10;
    const rotX = (0.5 - ny) * 10;
    el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
  };

  const onTiltLeave = (): void => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <section className="sec memories-sec" id="memories">
      <div className="col">
        <div className="memories-top">
          <Reveal index={0}>
            <Kicker>{TEXT.memoriesKicker}</Kicker>
          </Reveal>
          <Ornament className="memories-orn" />
          <Reveal index={1}>
            <h2 className="sec-title">{TEXT.memoriesTitle}</h2>
          </Reveal>
          <Reveal index={2}>
            <p className="sec-lede">{TEXT.memoriesLede}</p>
          </Reveal>

          {targetDays !== null ? (
            <div ref={daysRef} data-reveal="" className="together-pill">
              <span>{TEXT.togetherBefore}</span>
              <strong>{displayDays}</strong>
              <span>{TEXT.togetherAfter}</span>
            </div>
          ) : null}
        </div>

        <div ref={featureRef} data-reveal="" className="feature-wrap">
          <div className="feature-aura" aria-hidden="true" />
          <div
            ref={tiltRef}
            className="feature-tilt"
            onPointerMove={onTiltMove}
            onPointerLeave={onTiltLeave}
          >
            {!lite && pointerFine && !reduced ? (
              <span className="feature-sheen" aria-hidden="true" />
            ) : null}
            <Frame
              ref={(el) => registerFrameRef('feature', el)}
              photoKey="feature"
              slotNumber="01"
              alt={TEXT.featureAlt}
              cap={TEXT.featureCap}
              aspect="1x1"
              variant="feature"
              developed={featureRevealed}
              showCaptionTag
              width={860}
              height={860}
              onOpen={onOpenPhoto}
            />
          </div>
          <p className="feature-cap">{TEXT.featureText}</p>
        </div>

        <ol ref={railRef} className="rail">
          <span className="rail-line" aria-hidden="true" />
          <span className="rail-fill" aria-hidden="true" />

          {TEXT.timeline.map((item, idx) => (
            <TimelineItem
              key={item.key}
              item={item}
              index={idx}
              onOpenPhoto={onOpenPhoto}
              registerFrameRef={registerFrameRef}
              registerItemRef={(i, el) => {
                itemRefs.current[i] = el;
              }}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
