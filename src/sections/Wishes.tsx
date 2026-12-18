import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { Kicker } from '../components/Kicker';
import { Reveal } from '../components/Reveal';
import { useReveal } from '../hooks/useReveal';
import { TEXT } from '../text';
import './Wishes.css';

interface WishesProps {
  pointerFine: boolean;
}

function WishIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg className="wish-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="draw" pathLength="1" cx="12" cy="12" r="8.6" />
        <path
          className="draw"
          pathLength="1"
          d="M8.4 14.1c.9 1.6 2.1 2.4 3.6 2.4s2.7-.8 3.6-2.4"
        />
        <circle className="eye-dot" cx="9.3" cy="9.9" r=".7" fill="currentColor" stroke="none" />
        <circle className="eye-dot" cx="14.7" cy="9.9" r=".7" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg className="wish-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="draw" pathLength="1" cx="9.4" cy="12" r="5.7" />
        <circle className="draw" pathLength="1" cx="14.6" cy="12" r="5.7" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg className="wish-icon" viewBox="0 0 24 24" aria-hidden="true">
        <rect className="draw" pathLength="1" x="3.2" y="6.4" width="14.4" height="11.8" rx="2.6" />
        <path
          className="draw"
          pathLength="1"
          d="M3.2 15.1l3.9-3.9 3.4 3.4 2.4-2.1 4.7 4.5"
        />
        <circle className="draw" pathLength="1" cx="13.2" cy="10" r="1.15" />
        <path
          className="draw"
          pathLength="1"
          d="M6.4 3.6h11a2.8 2.8 0 0 1 2.8 2.8v9.2"
        />
      </svg>
    );
  }
  return (
    <svg className="wish-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path className="draw" pathLength="1" d="M3.4 17.4l4.6-4.6 3 3 5.2-6.2" />
      <path className="draw" pathLength="1" d="M15.4 9.2h3.9v3.9" />
    </svg>
  );
}

function WishCard({
  num,
  text,
  index,
  pointerFine,
}: {
  num: string;
  text: string;
  index: number;
  pointerFine: boolean;
}) {
  const [ref] = useReveal<HTMLElement>();

  const onMove = (e: ReactPointerEvent<HTMLElement>): void => {
    if (!pointerFine) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    e.currentTarget.style.setProperty('--cx', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--cy', `${y.toFixed(1)}%`);
  };

  return (
    <article
      ref={ref}
      className={`wish-card ${index % 2 === 1 ? 'is-left' : ''}`.trim()}
      style={{ '--i': index } as CSSProperties}
      onPointerMove={onMove}
    >
      <svg className="wish-spark" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 0l1.6 6.4L16 8l-6.4 1.6L8 16l-1.6-6.4L0 8l6.4-1.6z" />
      </svg>
      <div className="wish-top">
        <span className="wish-num">{num}</span>
        <WishIcon index={index} />
      </div>
      <p className="card-text">{text}</p>
    </article>
  );
}

export function Wishes({ pointerFine }: WishesProps) {
  return (
    <section className="sec" id="wishes">
      <div className="col">
        <Reveal index={0}>
          <Kicker>{TEXT.wishesKicker}</Kicker>
        </Reveal>
        <Reveal index={1}>
          <h2 className="sec-title">{TEXT.wishesTitle}</h2>
        </Reveal>

        <div className="wishes-grid">
          {TEXT.wishes.map((item, idx) => (
            <WishCard
              key={item.num}
              num={item.num}
              text={item.text}
              index={idx}
              pointerFine={pointerFine}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
