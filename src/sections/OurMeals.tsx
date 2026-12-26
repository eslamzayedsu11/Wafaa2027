import { useCallback, useEffect, useRef, useState } from 'react';
import { Ornament } from '../components/Ornament';
import { asset } from '../config';
import { TEXT } from '../text';
import './BestMemories.css';

interface MealItem {
  id: string;
  src: string;
  fallbackSrc: string;
  alt: string;
  pos: string;
  fit?: 'cover' | 'contain';
  bg?: string;
}

const OUR_MEALS: readonly MealItem[] = [
  {
    id: 'meal-01',
    src: 'photos/meals/meal-01.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0032_08a2ea67.jpg',
    alt: 'كريب بالجبنة والزيتون',
    pos: '50% 48%',
  },
  {
    id: 'meal-02',
    src: 'photos/meals/meal-02.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0022_1b1e2f2d.jpg',
    alt: 'ساندوتش كريسبي وان سماش قدام اللابتوب',
    pos: '50% 58%',
  },
  {
    id: 'meal-03',
    src: 'photos/meals/meal-03.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0031_d5aa10b2.jpg',
    alt: 'كريب مع كاتشب هاينز',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-04',
    src: 'photos/meals/meal-04.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0019_52212b83.jpg',
    alt: 'طاجن مكرونة بشاميل',
    pos: '50% 55%',
  },
  {
    id: 'meal-05',
    src: 'photos/meals/meal-05.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0036_3fcec57a.jpg',
    alt: 'طاجنين مكرونة بشاميل سوا',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-06',
    src: 'photos/meals/meal-06.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0029_7886dea2.jpg',
    alt: 'صينية مكرونة بشاميل بيتي',
    pos: '50% 48%',
  },
  {
    id: 'meal-07',
    src: 'photos/meals/meal-07.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0037_2cdfe1bf.jpg',
    alt: 'وجبة شاورما وبطاطس ومخلل',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-08',
    src: 'photos/meals/meal-08.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0033_9f08d573.jpg',
    alt: 'صينيتين بيتزا وفطير بيتي',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-09',
    src: 'photos/meals/meal-09.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0030_b57913b9.jpg',
    alt: 'صينية مكرونة بشاميل محمرة',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-10',
    src: 'photos/meals/meal-10.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0034_251aea81.jpg',
    alt: 'صينية مكرونة بشاميل متقطعة',
    pos: '50% 50%',
  },
  {
    id: 'meal-11',
    src: 'photos/meals/meal-11.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0028_1b1b231e.jpg',
    alt: 'حمام وبط ورز وشوربة',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-12',
    src: 'photos/meals/meal-12.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0026_3b16d24c.jpg',
    alt: 'بيتزا بيتي مدورة بالزيتون والفلفل',
    pos: '50% 50%',
  },
  {
    id: 'meal-13',
    src: 'photos/meals/meal-13.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0025_b5cb6d63.jpg',
    alt: 'بيتزا بيتي مستطيلة بالزيتون والفلفل',
    pos: '50% 50%',
  },
  {
    id: 'meal-14',
    src: 'photos/meals/meal-14.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0027_bd15d7b5.jpg',
    alt: 'بط محمر في الفرن',
    pos: '50% 50%',
  },
  {
    id: 'meal-15',
    src: 'photos/meals/meal-15.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0038_11176773.jpg',
    alt: 'فطار مصري فول وبطاطس وبيض ومخلل',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-16',
    src: 'photos/meals/meal-16.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0024_48486261.jpg',
    alt: 'بيتزتين ووجبتين شاورما مع صوصات',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-17',
    src: 'photos/meals/meal-17.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0021_b64f9302.jpg',
    alt: 'غدا رز أصفر وبسلة وسمبوسك وكفتة وفراخ',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-18',
    src: 'photos/meals/meal-18.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0018_244578dd.jpg',
    alt: 'فتة شاورما فراخ بالتومية والعيش المحمص',
    pos: '50% 52%',
  },
  {
    id: 'meal-19',
    src: 'photos/meals/meal-19.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0023_86f06c19.jpg',
    alt: 'صينية مكرونة بشاميل ساخنة',
    pos: '50% 50%',
  },
  {
    id: 'meal-20',
    src: 'photos/meals/meal-20.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0020_9f9e937c.jpg',
    alt: 'فطير شرقي متقطع مع كاتشب وكوباية مشروب',
    pos: '50% 54%',
  },
  {
    id: 'meal-21',
    src: 'photos/meals/meal-21.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20241208-WA0013_a10c076a.jpg',
    alt: 'عيش بلدي وبطاطس وطحينة ومخلل',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
  {
    id: 'meal-22',
    src: 'photos/meals/meal-22.jpg',
    fallbackSrc: 'assets/aistudio/IMG-20261219-WA0035_68423022.jpg',
    alt: 'صينية جلاش محمرة بالجبنة',
    pos: '50% 50%',
    fit: 'contain',
    bg: '#14060b',
  },
];

function shuffleItems(items: readonly MealItem[], avoidFirstId?: string): MealItem[] {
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

interface OurMealsProps {
  reduced: boolean;
}

interface DeckState {
  order: MealItem[];
  index: number;
  uid: number;
}

type CardPhase = 'idle' | 'erasing' | 'entering';

const SWIPE_THRESHOLD_PX = 64;
const FLICK_VELOCITY = 0.34;
const ERASE_DURATION_MS = 380;
const ENTER_DURATION_MS = 520;

export function OurMeals({ reduced }: OurMealsProps) {
  const [deck, setDeck] = useState<DeckState>(() => ({
    order: shuffleItems(OUR_MEALS),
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
              order: shuffleItems(OUR_MEALS, lastId),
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
    <section className="sec bm-sec" id="our-meals" aria-labelledby="meals-heading">
      <div className="col bm-col">
        <div className="bm-head">
          <span className="bm-kicker">{TEXT.mealsKicker}</span>
          <Ornament className="bm-orn" />
          <h2 id="meals-heading" className="sec-title bm-title">
            {TEXT.mealsTitle}
          </h2>
        </div>

        <div
          ref={viewportRef}
          className="bm-viewport"
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={TEXT.mealsTitle}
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
            <span>{TEXT.mealsHint}</span>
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
