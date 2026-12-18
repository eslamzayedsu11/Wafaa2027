import { Frame } from '../components/Frame';
import { Ornament } from '../components/Ornament';
import { Reveal } from '../components/Reveal';
import { Words } from '../components/Words';
import type { GalleryPhotoKey } from '../config';
import { useReveal } from '../hooks/useReveal';
import { TEXT } from '../text';
import './Letter.css';

interface LetterProps {
  onOpenPhoto: (key: GalleryPhotoKey, trigger: HTMLButtonElement) => void;
  registerFrameRef: (key: GalleryPhotoKey, el: HTMLButtonElement | null) => void;
}

export function Letter({ onOpenPhoto, registerFrameRef }: LetterProps) {
  const [cardRef, cardRevealed] = useReveal<HTMLElement>({ threshold: 0.12 });

  return (
    <section className="sec letter-sec" id="letter">
      <div className="col">
        <Ornament draw shown={cardRevealed} />

        <article ref={cardRef} className="letter-card">
          <div className="letter-head" aria-hidden="true">
            <span className="letter-head-diamond" />
            <svg viewBox="0 0 32 32">
              <use href="#h" />
            </svg>
            <span className="letter-head-diamond" />
          </div>

          <div className="letter-polaroid">
            <span className="polaroid-tape" aria-hidden="true" />
            <Frame
              ref={(el) => registerFrameRef('letter', el)}
              photoKey="letter"
              slotNumber="01"
              alt={TEXT.letterAlt}
              cap={TEXT.letterCap}
              aspect="3x4"
              variant="letter"
              developed={cardRevealed}
              width={660}
              height={880}
              onOpen={onOpenPhoto}
            />
          </div>

          {TEXT.letterParagraphs.map((paragraph, idx) =>
            idx === 0 ? (
              <Reveal
                key={idx}
                as="p"
                index={0}
                enabled={cardRevealed}
                className="letter-p"
              >
                {paragraph}
              </Reveal>
            ) : (
              <p key={idx} className="letter-p">
                <Words
                  text={paragraph}
                  shown={cardRevealed}
                  stepMs={38}
                  capTotalMs={1600}
                  baseDelayMs={280 + idx * 200}
                  durationSec={0.68}
                  offsetY={7}
                />
              </p>
            ),
          )}

          <Reveal as="div" index={2} enabled={cardRevealed} className="letter-sign">
            <span>{TEXT.letterSign}</span>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <use href="#h" />
            </svg>
            <span className="letter-sign-line" aria-hidden="true" />
          </Reveal>
        </article>
      </div>
    </section>
  );
}
