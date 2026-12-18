import { CONFIG } from '../config';
import { toggleSong, useSong } from '../hooks/useSong';
import { TEXT } from '../text';
import './MusicButton.css';

export function MusicButton() {
  const { playing, blocked, hint, showLink } = useSong();

  return (
    <>
      <button
        type="button"
        className={`music-btn ${playing ? 'is-playing' : ''} ${blocked ? 'is-blocked' : ''}`.trim()}
        aria-pressed={playing}
        aria-label={playing ? TEXT.songPause : TEXT.songPlay}
        onClick={toggleSong}
      >
        {playing ? (
          <span className="music-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : (
          <span className="music-note" aria-hidden="true">
            ♪
          </span>
        )}
      </button>

      {hint ? (
        <div className="music-hint" role="status" aria-live="polite">
          <div>{hint}</div>
          {showLink ? (
            <a
              className="music-hint-link"
              href={CONFIG.SONG_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {TEXT.songLink}
            </a>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
