import { useEffect, useRef, useState } from 'react';
import { burstHearts } from '../components/burst';
import { Reveal } from '../components/Reveal';
import { Words } from '../components/Words';
import { TEXT } from '../text';
import './Surprise.css';

interface SurpriseProps {
  reduced: boolean;
  onWarmBg: (warm: boolean) => void;
}

export function Surprise({ reduced, onWarmBg }: SurpriseProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [bloomKey, setBloomKey] = useState<number>(0);
  const [squashKey, setSquashKey] = useState<number>(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleTap = (): void => {
    setRevealed(true);
    setBloomKey((k) => k + 1);
    setSquashKey((k) => k + 1);

    try {
      navigator.vibrate?.([20, 50, 20]);
    } catch {
      // ignore
    }

    const r = btnRef.current?.getBoundingClientRect();
    if (r) {
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      burstHearts(cx, cy, 18, 110, 1);
      timersRef.current.push(
        window.setTimeout(() => {
          burstHearts(cx, cy, 10, 145, 0.72);
        }, 280),
      );
    }

    onWarmBg(true);
    timersRef.current.push(
      window.setTimeout(() => {
        onWarmBg(false);
      }, 2000),
    );
  };

  return (
    <section className="sec surprise-sec" id="surprise">
      <div className="col">
        <Reveal index={0}>
          <h2 className="surprise-lead">{TEXT.surpriseLead}</h2>
        </Reveal>

        <div className="heart-stage">
          {bloomKey > 0 ? (
            <span key={`bloom-${bloomKey}`} className="surprise-bloom is-go" aria-hidden="true" />
          ) : null}

          <button
            ref={btnRef}
            type="button"
            className="heart-btn"
            aria-label={TEXT.surpriseHint}
            onClick={handleTap}
          >
            <span className="heart-halo" aria-hidden="true" />
            <span className="heart-halo heart-halo--2" aria-hidden="true" />
            <span className="heart-halo heart-halo--3" aria-hidden="true" />

            {squashKey > 0 ? (
              <span key={`shock-${squashKey}`} className="heart-shock is-go" aria-hidden="true" />
            ) : null}

            <svg
              key={`heart-${squashKey}`}
              className={`heart-svg ${squashKey > 0 && !reduced ? 'is-squash' : ''}`.trim()}
              viewBox="0 0 32 32"
              aria-hidden="true"
            >
              <use href="#h" fill="url(#bigHeartGrad)" />
            </svg>

            <span className={`heart-hint ${revealed ? 'is-hidden' : ''}`.trim()}>
              {TEXT.surpriseHint}
            </span>
          </button>
        </div>

        <p className={`surprise-text ${revealed ? 'is-shown' : ''}`.trim()}>
          <Words
            text={TEXT.surpriseText}
            shown={revealed}
            stepMs={55}
            capTotalMs={2400}
            durationSec={0.85}
            offsetY={10}
          />
        </p>
      </div>
    </section>
  );
}
