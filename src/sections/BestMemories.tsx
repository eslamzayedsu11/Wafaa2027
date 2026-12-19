import { useCallback, useEffect, useRef, useState } from 'react';
import { Ornament } from '../components/Ornament';
import { asset } from '../config';
import { TEXT } from '../text';
import './BestMemories.css';

interface BestMemoryItem {
  id: string;
  src: string;
  fallbackSrc: string;
  alt: string;
  pos: string;
  fit?: 'cover' | 'contain';
  bg?: string;
}

const BEST_MEMORIES: readonly BestMemoryItem[] = [
  {
    id: 'mem-19',
    src: 'photos/best/mem-19.jpg',
    fallbackSrc: 'assets/aistudio/20260326_202212_60fb1717.jpg',
    alt: 'إسلام ووفاء بيضحكوا سوا في الخطوبة',
    pos: '50% 30%',
  },
  {
    id: 'mem-14',
    src: 'photos/best/mem-14.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0595_fb13ee92.jpg',
    alt: 'إيدينا سوا على البوكيه - إنت البداية ومسك الختام',
    pos: '50% 50%',
  },
  {
    id: 'mem-11',
    src: 'photos/best/mem-11.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0900_8b63c7f8.jpg',
    alt: 'إسلام ووفاء في الخطوبة وسط الورد',
    pos: '50% 42%',
  },
  {
    id: 'mem-16',
    src: 'photos/best/mem-16.jpg',
    fallbackSrc: 'assets/aistudio/Picsart_26-03-24_00-58-22-655_00670154.png',
    alt: 'نصيبي اللي كنت مستنيه - إسلام ووفاء',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#efe6d8',
  },
  {
    id: 'mem-01',
    src: 'photos/best/mem-01.jpg',
    fallbackSrc: 'assets/aistudio/file_00000000d7dc82108bbe2b0f1f07ad74_439f0bc4.webp',
    alt: 'صورة لوفاء',
    pos: '50% 24%',
  },
  {
    id: 'mem-02',
    src: 'photos/best/mem-02.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20251022-WA0005_dbb4e2b1.jpg',
    alt: 'إسلام ووفاء بالليل',
    pos: '50% 50%',
  },
  {
    id: 'mem-03',
    src: 'photos/best/mem-03.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260522-WA0076_11ee2954.jpg',
    alt: 'صورة لوفاء',
    pos: '50% 28%',
  },
  {
    id: 'mem-04',
    src: 'photos/best/mem-04.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20250815-WA0045_5255802a.jpg',
    alt: 'إسلام ووفاء مع التورتة',
    pos: '50% 44%',
  },
  {
    id: 'mem-05',
    src: 'photos/best/mem-05.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260110-WA0004_89d279ba.jpg',
    alt: 'كولاج لوفاء',
    pos: '50% 50%',
  },
  {
    id: 'mem-06',
    src: 'photos/best/mem-06.jpg',
    fallbackSrc: 'assets/aistudio/IMG20251104234913_2f0ce860.jpg',
    alt: 'مكالمة فيديو إسلام ووفاء',
    pos: '50% 52%',
  },
  {
    id: 'mem-07',
    src: 'photos/best/mem-07.jpg',
    fallbackSrc: 'assets/aistudio/IMG20250807055450_5d624058.jpg',
    alt: 'وفاء قدام البحر وقت الغروب',
    pos: '50% 58%',
  },
  {
    id: 'mem-08',
    src: 'photos/best/mem-08.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0901_7f83a5f1.jpg',
    alt: 'إسلام ووفاء في الخطوبة',
    pos: '50% 34%',
  },
  {
    id: 'mem-09',
    src: 'photos/best/mem-09.jpg',
    fallbackSrc: 'assets/aistudio/IMG_20260331_043407_0000_bf15ae8e.jpg',
    alt: 'كولاج لوفاء يوم الخطوبة',
    pos: '50% 50%',
  },
  {
    id: 'mem-10',
    src: 'photos/best/mem-10.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0413_e2d94ff2.jpg',
    alt: 'سيلفي إسلام ووفاء مع البوكيه',
    pos: '50% 36%',
  },
  {
    id: 'mem-12',
    src: 'photos/best/mem-12.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0903_1_5d5a2ecc.jpg',
    alt: 'صورة مراية إسلام ووفاء 26 مارس 2026',
    pos: '50% 40%',
  },
  {
    id: 'mem-13',
    src: 'photos/best/mem-13.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0906_ada2a24f.jpg',
    alt: 'وفاء بفستان الخطوبة',
    pos: '50% 34%',
  },
  {
    id: 'mem-15',
    src: 'photos/best/mem-15.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20260327-WA0450_22dbece2.jpg',
    alt: 'إسلام ووفاء بيوروا الدبل',
    pos: '50% 42%',
  },
  {
    id: 'mem-17',
    src: 'photos/best/mem-17.jpg',
    fallbackSrc: 'assets/aistudio/IMG20260324180532_0b911be7.jpg',
    alt: 'إسلام ووفاء مع علبة الشبكة',
    pos: '50% 34%',
  },
  {
    id: 'mem-18',
    src: 'photos/best/mem-18.jpg',
    fallbackSrc: 'assets/aistudio/IMG20260324175822_17ee6907.jpg',
    alt: 'إسلام ووفاء يوم الشبكة',
    pos: '50% 26%',
  },
  {
    id: 'mem-20',
    src: 'photos/best/mem-20.jpg',
    fallbackSrc: 'assets/aistudio/Picsart_24-11-18_02-07-03-225_fe6b7c18.jpg',
    alt: 'إيدينا في إيد بعض لآخر يوم في عمري',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#141013',
  },
  {
    id: 'mem-21',
    src: 'photos/best/mem-21.jpg',
    fallbackSrc: 'assets/aistudio/Snapchat-108197741_a232596e.jpg',
    alt: 'إسلام ووفاء بالليل',
    pos: '50% 42%',
  },
  {
    id: 'mem-22',
    src: 'photos/best/mem-22.jpg',
    fallbackSrc: 'assets/aistudio/IMG20241221120232_16ce625a.jpg',
    alt: 'صورة قلب على الموبايل',
    pos: '50% 78%',
  },
  {
    id: 'mem-23',
    src: 'photos/best/mem-23.jpg',
    fallbackSrc: 'assets/aistudio/IMG_________________3393fe88.jpg',
    alt: 'اسم وفاء بالحنة',
    pos: '50% 62%',
  },
  {
    id: 'mem-24',
    src: 'photos/best/mem-24.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20250814-WA0078_4243df0e.jpg',
    alt: 'سيلفي إسلام ووفاء',
    pos: '50% 35%',
  },
  {
    id: 'mem-25',
    src: 'photos/best/mem-25.jpg',
    fallbackSrc: 'assets/aistudio/IMG_20251006_000513_556_ca2130c5.webp',
    alt: 'وفاء بالليل قدام البحر',
    pos: '50% 48%',
  },
  {
    id: 'mem-26',
    src: 'photos/best/mem-26.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20250814-WA0073_9665b04a.jpg',
    alt: 'قعدتنا الحلوة',
    pos: '50% 32%',
  },
  {
    id: 'mem-27',
    src: 'photos/best/mem-27.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20250814-WA0043_9210d3c4.jpg',
    alt: 'إسلام ووفاء على البحر',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#131d24',
  },
  {
    id: 'mem-28',
    src: 'photos/best/mem-28.jpg',
    fallbackSrc: 'assets/aistudio/Snapchat-1202716424_1acbd11d.jpg',
    alt: 'سيلفي إسلام ووفاء في الشمس',
    pos: '50% 48%',
  },
  {
    id: 'mem-29',
    src: 'photos/best/mem-29.jpg',
    fallbackSrc: 'assets/aistudio/IMG20251030185049_23d1f8fb.jpg',
    alt: 'قعدتنا سوا',
    pos: '42% 32%',
  },
];

function shuffleItems(
  items: readonly BestMemoryItem[],
  avoidFirstId?: string,
): BestMemoryItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirstId && arr.length > 1 && arr[0].id === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function CornerFlourish({ className }: { className: string }) {
  return (
    <svg
      className={`bm-corner ${className}`}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 26V8C2 4.686 4.686 2 8 2H26"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M6.5 18V9.5C6.5 7.843 7.843 6.5 9.5 6.5H18"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="9.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

interface BestMemoriesProps {
  reduced: boolean;
}

interface DeckState {
  order: BestMemoryItem[];
  index: number;
  uid: number;
}

type CardPhase = 'idle' | 'erasing' | 'entering';

const SWIPE_THRESHOLD_PX = 64;
const FLICK_VELOCITY = 0.34;
const ERASE_DURATION_MS = 380;
const ENTER_DURATION_MS = 520;

export function BestMemories({ reduced }: BestMemoriesProps) {
  const [deck, setDeck] = useState<DeckState>(() => ({
    order: shuffleItems(BEST_MEMORIES),
    index: 0,
    uid: 1,
  }));
  const [phase, setPhase] = useState<CardPhase>('idle');
  const [dragX, setDragX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [wipeDir, setWipeDir] = useState<'left' | 'right'>('left');
  const [hasSwiped, setHasSwiped] = useState<boolean>(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const busyRef = useRef<boolean>(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    locked: 'none' | 'h' | 'v';
    lastX: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTime: 0,
    locked: 'none',
    lastX: 0,
  });

  const current = deck.order[deck.index];

  // Preload upcoming 2 images so every swipe reveals instantaneously
  useEffect(() => {
    const next1 = deck.order[(deck.index + 1) % deck.order.length];
    const next2 = deck.order[(deck.index + 2) % deck.order.length];
    [next1, next2].forEach((item) => {
      if (!item) return;
      const img = new Image();
      img.src = asset(item.src);
    });
  }, [deck.order, deck.index]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const advanceDeck = useCallback(
    (dir: 'left' | 'right') => {
      if (busyRef.current) return;
      busyRef.current = true;
      setHasSwiped(true);
      setWipeDir(dir);
      setDragX(0);
      setIsDragging(false);

      const commitNext = () => {
        setDeck((prev) => {
          const nextIdx = prev.index + 1;
          if (nextIdx >= prev.order.length) {
            const lastId = prev.order[prev.order.length - 1]?.id;
            return {
              order: shuffleItems(BEST_MEMORIES, lastId),
              index: 0,
              uid: prev.uid + 1,
            };
          }
          return {
            order: prev.order,
            index: nextIdx,
            uid: prev.uid + 1,
          };
        });
      };

      if (reduced) {
        commitNext();
        busyRef.current = false;
        setPhase('idle');
        return;
      }

      setPhase('erasing');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        commitNext();
        setPhase('entering');
        timerRef.current = window.setTimeout(() => {
          setPhase('idle');
          busyRef.current = false;
        }, ENTER_DURATION_MS);
      }, ERASE_DURATION_MS);
    },
    [reduced],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busyRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      locked: 'none',
      lastX: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (d.locked === 'none') {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dx) >= Math.abs(dy)) {
        d.locked = 'h';
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore unsupported capture
        }
      } else {
        d.locked = 'v';
        return;
      }
    }

    if (d.locked === 'h') {
      d.lastX = dx;
      setDragX(dx);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;

    const wasHorizontal = d.locked === 'h';
    const dx = d.lastX;
    const elapsed = Math.max(1, performance.now() - d.startTime);
    const velocity = Math.abs(dx) / elapsed;

    d.active = false;
    d.locked = 'none';
    d.lastX = 0;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore unsupported capture release
    }

    if (!wasHorizontal) return;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX || velocity >= FLICK_VELOCITY) {
      advanceDeck(dx < 0 ? 'left' : 'right');
    } else {
      setIsDragging(false);
      setDragX(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      advanceDeck('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      advanceDeck('right');
    }
  };

  // Compute live drag wipe styling ONLY while actively dragging
  const width = viewportRef.current?.clientWidth || 360;
  const dragProgress = isDragging ? Math.min(1, Math.abs(dragX) / (width * 0.62)) : 0;
  const dragDir: 'left' | 'right' = dragX < 0 ? 'left' : 'right';

  const cardStyle: React.CSSProperties | undefined = isDragging
    ? (() => {
        const stop = dragProgress * 100;
        const fadeStart = Math.max(0, stop - 12);
        const fadeEnd = Math.min(100, stop + 22);
        const side = dragDir === 'left' ? 'to left' : 'to right';
        const mask = `linear-gradient(${side}, transparent ${fadeStart}%, rgba(0,0,0,0.42) ${stop}%, #000 ${fadeEnd}%)`;
        return {
          transform: `translate3d(${dragX * 0.42}px, ${Math.abs(dragX) * 0.04}px, 0) rotate(${dragX * 0.022}deg) scale(${1 - dragProgress * 0.05})`,
          opacity: Math.max(0.08, 1 - dragProgress * 0.88),
          filter: dragProgress > 0.15 ? `blur(${dragProgress * 3.5}px)` : undefined,
          WebkitMaskImage: mask,
          maskImage: mask,
          transition: 'none',
        };
      })()
    : undefined;

  const imgSrc = failedIds[current.id] ? asset(current.fallbackSrc) : asset(current.src);
  const formattedIndex = String(deck.index + 1).padStart(2, '0');
  const formattedTotal = String(deck.order.length).padStart(2, '0');

  const cardClass = [
    'bm-card',
    phase === 'erasing' ? `is-erasing is-erasing--${wipeDir}` : '',
    phase === 'entering' ? 'is-entering' : '',
    isDragging ? 'is-dragging' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className="sec bm-sec" id="best-memories" aria-labelledby="bm-heading">
      <div className="col bm-col">
        <div className="bm-head">
          <span className="bm-kicker">{TEXT.memoriesKicker}</span>
          <Ornament className="bm-orn" />
          <h2 id="bm-heading" className="sec-title bm-title">
            {TEXT.bestMemoriesTitle}
          </h2>
        </div>

        <div
          ref={viewportRef}
          className="bm-viewport"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={TEXT.bestMemoriesTitle}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <div className="bm-aura" aria-hidden="true" />

          <div key={deck.uid} className={cardClass} style={cardStyle}>
            <div className="bm-frame">
              <span className="bm-clasp" aria-hidden="true" />
              <CornerFlourish className="bm-corner--tr" />
              <CornerFlourish className="bm-corner--tl" />
              <CornerFlourish className="bm-corner--br" />
              <CornerFlourish className="bm-corner--bl" />

              <div
                className={`bm-photo-window ${current.fit === 'contain' ? 'is-contain' : ''}`.trim()}
                style={current.bg ? { background: current.bg } : undefined}
              >
                <img
                  className="bm-photo"
                  src={imgSrc}
                  alt={current.alt}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  style={{ objectPosition: current.pos }}
                  onError={() => {
                    if (!failedIds[current.id]) {
                      setFailedIds((prev) => ({ ...prev, [current.id]: true }));
                    }
                  }}
                />
                <span className="bm-photo-vignette" aria-hidden="true" />
                {phase === 'entering' ? <span className="bm-sheen" aria-hidden="true" /> : null}
              </div>

              <div className="bm-card-foot" aria-hidden="true">
                <span className="bm-foot-line" />
                <span className="bm-foot-counter">
                  <svg className="bm-foot-heart" viewBox="0 0 32 32">
                    <use href="#h" fill="url(#bigHeartGrad)" />
                  </svg>
                  <span className="bm-foot-nums">
                    {formattedIndex} / {formattedTotal}
                  </span>
                </span>
                <span className="bm-foot-line" />
              </div>
            </div>

            {isDragging && dragProgress > 0.06 ? (
              <span
                className={`bm-erase-glow bm-erase-glow--${dragDir}`}
                style={
                  dragDir === 'left'
                    ? { right: `${Math.min(96, dragProgress * 100)}%` }
                    : { left: `${Math.min(96, dragProgress * 100)}%` }
                }
                aria-hidden="true"
              />
            ) : null}
          </div>
        </div>

        <div className="bm-controls">
          <button
            type="button"
            className="bm-nav-btn"
            aria-label={TEXT.galleryNext}
            onClick={() => advanceDeck('right')}
            disabled={phase === 'erasing'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>

          <p className={`bm-hint ${hasSwiped ? 'is-soft' : ''}`.trim()}>
            <span className="bm-hint-arrow bm-hint-arrow--r" aria-hidden="true">
              ›
            </span>
            <span>{TEXT.bestMemoriesHint}</span>
            <span className="bm-hint-arrow bm-hint-arrow--l" aria-hidden="true">
              ‹
            </span>
          </p>

          <button
            type="button"
            className="bm-nav-btn"
            aria-label={TEXT.galleryNext}
            onClick={() => advanceDeck('left')}
            disabled={phase === 'erasing'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
