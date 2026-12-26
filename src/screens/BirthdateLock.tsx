import { useCallback, useEffect, useRef, useState } from 'react';
import { burstHearts } from '../components/burst';
import { asset } from '../config';
import './BirthdateLock.css';

interface DateValue {
  day: number;
  month: number;
  year: number;
}

interface BirthdateLockProps {
  fontsReady: boolean;
  lite: boolean;
  reduced: boolean;
  onUnlocked: () => void;
}

const WAFAA_TARGET: DateValue = { day: 15, month: 8, year: 2005 };
const ESLAM_TARGET: DateValue = { day: 3, month: 9, year: 2002 };

const LOCK_BG = 'photos/lock-bg.jpg';
const LOCK_BG_FALLBACK = 'assets/aistudio/file_00000000a8789210a0cfb5f0d995c296_11b6bed7.png';

const WRONG_BOTH_JOKES = [
  'لا يا جدعان ده أنتم بتهزروا.. داخلين محل تاني ولا إيه؟ 😂',
  'التاريخين غلط! قولوا الصراحة.. أنتم جواسيس صح؟ 🕵️‍♂️😂',
  'يا ساتر.. لا يومها ولا يومه؟ محتاجين فيتامين ذاكرة 😅',
  'ممنوع الدخول يا فندم.. الموقع ده لأصحاب الشأن فقط 😂🔒',
];

const WRONG_ESLAM_JOKES = [
  'حافظة يومك صح يا قمر.. بس ناسية يوم ميلاد إسلام؟ 😂',
  'يومك مظبوط ١٠٠٪.. بس الراجل اللي في الصورة اتولد يوم إيه؟ 😅',
  'إسلام هيزعل كده.. ركّزي في يوم ميلاده تاني 😂',
];

const WRONG_WAFAA_JOKES = [
  'إيه ده! يوم إسلام صح وناسي يوم وفاء؟ استعد للعقاب 😂',
  'يوم إسلام تمام.. بس يا ويلك لو وفاء شافت المحاولة دي! 😅',
  'ركّز شوية يا بطل.. القمر اللي في الصورة اتولدت يوم إيه؟ 😂',
];

const SUCCESS_TITLE = 'أيووووه كده! طلعوا إنتوا بجد مش جواسيس 😂❤️';
const SUCCESS_SUB = 'كلمة السر مظبوطة بالملّي.. اتفضلي يا ست الكل، المفاجأة مستنياكي جوّا!';

const safeVibrate = (pattern: number | number[]): void => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // ignore unsupported vibration
  }
};

function wrap(value: number, min: number, max: number): number {
  const span = max - min + 1;
  return ((((value - min) % span) + span) % span) + min;
}

const sameDate = (a: DateValue, b: DateValue): boolean =>
  a.day === b.day && a.month === b.month && a.year === b.year;

interface DayDialProps {
  name: string;
  value: DateValue;
  status: 'neutral' | 'ok' | 'bad';
  disabled: boolean;
  onChange: (next: DateValue) => void;
}

function DayDial({ name, value, status, disabled, onChange }: DayDialProps) {
  const [tick, setTick] = useState<{ dir: 'up' | 'down'; key: number }>({ dir: 'up', key: 0 });
  const dragRef = useRef<{ active: boolean; startY: number; acc: number }>({
    active: false,
    startY: 0,
    acc: 0,
  });

  const stepDay = useCallback(
    (delta: number) => {
      if (disabled) return;
      const nextDay = wrap(value.day + delta, 1, 31);
      setTick((prev) => ({ dir: delta > 0 ? 'up' : 'down', key: prev.key + 1 }));
      safeVibrate(6);
      onChange({ ...value, day: nextDay });
    },
    [disabled, onChange, value],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    dragRef.current = { active: true, startY: e.clientY, acc: 0 };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore unsupported capture
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || disabled) return;
    const dy = e.clientY - dragRef.current.startY;
    const threshold = 20;
    const steps = Math.trunc((dy - dragRef.current.acc) / threshold);
    if (steps !== 0) {
      dragRef.current.acc += steps * threshold;
      const nextDay = wrap(value.day - steps, 1, 31);
      setTick((prev) => ({ dir: steps < 0 ? 'up' : 'down', key: prev.key + 1 }));
      safeVibrate(5);
      onChange({ ...value, day: nextDay });
    }
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore unsupported release
    }
  };

  const cardCls = [
    'bd-dial-card',
    status === 'ok' ? 'is-ok' : '',
    status === 'bad' ? 'is-bad' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardCls}>
      <div className="bd-dial-top">
        <span className="bd-dial-name">{name}</span>
        {status === 'ok' ? (
          <span className="bd-ok-dot" aria-label="صح">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-6.5" />
            </svg>
          </span>
        ) : (
          <span className="bd-dial-fixed" dir="ltr">
            {String(value.month).padStart(2, '0')} / {value.year}
          </span>
        )}
      </div>

      <div className="bd-stepper" dir="ltr">
        <button
          type="button"
          className="bd-sbtn"
          aria-label={`تقليل يوم ميلاد ${name}`}
          disabled={disabled}
          onClick={() => stepDay(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 12h12" />
          </svg>
        </button>

        <div
          className="bd-num-window"
          role="spinbutton"
          aria-label={`يوم ميلاد ${name}`}
          aria-valuenow={value.day}
          aria-valuemin={1}
          aria-valuemax={31}
          tabIndex={disabled ? -1 : 0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onWheel={(e) => {
            if (disabled || Math.abs(e.deltaY) < 4) return;
            stepDay(e.deltaY < 0 ? 1 : -1);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
              e.preventDefault();
              stepDay(1);
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
              e.preventDefault();
              stepDay(-1);
            }
          }}
        >
          <span
            key={tick.key}
            className={`bd-num ${tick.key > 0 ? `is-tick-${tick.dir}` : ''}`.trim()}
          >
            {String(value.day).padStart(2, '0')}
          </span>
        </div>

        <button
          type="button"
          className="bd-sbtn"
          aria-label={`زيادة يوم ميلاد ${name}`}
          disabled={disabled}
          onClick={() => stepDay(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 6v12M6 12h12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function BirthdateLock({ fontsReady, reduced, onUnlocked }: BirthdateLockProps) {
  const [wafaaDate, setWafaaDate] = useState<DateValue>({ day: 1, month: 8, year: 2005 });
  const [eslamDate, setEslamDate] = useState<DateValue>({ day: 1, month: 9, year: 2002 });
  const [bgSrc, setBgSrc] = useState<string>(() => asset(LOCK_BG));
  const [wafaaStatus, setWafaaStatus] = useState<'neutral' | 'ok' | 'bad'>('neutral');
  const [eslamStatus, setEslamStatus] = useState<'neutral' | 'ok' | 'bad'>('neutral');
  const [feedback, setFeedback] = useState<string>('');
  const [feedbackKey, setFeedbackKey] = useState<number>(0);
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [leaving, setLeaving] = useState<boolean>(false);
  const [gone, setGone] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const lastJokeRef = useRef<Record<string, number>>({});
  const timersRef = useRef<number[]>([]);
  const proceedingRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const pickJoke = (bucketKey: string, list: readonly string[]): string => {
    const prev = lastJokeRef.current[bucketKey] ?? -1;
    let next = Math.floor(Math.random() * list.length);
    if (list.length > 1 && next === prev) next = (next + 1) % list.length;
    lastJokeRef.current[bucketKey] = next;
    return list[next];
  };

  const proceedToGate = useCallback(() => {
    if (proceedingRef.current) return;
    proceedingRef.current = true;
    setLeaving(true);
    onUnlocked();
    timersRef.current.push(
      window.setTimeout(() => {
        setGone(true);
      }, 900),
    );
  }, [onUnlocked]);

  const handleSubmit = (): void => {
    if (unlocked) {
      proceedToGate();
      return;
    }

    const okW = sameDate(wafaaDate, WAFAA_TARGET);
    const okE = sameDate(eslamDate, ESLAM_TARGET);

    setWafaaStatus(okW ? 'ok' : 'bad');
    setEslamStatus(okE ? 'ok' : 'bad');

    if (okW && okE) {
      setUnlocked(true);
      setFeedback('');
      safeVibrate([20, 45, 25]);
      const r = btnRef.current?.getBoundingClientRect();
      if (r && !reduced) {
        burstHearts(r.left + r.width / 2, r.top + r.height / 2, 24, 130, 0.96);
      }
      timersRef.current.push(
        window.setTimeout(() => {
          proceedToGate();
        }, 2800),
      );
      return;
    }

    safeVibrate([40, 30, 40]);
    setIsShaking(false);
    requestAnimationFrame(() => setIsShaking(true));
    timersRef.current.push(window.setTimeout(() => setIsShaking(false), 500));
    setFeedbackKey((k) => k + 1);

    if (!okW && !okE) {
      setFeedback(pickJoke('both', WRONG_BOTH_JOKES));
    } else if (okW && !okE) {
      setFeedback(pickJoke('eslam', WRONG_ESLAM_JOKES));
    } else {
      setFeedback(pickJoke('wafaa', WRONG_WAFAA_JOKES));
    }
  };

  if (gone) return null;

  return (
    <div
      className={`bd-lock ${fontsReady ? 'is-ready' : ''} ${unlocked ? 'is-unlocked' : ''} ${leaving ? 'leaving' : ''}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label="بوابة الدخول الخاصة"
    >
      {/* Full-bleed crystal-clear couple New Year 2027 photo background */}
      <div className="bd-bg" aria-hidden="true">
        <img className="bd-bg-blur" src={bgSrc} alt="" loading="eager" decoding="async" />
        <div className="bd-bg-stage">
          <img
            className="bd-bg-img"
            src={bgSrc}
            alt=""
            loading="eager"
            decoding="async"
            onError={() => {
              const fb = asset(LOCK_BG_FALLBACK);
              if (bgSrc !== fb) setBgSrc(fb);
            }}
          />
          <div className="bd-bg-scrim" />
        </div>
      </div>

      {/* Ultra-clean transparent floating overlay docked at bottom dark-suit zone */}
      <div className="bd-overlay">
        <div className="bd-head">
          <div className="bd-title-line">
            <svg
              className={`bd-lock-glyph ${unlocked ? 'is-open' : ''}`.trim()}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                className="bd-shackle"
                d="M8 10V7.5a4 4 0 0 1 8 0V10"
              />
              <rect x="5" y="10" width="14" height="10" rx="2.8" className="bd-lock-body" />
              <circle cx="12" cy="15" r="1.3" fill="#fff1cf" />
            </svg>
            <h1 className="bd-title">المكان ده لينا إحنا بس</h1>
          </div>
          <p className="bd-sub">كمّلي يوم ميلاد كل واحد فينا عشان البوابة تفتح</p>
        </div>

        {unlocked ? (
          <div className="bd-success" role="status" aria-live="polite">
            <p className="bd-success-title">{SUCCESS_TITLE}</p>
            <p className="bd-success-sub">{SUCCESS_SUB}</p>
            <button
              ref={btnRef}
              type="button"
              className="bd-cta is-unlocked"
              onClick={proceedToGate}
            >
              يلا بينا جوّا ❤️
            </button>
          </div>
        ) : (
          <>
            <div className={`bd-row ${isShaking ? 'is-shake' : ''}`.trim()}>
              <DayDial
                name="وفاء"
                value={wafaaDate}
                status={wafaaStatus}
                disabled={unlocked}
                onChange={(next) => {
                  setWafaaDate(next);
                  if (wafaaStatus !== 'neutral') setWafaaStatus('neutral');
                }}
              />

              <span className="bd-heart-sep" aria-hidden="true">
                <svg viewBox="0 0 32 32">
                  <use href="#h" fill="url(#bigHeartGrad)" />
                </svg>
              </span>

              <DayDial
                name="إسلام"
                value={eslamDate}
                status={eslamStatus}
                disabled={unlocked}
                onChange={(next) => {
                  setEslamDate(next);
                  if (eslamStatus !== 'neutral') setEslamStatus('neutral');
                }}
              />
            </div>

            <div className="bd-feedback-slot" aria-live="polite">
              {feedback ? (
                <p key={feedbackKey} className="bd-feedback">
                  {feedback}
                </p>
              ) : (
                <span className="bd-hint">اختاري اليوم بالزرارين أو اسحبي الرقم</span>
              )}
            </div>

            <button
              ref={btnRef}
              type="button"
              className="bd-cta"
              onClick={handleSubmit}
            >
              <span>افتحي البوابة</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
