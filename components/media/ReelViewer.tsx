import React, { useEffect, useRef } from "react";
import Dialog from "../site/Dialog";

/**
 * Full project reel in a dialog. Opened by a click, so it starts playing with
 * sound where the browser allows it, muted otherwise. Picks the 720p encode on
 * small screens.
 */
export default function ReelViewer({
  title,
  src,
  srcSmall,
  poster,
  onClose,
  children,
}: {
  title: string;
  src: string;
  srcSmall?: string;
  poster: string;
  onClose: () => void;
  /** Caption block under the video */
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.src = srcSmall && !window.matchMedia("(min-width: 900px)").matches ? srcSmall : src;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [src, srcSmall]);

  return (
    <Dialog label={title} onClose={onClose} className="overflow-y-auto">
      <div className="my-auto w-full max-w-[1100px]">
        <video
          ref={ref}
          data-autofocus
          className="aspect-video w-full rounded-[14px] bg-black"
          poster={poster}
          controls
          playsInline
          preload="metadata"
          aria-label={`${title} reel`}
        />
        {children ? <div className="mt-5 md:mt-6">{children}</div> : null}
      </div>
    </Dialog>
  );
}
