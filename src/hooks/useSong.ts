import { useEffect, useState } from 'react';
import { CONFIG } from '../config';
import { TEXT } from '../text';

export interface SongSnapshot {
  playing: boolean;
  blocked: boolean;
  hint: string | null;
  showLink: boolean;
}

const TARGET_VOL = Math.max(0, Math.min(1, CONFIG.SONG_VOLUME / 100));

// Module-level HTMLAudioElement singleton: never recreated on Lightbox, remount, or Replay
let audio: HTMLAudioElement | null = null;
let wantPlay = false;
let fadeTimer: number | null = null;
let hintTimer: number | null = null;
let retryArmed = false;

let snapshot: SongSnapshot = {
  playing: false,
  blocked: false,
  hint: null,
  showLink: false,
};

const listeners = new Set<() => void>();

const emit = (patch: Partial<SongSnapshot>): void => {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((fn) => fn());
};

const clearHintTimer = (): void => {
  if (hintTimer !== null) {
    window.clearTimeout(hintTimer);
    hintTimer = null;
  }
};

const showHint = (message: string, durationMs: number | null, showLink = false): void => {
  clearHintTimer();
  emit({ hint: message, showLink });
  if (durationMs !== null) {
    hintTimer = window.setTimeout(() => {
      hintTimer = null;
      emit({ hint: null, showLink: false });
    }, durationMs);
  }
};

const clearFade = (): void => {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
};

const fadeVolume = (from: number, to: number, durationMs: number, onDone?: () => void): void => {
  clearFade();
  const el = audio;
  if (!el) {
    onDone?.();
    return;
  }
  const steps = Math.max(1, Math.round(durationMs / 50));
  let i = 0;
  el.volume = Math.max(0, Math.min(1, from));

  fadeTimer = window.setInterval(() => {
    i += 1;
    const t = Math.min(1, i / steps);
    el.volume = Math.max(0, Math.min(1, from + (to - from) * t));
    if (i >= steps) {
      clearFade();
      onDone?.();
    }
  }, 50);
};

const disarmRetry = (): void => {
  if (!retryArmed) return;
  retryArmed = false;
  document.removeEventListener('pointerdown', onOneShotRetry, true);
  document.removeEventListener('touchstart', onOneShotRetry, true);
  document.removeEventListener('keydown', onOneShotRetry, true);
};

const onOneShotRetry = (e: Event): void => {
  const target = e.target as HTMLElement | null;
  if (target?.closest?.('.music-btn')) return;
  disarmRetry();
  if (wantPlay && audio && audio.paused) {
    playWithFade(600);
  }
};

const armRetry = (): void => {
  if (retryArmed) return;
  retryArmed = true;
  document.addEventListener('pointerdown', onOneShotRetry, true);
  document.addEventListener('touchstart', onOneShotRetry, true);
  document.addEventListener('keydown', onOneShotRetry, true);
};

const ensureAudio = (): HTMLAudioElement => {
  if (audio) return audio;
  const el = new Audio(CONFIG.SONG_URL);
  el.loop = true;
  el.preload = 'auto';
  el.setAttribute('playsinline', '');
  el.volume = TARGET_VOL;

  el.addEventListener('play', () => {
    disarmRetry();
    emit({ playing: true, blocked: false });
    if (snapshot.hint === TEXT.songBlockedHint || snapshot.hint === TEXT.songMutedHint) {
      clearHintTimer();
      emit({ hint: null, showLink: false });
    }
  });

  el.addEventListener('pause', () => {
    emit({ playing: false });
  });

  el.addEventListener('ended', () => {
    // Fallback loop safety in case a browser ignores el.loop
    if (wantPlay) {
      el.currentTime = 0;
      el.play().catch(() => {});
    }
  });

  el.addEventListener('error', () => {
    clearFade();
    emit({ playing: false, blocked: true });
    showHint(TEXT.songErrorHint, 9000, false);
  });

  audio = el;
  return el;
};

const playWithFade = (fadeMs: number): void => {
  const el = ensureAudio();
  wantPlay = true;
  clearFade();
  el.muted = false;
  el.volume = 0;

  const p = el.play();
  if (p !== undefined) {
    p.then(() => {
      fadeVolume(0, TARGET_VOL, fadeMs);
    }).catch(() => {
      el.volume = TARGET_VOL;
      emit({ playing: false, blocked: true });
      showHint(TEXT.songBlockedHint, null, false);
      armRetry();
    });
  } else {
    fadeVolume(0, TARGET_VOL, fadeMs);
  }
};

export const startSongFromGesture = (): void => {
  const el = ensureAudio();
  if (!el.paused && snapshot.playing) return;
  playWithFade(2500);
};

export const toggleSong = (): void => {
  disarmRetry();
  clearHintTimer();
  emit({ hint: null, showLink: false });

  const el = ensureAudio();
  if (!el.paused) {
    wantPlay = false;
    const startVol = el.volume > 0 ? el.volume : TARGET_VOL;
    fadeVolume(startVol, 0, 400, () => {
      el.pause();
      el.volume = TARGET_VOL;
    });
  } else {
    playWithFade(600);
  }
};

export const useSong = (): SongSnapshot => {
  const [state, setState] = useState<SongSnapshot>(snapshot);

  useEffect(() => {
    const fn = (): void => setState(snapshot);
    listeners.add(fn);
    setState(snapshot);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  return state;
};
