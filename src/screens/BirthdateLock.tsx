import { useCallback, useEffect, useRef, useState } from 'react';
import { burstHearts } from '../components/burst';
import { FloatingHearts } from '../components/FloatingHearts';
import { Ornament } from '../components/Ornament';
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
const WAFAA_AVATAR = 'photos/wafaa-lock.jpg';
const WAFAA_FALLBACK = 'assets/aistudio/IMG-20260402-WA0011_5420ebb6.jpg';
const ESLAM_AVATAR = 'photos/eslam-lock.jpg';
const ESLAM_FALLBACK = 'assets/aistudio/IMG_20251030_131029_657_b7b5540d.webp';

const WRONG_BOTH_JOKES = [
  'لا يا جدعان ده أنتم بتهزروا.. ده أنتم داخلين محل تاني ولا إيه؟ 😂',
  'التاريخين غلط خالص! قولوا الصراحة.. أنتم جواسيس صح؟ 🕵️‍♂️😂',
  'يا ساتر.. لا تاريخها ولا تاريخه؟ إحنا كده محتاجين تحاليل ذاكرة 😅',
  'ممنوع الدخول يا فندم.. الموقع ده لأصحاب الشأن فقط 😂🔒',
];

const WRONG_ESLAM_JOKES = [
  'حافظة تاريخك صح يا قمر.. بس ناسية تاريخ ميلاد إسلام؟ هتزعلني دي 😂',
  'بتاعتك مظبوطة ١٠٠٪.. بس الراجل اللي فوق ده اتولد إمتى بقى؟ 😅',
  'إسلام هيزعل لو شاف المحاولة دي.. ركّزي في يوم ميلاده تاني 😂',
];

const WRONG_WAFAA_JOKES = [
  'إيه ده! تاريخ إسلام صح وناسي تاريخ وفاء؟ استعد للعقاب 😂',
  'تاريخ إسلام تمام.. بس يا ويلك لو وفاء عرفت إنك لسه مجبتش يوم ميلادها! 😅',
  'ركّز شوية يا بطل.. القمر اللي صورتها فوق دي اتولدت يوم إيه؟ 😂',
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

interface CounterDrumProps {
  label: string;
  value: number;
  min: number;
  max: number;
  pad?: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}

function CounterDrum({
  label,
  value,
  min,
  max,
  pad = 2,
  disabled = false,
  onChange,
}: CounterDrumProps) {
  const [tick, setTick] = useState<{ dir: 'up' | 'down'; key: number }>({ dir: 'up', key: 0 });
  const dragRef = useRef<{ active: boolean; startY: number; acc: number }>({
    active: false,
    startY: 0,
    acc: 0,
  });

  const step = useCallback(
    (delta: number) => {
      if (disabled) return;
      const next = wrap(value + delta, min, max);
      setTick((prev) => ({ dir: delta > 0 ? 'up' : 'down', key: prev.key + 1 }));
      safeVibrate(6);
      onChange(next);
    },
    [disabled, max, min, onChange, value],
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
    const threshold = 22;
    const steps = Math.trunc((dy - dragRef.current.acc) / threshold);
    if (steps !== 0) {
      dragRef.current.acc += steps * threshold;
      // Dragging up increases value, dragging down decreases
      const next = wrap(value - steps, min, max);
      setTick((prev) => ({ dir: steps < 0 ? 'up' : 'down', key: prev.key + 1 }));
      safeVibrate(5);
      onChange(next);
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

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (Math.abs(e.deltaY) < 4) return;
    step(e.deltaY < 0 ? 1 : -1);
  };

  const formatted = String(value).padStart(pad, '0');
  const prevVal = String(wrap(value - 1, min, max)).padStart(pad, '0');
  const nextVal = String(wrap(value + 1, min, max)).padStart(pad, '0');

  return (
    <div className={`bd-drum ${disabled ? 'is-disabled' : ''}`.trim()}>
      <span className="bd-drum-label">{label}</span>

      <button
        type="button"
        className="bd-step-btn"
        aria-label={`زيادة ${label}`}
        disabled={disabled}
        onClick={() => step(1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 15l6-6 6 6" />
        </svg>
      </button>

      <div
        className="bd-window"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onWheel={onWheel}
        role="spinbutton"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            step(1);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            step(-1);
          }
        }}
      >
        <span className="bd-ghost bd-ghost--top" aria-hidden="true">
          {nextVal}
        </span>
        <span
          key={tick.key}
          className={`bd-digit ${tick.key > 0 ? `is-tick-${tick.dir}` : ''}`.trim()}
        >
          {formatted}
        </span>
        <span className="bd-ghost bd-ghost--bot" aria-hidden="true">
          {prevVal}
        </span>
      </div>

      <button
        type="button"
        className="bd-step-btn"
        aria-label={`تقليل ${label}`}
        disabled={disabled}
        onClick={() => step(-1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
}

interface PersonCardProps {
  name: string;
  roleLabel: string;
  avatarSrc: string;
  avatarFallback: string;
  value: DateValue;
  status: 'neutral' | 'ok' | 'bad';
  disabled: boolean;
  onChange: (next: DateValue) => void;
}

function PersonDateCard({
  name,
  roleLabel,
  avatarSrc,
  avatarFallback,
  value,
  status,
  disabled,
  onChange,
}: PersonCardProps) {
  const [src, setSrc] = useState<string>(() => asset(avatarSrc));

  const cardCls = [
    'bd-person',
    status === 'ok' ? 'is-ok' : '',
    status === 'bad' ? 'is-bad' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={cardCls}>
      <div className="bd-person-head">
        <div className="bd-avatar-ring">
          <img
            className="bd-avatar"
            src={src}
            alt={name}
            width={420}
            height={420}
            decoding="async"
            loading="eager"
            onError={() => {
              const fb = asset(avatarFallback);
              if (src !== fb) setSrc(fb);
            }}
          />
          {status === 'ok' ? (
            <span className="bd-badge bd-badge--ok" aria-label="صح">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4.5 10.5l3.5 3.5 7.5-8" />
              </svg>
            </span>
          ) : null}
        </div>
        <div className="bd-person-meta">
          <span className="bd-person-role">{roleLabel}</span>
          <h2 className="bd-person-name">{name}</h2>
        </div>
      </div>

      <div className="bd-dials" dir="ltr">
        <CounterDrum
          label="يوم"
          value={value.day}
          min={1}
          max={31}
          pad={2}
          disabled={disabled}
          onChange={(day) => onChange({ ...value, day })}
        />
        <span className="bd-sep" aria-hidden="true">
          /
        </span>
        <CounterDrum
          label="شهر"
          value={value.month}
          min={1}
          max={12}
          pad={2}
          disabled={disabled}
          onChange={(month) => onChange({ ...value, month })}
        />
        <span className="bd-sep" aria-hidden="true">
          /
        </span>
        <CounterDrum
          label="سنة"
          value={value.year}
          min={1998}
          max={2008}
          pad={4}
          disabled={disabled}
          onChange={(year) => onChange({ ...value, year })}
        />
      </div>
    </article>
  );
}

const sameDate = (a: DateValue, b: DateValue): boolean =>
  a.day === b.day && a.month === b.month && a.year === b.year;

export function BirthdateLock({ fontsReady, lite, reduced, onUnlocked }: BirthdateLockProps) {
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
        }, 2900),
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

  const handleWafaaChange = (next: DateValue) => {
    setWafaaDate(next);
    if (wafaaStatus !== 'neutral') setWafaaStatus('neutral');
  };

  const handleEslamChange = (next: DateValue) => {
    setEslamDate(next);
    if (eslamStatus !== 'neutral') setEslamStatus('neutral');
  };

  if (gone) return null;

  return (
    <div
      className={`bd-lock ${fontsReady ? 'is-ready' : ''} ${unlocked ? 'is-unlocked' : ''} ${leaving ? 'leaving' : ''}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-label="بوابة الدخول الخاصة"
    >
      <div className="bd-bg" aria-hidden="true">
        <img
          className="bd-bg-blur"
          src={bgSrc}
          alt=""
          loading="eager"
          decoding="async"
        />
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
      <FloatingHearts count={6} lite={lite} seed={11} />
      <div className="bd-glow" aria-hidden="true" />

      <div className="bd-shell">
        <div className="bd-header">
          <div className="bd-title-row">
            <div className={`bd-lock-icon ${unlocked ? 'is-open' : ''}`.trim()} aria-hidden="true">
              <svg viewBox="0 0 28 28">
                <path
                  className="bd-shackle"
                  d="M9 12V8.5C9 5.74 11.24 3.5 14 3.5C16.76 3.5 19 5.74 19 8.5V12"
                />
                <rect x="6" y="12" width="16" height="12" rx="3.5" className="bd-body" />
                <circle cx="14" cy="18" r="1.6" className="bd-keyhole" />
              </svg>
            </div>
            <h1 className="bd-title">المكان ده لينا إحنا بس</h1>
          </div>
          <Ornament draw shown={fontsReady} className="bd-orn" />
          <p className="bd-sub">الشهر والسنة جاهزين.. اضبطوا اليوم بس عشان البوابة تفتح</p>
        </div>

        <div className={`bd-grid ${isShaking && !unlocked ? 'is-shake' : ''}`.trim()}>
          <PersonDateCard
            name="وفاء"
            roleLabel="تاريخ ميلاد"
            avatarSrc={WAFAA_AVATAR}
            avatarFallback={WAFAA_FALLBACK}
            value={wafaaDate}
            status={wafaaStatus}
            disabled={unlocked}
            onChange={handleWafaaChange}
          />

          <div className="bd-bridge" aria-hidden="true">
            <span className="bd-bridge-line" />
            <svg className="bd-bridge-heart" viewBox="0 0 32 32">
              <use href="#h" fill="url(#bigHeartGrad)" />
            </svg>
            <span className="bd-bridge-line" />
          </div>

          <PersonDateCard
            name="إسلام"
            roleLabel="تاريخ ميلاد"
            avatarSrc={ESLAM_AVATAR}
            avatarFallback={ESLAM_FALLBACK}
            value={eslamDate}
            status={eslamStatus}
            disabled={unlocked}
            onChange={handleEslamChange}
          />
        </div>

        {unlocked ? (
          <div className="bd-success" role="status" aria-live="polite">
            <p className="bd-success-title">{SUCCESS_TITLE}</p>
            <p className="bd-success-sub">{SUCCESS_SUB}</p>
            <button
              ref={btnRef}
              type="button"
              className="pill-btn bd-cta"
              onClick={proceedToGate}
            >
              يلا بينا جوّا ❤️
            </button>
          </div>
        ) : (
          <div className="bd-footer">
            <div className="bd-feedback-slot" aria-live="polite">
              {feedback ? (
                <p key={feedbackKey} className="bd-feedback">
                  {feedback}
                </p>
              ) : (
                <p className="bd-hint">اسحبي اليوم لفوق أو تحت، أو دوسي الأسهم</p>
              )}
            </div>

            <button
              ref={btnRef}
              type="button"
              className="pill-btn bd-cta"
              onClick={handleSubmit}
            >
              افتحي البوابة
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
