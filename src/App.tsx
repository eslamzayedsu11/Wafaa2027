import { useCallback, useEffect, useRef, useState } from 'react';
import { Background } from './components/Background';
import { ClickHearts } from './components/ClickHearts';
import { CursorGlow } from './components/CursorGlow';
import { HeartDefs } from './components/HeartDefs';
import { Lightbox } from './components/Lightbox';
import { MusicButton } from './components/MusicButton';
import { ProgressBar } from './components/ProgressBar';
import type { GalleryPhotoKey } from './config';
import { syncScrollY } from './engine/raf';
import { useCountdown } from './hooks/useCountdown';
import { useLiteMode } from './hooks/useLiteMode';
import { usePointerFine } from './hooks/usePointerFine';
import { useReducedMotion } from './hooks/useReducedMotion';
import { BirthdateLock } from './screens/BirthdateLock';
import { Gate } from './screens/Gate';
import { Intro } from './screens/Intro';
import { BestMemories } from './sections/BestMemories';
import { Dreams2027 } from './sections/Dreams2027';
import { Finale } from './sections/Finale';
import { Hero } from './sections/Hero';
import { HugSection } from './sections/HugSection';
import { Letter } from './sections/Letter';
import { Memories } from './sections/Memories';
import { MidnightMoment } from './sections/MidnightMoment';
import { OurMeals } from './sections/OurMeals';
import { Surprise } from './sections/Surprise';
import { Wishes } from './sections/Wishes';

type Phase = 'lock' | 'gate' | 'intro' | 'site';

const VALID_HASHES = new Set([
  '#top',
  '#best-memories',
  '#letter',
  '#memories',
  '#our-meals',
  '#wishes',
  '#surprise',
  '#finale',
  '#hug',
  '#dreams-2027',
]);

const getInitialHash = (): string => {
  if (typeof window === 'undefined') return '';
  const h = window.location.hash;
  return VALID_HASHES.has(h) ? h : '';
};

interface ExperienceProps {
  fontsReady: boolean;
  lite: boolean;
  reduced: boolean;
  pointerFine: boolean;
  initialHash: string;
  midnightFiredRef: React.MutableRefObject<boolean>;
  onWarmBg: (warm: boolean) => void;
  onPhaseChange: (p: Phase) => void;
  onLightboxChange: (open: boolean) => void;
}

function Experience({
  fontsReady,
  lite,
  reduced,
  pointerFine,
  initialHash,
  midnightFiredRef,
  onWarmBg,
  onPhaseChange,
  onLightboxChange,
}: ExperienceProps) {
  const skipIntro = Boolean(initialHash);
  const [phase, setPhase] = useState<Phase>(skipIntro ? 'site' : 'lock');
  const [lightboxKey, setLightboxKey] = useState<GalleryPhotoKey | null>(null);
  const [midnightPending, setMidnightPending] = useState<boolean>(false);
  const [midnightOpen, setMidnightOpen] = useState<boolean>(false);

  const frameRefs = useRef<Partial<Record<GalleryPhotoKey, HTMLButtonElement | null>>>({});
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    onPhaseChange(phase);
  }, [phase, onPhaseChange]);

  useEffect(() => {
    onLightboxChange(lightboxKey !== null);
  }, [lightboxKey, onLightboxChange]);

  // Apply global classes for initial hash skip
  useEffect(() => {
    if (skipIntro) {
      document.documentElement.classList.add('opened', 'entered');
      const target = document.querySelector(initialHash);
      if (target) {
        timersRef.current.push(
          window.setTimeout(() => {
            target.scrollIntoView({ behavior: 'auto' });
            syncScrollY();
          }, 80),
        );
      }
    }
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [skipIntro, initialHash]);

  // Fire pending midnight moment once she is past gate & intro
  useEffect(() => {
    if (midnightPending && phase === 'site' && !midnightFiredRef.current) {
      midnightFiredRef.current = true;
      setMidnightPending(false);
      setMidnightOpen(true);
    }
  }, [midnightPending, phase, midnightFiredRef]);

  const handleCrossZero = useCallback(() => {
    if (midnightFiredRef.current) return;
    setMidnightPending(true);
  }, [midnightFiredRef]);

  const countdown = useCountdown(handleCrossZero);

  const handleUnlocked = useCallback(() => {
    setPhase('gate');
  }, []);

  const handleGatePassed = useCallback(() => {
    setPhase('intro');
  }, []);

  const handleIntroEnter = useCallback(() => {
    document.documentElement.classList.add('opened');
    timersRef.current.push(
      window.setTimeout(() => {
        document.documentElement.classList.add('entered');
        setPhase('site');
        syncScrollY();
      }, 70),
    );
  }, []);

  const registerFrameRef = useCallback(
    (key: GalleryPhotoKey, el: HTMLButtonElement | null) => {
      frameRefs.current[key] = el;
    },
    [],
  );

  const handleOpenPhoto = useCallback((key: GalleryPhotoKey) => {
    setLightboxKey(key);
  }, []);

  const handleCloseLightbox = useCallback((lastKey: GalleryPhotoKey) => {
    setLightboxKey(null);
    requestAnimationFrame(() => {
      frameRefs.current[lastKey]?.focus();
    });
  }, []);

  return (
    <>
      {!skipIntro ? (
        <>
          <BirthdateLock
            fontsReady={fontsReady}
            lite={lite}
            reduced={reduced}
            onUnlocked={handleUnlocked}
          />
          <Gate
            fontsReady={fontsReady && phase !== 'lock'}
            lite={lite}
            reduced={reduced}
            pointerFine={pointerFine}
            onPassed={handleGatePassed}
          />
          <Intro active={phase === 'intro'} fontsReady={fontsReady} onEnter={handleIntroEnter} />
        </>
      ) : null}

      <ClickHearts enabled={phase === 'site' && lightboxKey === null && !midnightOpen} />

      <main>
        <Hero lite={lite} reduced={reduced} countdown={countdown} />

        <BestMemories reduced={reduced} />

        <Letter
          onOpenPhoto={handleOpenPhoto}
          registerFrameRef={registerFrameRef}
        />

        <Memories
          lite={lite}
          reduced={reduced}
          pointerFine={pointerFine}
          onOpenPhoto={handleOpenPhoto}
          registerFrameRef={registerFrameRef}
        />

        <OurMeals reduced={reduced} />

        <Wishes pointerFine={pointerFine} />

        <Surprise reduced={reduced} onWarmBg={onWarmBg} />

        <Finale lite={lite} reduced={reduced} />

        <HugSection reduced={reduced} onWarmBg={onWarmBg} />

        <Dreams2027 />
      </main>

      <Lightbox
        activeKey={lightboxKey}
        reduced={reduced}
        onChangeKey={setLightboxKey}
        onClose={handleCloseLightbox}
      />

      <MidnightMoment
        open={midnightOpen}
        lite={lite}
        reduced={reduced}
        onDone={() => setMidnightOpen(false)}
      />
    </>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  const lite = useLiteMode();
  const pointerFine = usePointerFine();

  const [fontsReady, setFontsReady] = useState<boolean>(false);
  const [warmBg, setWarmBg] = useState<boolean>(false);
  const [phase, setPhase] = useState<Phase>(() => (getInitialHash() ? 'site' : 'lock'));
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const initialHashRef = useRef<string>(getInitialHash());
  const midnightFiredRef = useRef<boolean>(false);

  // Wait for Galaxy & Norsal fonts, or 1200ms timeout
  useEffect(() => {
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      setFontsReady(true);
    };

    const timer = window.setTimeout(finish, 1200);
    if (document.fonts?.load) {
      Promise.allSettled([
        document.fonts.load('400 16px Galaxy'),
        document.fonts.load('400 16px Norsal'),
      ]).then(() => {
        window.clearTimeout(timer);
        finish();
      });
    }

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const showCursorGlow = pointerFine && !lite && !reduced && phase === 'site' && !lightboxOpen;

  return (
    <>
      <HeartDefs />
      <Background lite={lite} reduced={reduced} warm={warmBg} />
      <ProgressBar />
      <CursorGlow active={showCursorGlow} />

      <Experience
        fontsReady={fontsReady}
        lite={lite}
        reduced={reduced}
        pointerFine={pointerFine}
        initialHash={initialHashRef.current}
        midnightFiredRef={midnightFiredRef}
        onWarmBg={setWarmBg}
        onPhaseChange={setPhase}
        onLightboxChange={setLightboxOpen}
      />

      {/* Persistent music controls */}
      <MusicButton />
    </>
  );
}
