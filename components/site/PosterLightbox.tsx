import React, { useCallback, useRef } from "react";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { posterSrc, type ArchivePoster } from "../../lib/archive";
import Dialog from "./Dialog";

const navBtn =
  "absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399]";

/** Full-size poster viewer: arrows, arrow keys, or a swipe move through the set. */
export default function PosterLightbox({
  posters,
  index,
  onIndex,
  onClose,
}: {
  posters: ArchivePoster[];
  index: number;
  onIndex: (n: number) => void;
  onClose: () => void;
}) {
  const n = posters.length;
  const p = posters[index];
  const prev = useCallback(() => onIndex((index - 1 + n) % n), [index, n, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % n), [index, n, onIndex]);
  const startX = useRef<number | null>(null);

  return (
    <Dialog
      label={`${p.title}, poster ${index + 1} of ${n}`}
      onClose={onClose}
      onKey={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
    >
      <figure
        className="flex max-w-full flex-col items-center gap-3"
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={p.slug}
          src={posterSrc(p.slug, 1400)}
          alt={p.alt}
          width={p.width}
          height={p.height}
          className="dialog-in h-auto max-h-[min(80dvh,80vh)] w-auto max-w-[min(100%,88vw)] select-none rounded-[6px] object-contain"
          draggable={false}
        />
        <figcaption className="text-center text-[15px] text-white/85">
          {p.title} <span className="text-white/50">· {index + 1} / {n}</span>
        </figcaption>
      </figure>
      <button type="button" onClick={prev} className={`${navBtn} left-2 md:left-5`} aria-label="Previous poster">
        <TbChevronLeft className="h-5 w-5" aria-hidden />
      </button>
      <button type="button" onClick={next} className={`${navBtn} right-2 md:right-5`} aria-label="Next poster">
        <TbChevronRight className="h-5 w-5" aria-hidden />
      </button>
    </Dialog>
  );
}
