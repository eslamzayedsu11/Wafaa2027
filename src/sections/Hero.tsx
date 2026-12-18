import { useState } from 'react';
import { FloatingHearts } from '../components/FloatingHearts';
import { Kicker } from '../components/Kicker';
import { asset, PHOTOS } from '../config';
import type { CountdownState } from '../hooks/useCountdown';
import { TEXT } from '../text';
import { Countdown } from './Countdown';
import './Hero.css';

interface HeroProps {
  lite: boolean;
  reduced: boolean;
  countdown: CountdownState;
}

export function Hero({ lite, reduced, countdown }: HeroProps) {
  const [bgFailed, setBgFailed] = useState<boolean>(false);

  return (
    <section className="hero" id="top">
      {!bgFailed ? (
        <img
          className="hero-bg"
          src={asset(PHOTOS.hero.src)}
          alt=""
          aria-hidden="true"
          width={560}
          height={720}
          decoding="async"
          loading="eager"
          style={{ objectPosition: PHOTOS.hero.pos }}
          onError={() => {
            console.warn(`Missing photo asset: ${PHOTOS.hero.src}`);
            setBgFailed(true);
          }}
        />
      ) : null}

      <div className="hero-scrim" aria-hidden="true" />
      <FloatingHearts count={10} lite={lite} seed={7} />

      <div className="hero-inner">
        <div className="hero-step hero-step--1">
          <Kicker ltr>{TEXT.heroKicker}</Kicker>
        </div>

        <h1 className="name hero-step hero-step--2">{TEXT.heroName}</h1>

        <p className="headline hero-step hero-step--3">{TEXT.heroHeadline}</p>

        <p className="hero-line hero-step hero-step--4">{TEXT.heroLine}</p>

        <div className="hero-step hero-step--6">
          <Countdown state={countdown} reduced={reduced} />
        </div>

        <div className="hero-step hero-step--5">
          <a className="scroll-cue" href="#best-memories">
            <span>{TEXT.heroScroll}</span>
            <span className="scroll-cue-line" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
