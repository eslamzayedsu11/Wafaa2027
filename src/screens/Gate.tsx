import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { burstHearts, spawnSparkTrail } from '../components/burst';
import { FloatingHearts } from '../components/FloatingHearts';
import { Ornament } from '../components/Ornament';
import { startSongFromGesture } from '../hooks/useSong';
import { TEXT } from '../text';
import './Gate.css';

interface GateProps {
  fontsReady: boolean;
  lite: boolean;
  reduced: boolean;
  pointerFine: boolean;
  onPassed: () => void;
}

const safeVibrate = (pattern: number | number[]): void => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // ignore unsupported vibration
  }
};

export function Gate({ fontsReady, lite, reduced, pointerFine, onPassed }: GateProps) {
  const gateRef = useRef<HTMLDivElement | null>(null);
  const yesRef = useRef<HTMLButtonElement | null>(null);
  const noRef = useRef<HTMLButtonElement | null>(null);
  const noSpanRef = useRef<HTMLSpanElement | null>(null);
  const jokeSpanRef = useRef<HTMLSpanElement | null>(null);

  const [joke, setJoke] = useState<string>('');
  const [leaving, setLeaving] = useState<boolean>(false);
  const [gone, setGone] = useState<boolean>(false);
  const [ringPos, setRingPos] = useState<{ x: number; y: number } | null>(null);

  const attemptsRef = useRef<number>(0);
  const lastJokeIdxRef = useRef<number>(-1);
  const baseRectRef = useRef<DOMRect | null>(null);
  const baseYesWidthRef = useRef<number>(200);
  const currentOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const jumpTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const passedRef = useRef<boolean>(false);

  const measure = useCallback(() => {
    const noBtn = noRef.current;
    const yesBtn = yesRef.current;
    if (noBtn) {
      const prev = noBtn.style.transform;
      noBtn.style.transform = 'none';
      baseRectRef.current = noBtn.getBoundingClientRect();
      noBtn.style.transform = prev;
    }
    if (yesBtn) {
      const prev = yesBtn.style.transform;
      yesBtn.style.transform = 'none';
      baseYesWidthRef.current = Math.max(120, yesBtn.getBoundingClientRect().width);
      yesBtn.style.transform = prev;
    }
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && gateRef.current) ro.observe(gateRef.current);

    let orientTid: number | null = null;
    const onResize = (): void => measure();
    const onOrient = (): void => {
      if (orientTid !== null) window.clearTimeout(orientTid);
      orientTid = window.setTimeout(measure, 260);
    };
    const loadTid = window.setTimeout(measure, 60);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrient, { passive: true });
    document.fonts?.ready?.then(() => {
      measure();
    });

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
      if (orientTid !== null) window.clearTimeout(orientTid);
      window.clearTimeout(loadTid);
    };
  }, [measure]);

  // Proximity tease (fine pointers only)
  useEffect(() => {
    if (!pointerFine || reduced || leaving || gone) return;
    const onMove = (e: PointerEvent): void => {
      const noBtn = noRef.current;
      const span = noSpanRef.current;
      if (!noBtn || !span) return;
      const r = noBtn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - e.clientX;
      const dy = cy - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < 140 && dist > 1) {
        const push = (1 - dist / 140) * 10;
        const clamped = Math.max(6, Math.min(10, push + 3));
        span.style.transform = `translate3d(${((dx / dist) * clamped).toFixed(1)}px, ${((dy / dist) * clamped).toFixed(1)}px, 0)`;
      } else {
        span.style.transform = '';
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [pointerFine, reduced, leaving, gone]);

  // Native non-passive listeners on the "no" button (React rule 3)
  useEffect(() => {
    const noBtn = noRef.current;
    if (!noBtn) return;

    const performJump = (pointerX: number | null, pointerY: number | null): void => {
      if (passedRef.current) return;
      const base = baseRectRef.current ?? noBtn.getBoundingClientRect();
      const prevRect = noBtn.getBoundingClientRect();
      const yesRect = yesRef.current?.getBoundingClientRect();

      // Spark trail where it was
      if (!reduced) {
        spawnSparkTrail(prevRect.left + prevRect.width / 2, prevRect.top + prevRect.height / 2, 6);
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const pad = 10;
      const topPad = 26;
      const bottomPad = 30;
      const maxX = Math.max(pad, vw - base.width - pad);
      const maxY = Math.max(topPad, vh - base.height - bottomPad);

      let chosenX = pad;
      let chosenY = topPad;
      let found = false;

      for (let i = 0; i < 80; i += 1) {
        const x = pad + Math.random() * Math.max(1, maxX - pad);
        const y = topPad + Math.random() * Math.max(1, maxY - topPad);

        if (yesRect) {
          const overlapsYes =
            x < yesRect.right + 16 &&
            x + base.width > yesRect.left - 16 &&
            y < yesRect.bottom + 16 &&
            y + base.height > yesRect.top - 16;
          if (overlapsYes) continue;
        }

        if (pointerX !== null && pointerY !== null) {
          const cx = x + base.width / 2;
          const cy = y + base.height / 2;
          if (Math.hypot(cx - pointerX, cy - pointerY) < 62) continue;
        }

        chosenX = x;
        chosenY = y;
        found = true;
        break;
      }

      if (!found) {
        chosenX = 10;
        chosenY = 26;
      }

      const dx = chosenX - base.left;
      const dy = chosenY - base.top;
      currentOffsetRef.current = { dx, dy };
      noBtn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    };

    const escape = (event: Event, immediate: boolean): void => {
      if (passedRef.current) return;
      if (event.type === 'keydown') {
        const ke = event as KeyboardEvent;
        if (ke.key !== 'Enter' && ke.key !== ' ') return;
      }
      event.preventDefault();
      event.stopPropagation();

      if (event.type === 'focus') {
        noBtn.blur();
      }

      let px: number | null = null;
      let py: number | null = null;
      if ('clientX' in event && typeof (event as MouseEvent).clientX === 'number') {
        px = (event as MouseEvent).clientX;
        py = (event as MouseEvent).clientY;
      } else if ('touches' in event) {
        const te = event as TouchEvent;
        if (te.touches[0]) {
          px = te.touches[0].clientX;
          py = te.touches[0].clientY;
        }
      }

      attemptsRef.current += 1;
      const attempts = attemptsRef.current;
      safeVibrate(12);

      // Wiggle
      if (!reduced) {
        noBtn.classList.remove('is-shake', 'is-spin', 'is-shrink');
        void noBtn.offsetWidth;
        const r = Math.random();
        const cls =
          attempts % 4 === 0 && r < 0.55
            ? 'is-spin'
            : r < 0.34
              ? 'is-shrink'
              : 'is-shake';
        noBtn.classList.add(cls);
      }

      // Keep main "Yes" button size fixed (subtle glow ramp only)
      const yesBtn = yesRef.current;
      if (yesBtn) {
        const progress = Math.min(1, attempts / 7);
        const alphaA = (0.3 + progress * 0.45).toFixed(2);
        const alphaB = (0.16 + progress * 0.34).toFixed(2);
        const blurB = Math.round(26 + attempts * 11);
        yesBtn.style.boxShadow = `0 18px 54px -12px rgba(244,217,166,${alphaA}), 0 0 ${blurB}px rgba(244,217,166,${alphaB}), inset 0 1px 0 rgba(255,255,255,.4)`;
      }

      // Random joke (never same twice in a row)
      const list = TEXT.gateJokes;
      let nextIdx = Math.floor(Math.random() * list.length);
      if (nextIdx === lastJokeIdxRef.current) {
        nextIdx = (nextIdx + 1) % list.length;
      }
      lastJokeIdxRef.current = nextIdx;
      setJoke(list[nextIdx]);
      const jEl = jokeSpanRef.current;
      if (jEl && !reduced) {
        jEl.classList.remove('is-in');
        void jEl.offsetWidth;
        jEl.classList.add('is-in');
      }

      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
        jumpTimerRef.current = null;
      }

      if (immediate || reduced) {
        performJump(px, py);
      } else {
        const delay = Math.max(50, 150 - attempts * 12);
        jumpTimerRef.current = window.setTimeout(() => {
          jumpTimerRef.current = null;
          performJump(px, py);
        }, delay);
      }
    };

    const onEnter = (e: Event) => escape(e, false);
    const onImmediate = (e: Event) => escape(e, true);

    noBtn.addEventListener('pointerenter', onEnter, { passive: false });
    noBtn.addEventListener('pointerdown', onImmediate, { passive: false });
    noBtn.addEventListener('touchstart', onImmediate, { passive: false });
    noBtn.addEventListener('mousedown', onImmediate, { passive: false });
    noBtn.addEventListener('click', onImmediate, { passive: false });
    noBtn.addEventListener('focus', onImmediate, { passive: false });
    noBtn.addEventListener('keydown', onImmediate, { passive: false });

    return () => {
      noBtn.removeEventListener('pointerenter', onEnter);
      noBtn.removeEventListener('pointerdown', onImmediate);
      noBtn.removeEventListener('touchstart', onImmediate);
      noBtn.removeEventListener('mousedown', onImmediate);
      noBtn.removeEventListener('click', onImmediate);
      noBtn.removeEventListener('focus', onImmediate);
      noBtn.removeEventListener('keydown', onImmediate);
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
        jumpTimerRef.current = null;
      }
    };
  }, [reduced]);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  const handleYes = (): void => {
    if (passedRef.current) return;
    passedRef.current = true;

    const btn = yesRef.current;
    if (btn) {
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      burstHearts(cx, cy, 20, 95);
      if (!reduced) {
        setRingPos({ x: cx, y: cy });
      }
    }

    safeVibrate([18, 40, 18]);
    startSongFromGesture();
    setLeaving(true);
    onPassed();

    leaveTimerRef.current = window.setTimeout(() => {
      setGone(true);
      setRingPos(null);
    }, 1150);
  };

  if (gone) return null;

  return (
    <div
      ref={gateRef}
      className={`gate ${fontsReady ? 'is-ready' : ''} ${leaving ? 'leaving' : ''}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label={TEXT.gateQuestion}
    >
      <FloatingHearts count={9} lite={lite} seed={3} />

      <div className="gate-inner">
        <Ornament draw shown={fontsReady} />
        <h1 className="gate-q">{TEXT.gateQuestion}</h1>
        <p className="gate-line" aria-live="polite">
          <span ref={jokeSpanRef} className="gate-joke is-in">
            {joke}
          </span>
        </p>

        <div className="gate-actions">
          <button
            ref={yesRef}
            type="button"
            className="pill-btn gate-yes"
            onClick={handleYes}
          >
            {TEXT.gateYes}
          </button>

          <button ref={noRef} type="button" className="ghost-btn gate-no">
            <span ref={noSpanRef}>{TEXT.gateNo}</span>
          </button>
        </div>
      </div>

      {ringPos ? (
        <span
          className="gate-ring"
          style={{ left: `${ringPos.x}px`, top: `${ringPos.y}px` }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
