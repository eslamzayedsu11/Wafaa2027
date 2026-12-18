import { useEffect, useRef, useState } from 'react';
import type { CountdownState } from '../hooks/useCountdown';
import { TEXT } from '../text';
import './Countdown.css';

interface CountdownProps {
  state: CountdownState;
  reduced: boolean;
}

function DigitStrip({ value, reduced }: { value: string; reduced: boolean }) {
  return (
    <span className="cd-val" aria-hidden="true">
      {value.split('').map((ch, idx) => (
        <span className="cd-digit" key={idx}>
          <span className={reduced ? '' : 'cd-digit-in'} key={`${idx}-${ch}`}>
            {ch}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Countdown({ state, reduced }: CountdownProps) {
  const [pulseKey, setPulseKey] = useState<number>(0);
  const lastMinRef = useRef<string>('');
  const [ariaLabel, setAriaLabel] = useState<string>(() =>
    TEXT.countdownAria.replace('{d}', String(state.days)).replace('{h}', String(state.hours)),
  );

  useEffect(() => {
    if (state.done || reduced) return;
    setPulseKey((k) => k + 1);
  }, [state.seconds, state.done, reduced]);

  useEffect(() => {
    if (state.done) {
      setAriaLabel(TEXT.yearStarted);
      return;
    }
    const stamp = `${state.days}-${state.hours}-${state.minutes}`;
    if (stamp !== lastMinRef.current) {
      lastMinRef.current = stamp;
      setAriaLabel(
        TEXT.countdownAria.replace('{d}', String(state.days)).replace('{h}', String(state.hours)),
      );
    }
  }, [state.days, state.hours, state.minutes, state.done]);

  if (state.done) {
    return (
      <div className="countdown" role="timer" aria-live="off" aria-label={TEXT.yearStarted}>
        <p className="cd-started">{TEXT.yearStarted}</p>
      </div>
    );
  }

  const dStr = String(state.days).padStart(2, '0');
  const hStr = String(state.hours).padStart(2, '0');
  const mStr = String(state.minutes).padStart(2, '0');
  const sStr = String(state.seconds).padStart(2, '0');

  return (
    <div className="countdown" role="timer" aria-live="off" aria-label={ariaLabel}>
      <p className="cd-label">{TEXT.countdownLabel}</p>
      <div className={`cd-row ${state.under60s ? 'is-urgent' : ''}`.trim()}>
        {!state.under24h ? (
          <div className="cd-cell">
            <DigitStrip value={dStr} reduced={reduced} />
            <span className="cd-unit">{TEXT.unitDay}</span>
          </div>
        ) : null}
        <div className="cd-cell">
          <DigitStrip value={hStr} reduced={reduced} />
          <span className="cd-unit">{TEXT.unitHour}</span>
        </div>
        <div className="cd-cell">
          <DigitStrip value={mStr} reduced={reduced} />
          <span className="cd-unit">{TEXT.unitMin}</span>
        </div>
        <div
          key={pulseKey}
          className={`cd-cell cd-cell--sec ${pulseKey > 0 && !reduced ? 'is-pulse' : ''}`.trim()}
        >
          <DigitStrip value={sStr} reduced={reduced} />
          <span className="cd-unit">{TEXT.unitSec}</span>
        </div>
      </div>
    </div>
  );
}
