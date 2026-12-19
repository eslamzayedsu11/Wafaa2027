import { useEffect, useState } from 'react';
import { Ornament } from '../components/Ornament';
import { renderDreamsCardPng } from './renderDreamsCard';
import type { RenderedCardResult } from './renderDreamsCard';
import './Dreams2027.css';

const STORAGE_KEY = 'wafaa_dreams_2027_v1';
const SLOT_COUNT = 6;

const PLACEHOLDERS: readonly string[] = [
  'مثلاً: نفضل سوا وضحكتنا متغيبش أبداً...',
  'مثلاً: نسافر مكان حلو لينا إحنا بس...',
  'مثلاً: نفرح بتخرجك في 2027...',
  'مثلاً: نجهز بيتنا ونبدأ حياتنا سوا...',
  'مثلاً: نحقق كل حاجة تعبنا عشانها...',
  'مثلاً: نعمل ذكريات أحلى من اللي فاتت...',
];

function loadInitialDreams(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return Array(SLOT_COUNT).fill('');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return Array(SLOT_COUNT).fill('');
    const next = Array(SLOT_COUNT).fill('');
    for (let i = 0; i < SLOT_COUNT; i += 1) {
      if (typeof parsed[i] === 'string') next[i] = parsed[i].slice(0, 90);
    }
    return next;
  } catch {
    return Array(SLOT_COUNT).fill('');
  }
}

function CornerBracket({ className }: { className: string }) {
  return (
    <svg className={`dr-corner ${className}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M2 26V8C2 4.686 4.686 2 8 2H26"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M6.5 18V9.5C6.5 7.843 7.843 6.5 9.5 6.5H18"
        stroke="currentColor"
        strokeWidth="0.7"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="9.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function Dreams2027() {
  const [dreams, setDreams] = useState<string[]>(loadInitialDreams);
  const [generating, setGenerating] = useState<boolean>(false);
  const [emptyTip, setEmptyTip] = useState<boolean>(false);
  const [shareNote, setShareNote] = useState<string>('');
  const [preview, setPreview] = useState<RenderedCardResult | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dreams));
    } catch {
      // ignore storage quota errors
    }
  }, [dreams]);

  // Revoke previous object URL when preview changes or unmounts
  useEffect(() => {
    return () => {
      if (preview?.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  // Lock body scroll when share preview modal is open
  useEffect(() => {
    if (!preview) return;
    document.documentElement.classList.add('overlay-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('overlay-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [preview]);

  const filledCount = dreams.filter((d) => d.trim().length > 0).length;

  const updateDream = (idx: number, val: string) => {
    const clean = val.replace(/\r?\n/g, ' ').slice(0, 90);
    setDreams((prev) => {
      const next = [...prev];
      next[idx] = clean;
      return next;
    });
    if (emptyTip) setEmptyTip(false);
  };

  const handleOpenShare = async () => {
    if (filledCount === 0) {
      setEmptyTip(true);
      return;
    }
    setGenerating(true);
    setShareNote('');
    try {
      const rendered = await renderDreamsCardPng(dreams);
      setPreview(rendered);
    } catch {
      setShareNote('حصلت مشكلة في تجهيز الصورة، جرّبي تاني.');
    } finally {
      setGenerating(false);
    }
  };

  const triggerDownload = (result: RenderedCardResult) => {
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setShareNote('تم حفظ الصورة عندك بنجاح ❤️');
  };

  const handleNativeShare = async () => {
    if (!preview) return;
    try {
      if (
        typeof navigator.share === 'function' &&
        (typeof navigator.canShare !== 'function' || navigator.canShare({ files: [preview.file] }))
      ) {
        await navigator.share({
          files: [preview.file],
          title: 'أحلامنا في 2027',
          text: 'أحلام إسلام ووفاء للسنة الجديدة 2027 ❤️',
        });
        setShareNote('اتشاركت الصورة بنجاح ❤️');
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
    triggerDownload(preview);
  };

  return (
    <section className="sec dr-sec" id="dreams-2027" aria-labelledby="dr-heading">
      <div className="col dr-col">
        <div className="dr-intro">
          <span className="dr-kicker">حلمنا الجاي</span>
          <Ornament className="dr-orn-top" />
          <h2 id="dr-heading" className="sec-title dr-section-title">
            أحلامنا في السنة الجديدة
          </h2>
          <p className="sec-lede dr-section-lede">
            اكتبي أحلى حاجات نفسنا نحققها سوا، وبعدها اضغطي مشاركة عشان تطلعلك كصورة جاهزة.
          </p>
        </div>

        {/* Interactive WYSIWYG 2027 velvet-and-gold dreams card */}
        <div className="dr-card">
          <span className="dr-clasp" aria-hidden="true" />
          <CornerBracket className="dr-corner--tl" />
          <CornerBracket className="dr-corner--tr" />
          <CornerBracket className="dr-corner--bl" />
          <CornerBracket className="dr-corner--br" />

          <div className="dr-card-inner">
            <div className="dr-card-head">
              <span className="dr-card-kicker">كارت أمنياتنا للسنة الجديدة</span>
              <Ornament className="dr-card-orn" />
              <div className="dr-year" aria-hidden="true">
                2027
              </div>
              <p className="dr-card-sub">أحلامنا اللي هنحققها سوا إن شاء الله</p>
            </div>

            <ol className="dr-list">
              {dreams.map((val, idx) => (
                <li key={idx} className={`dr-row ${val.trim() ? 'is-filled' : ''}`.trim()}>
                  <span className="dr-num" aria-hidden="true">
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                  </span>
                  <input
                    type="text"
                    className="dr-input"
                    value={val}
                    maxLength={90}
                    placeholder={PLACEHOLDERS[idx]}
                    aria-label={`الأمنية رقم ${idx + 1}`}
                    onChange={(e) => updateDream(idx, e.target.value)}
                  />
                </li>
              ))}
            </ol>

            <div className="dr-card-foot" aria-hidden="true">
              <span className="dr-foot-line" />
              <span className="dr-sign">
                <span>وفاء</span>
                <svg className="dr-sign-heart" viewBox="0 0 32 32">
                  <use href="#h" fill="url(#bigHeartGrad)" />
                </svg>
                <span>إسلام</span>
              </span>
              <span className="dr-foot-line" />
            </div>
          </div>
        </div>

        <div className="dr-actions">
          {emptyTip ? (
            <p className="dr-tip" role="alert">
              اكتبي أمنية واحدة على الأقل عشان نطلع الكارت ❤️
            </p>
          ) : null}

          <button
            type="button"
            className="pill-btn dr-share-btn"
            disabled={generating}
            onClick={handleOpenShare}
          >
            <svg className="dr-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            <span>{generating ? 'بنجهّز الصورة...' : 'مشاركة الكارت كصورة'}</span>
          </button>

          {filledCount > 0 ? (
            <button
              type="button"
              className="ghost-btn dr-clear-btn"
              onClick={() => {
                setDreams(Array(SLOT_COUNT).fill(''));
                setShareNote('');
              }}
            >
              مسح الكل
            </button>
          ) : null}

          {shareNote && !preview ? <p className="dr-note">{shareNote}</p> : null}
        </div>
      </div>

      {/* Generated image preview & share modal */}
      {preview ? (
        <div
          className="dr-modal"
          role="dialog"
          aria-modal="true"
          aria-label="معاينة كارت أحلامنا 2027"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreview(null);
          }}
        >
          <div className="dr-modal-card">
            <button
              type="button"
              className="dr-modal-close"
              aria-label="إغلاق"
              onClick={() => setPreview(null)}
            >
              ×
            </button>

            <h3 className="dr-modal-title">كارت أحلامنا 2027 جاهز</h3>

            <div className="dr-preview-wrap">
              <img
                className="dr-preview-img"
                src={preview.url}
                alt="صورة كارت أحلامنا في 2027"
              />
            </div>

            {shareNote ? <p className="dr-note">{shareNote}</p> : null}

            <div className="dr-modal-actions">
              <button type="button" className="pill-btn dr-modal-btn" onClick={handleNativeShare}>
                <svg className="dr-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
                  <polyline points="16 6 12 2 8 6" />
                  <line x1="12" y1="2" x2="12" y2="15" />
                </svg>
                <span>مشاركة الصورة</span>
              </button>

              <button
                type="button"
                className="ghost-btn dr-modal-btn"
                onClick={() => triggerDownload(preview)}
              >
                <svg className="dr-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>حفظ الصورة</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
