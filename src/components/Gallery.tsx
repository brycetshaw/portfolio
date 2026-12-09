import { useCallback, useEffect, useRef, useState } from 'react';

export type GalleryPhoto = {
  src: string;
  srcSet: string;
  full: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

/** Masonry grid of photos; clicking one opens it full size. Arrow keys step through. */
export default function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open !== null && !el.open) el.showModal();
    if (open === null && el.open) el.close();
  }, [open]);

  const p = open === null ? null : photos[open];

  return (
    <>
      <ul className="gallery">
        {photos.map((ph, i) => (
          <li key={ph.src}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Open: ${ph.alt}`}>
              <img src={ph.src} srcSet={ph.srcSet} sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 100vw"
                width={ph.width} height={ph.height} alt={ph.alt} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1);
          if (e.key === 'ArrowLeft') step(-1);
        }}
      >
        {p && (
          <figure>
            <img src={p.full} alt={p.alt} width={p.width} height={p.height} />
            <figcaption>
              <span>{p.caption}</span>
              <span className="lb-controls">
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo">←</button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo">→</button>
                <button type="button" onClick={() => setOpen(null)} aria-label="Close">✕</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
