import React, { useEffect, useRef, useState } from "react";

/**
 * Muted preview loop that never downloads until it is about to play.
 *
 * - `active` given: the parent decides (JakeOS windows).
 * - otherwise, on hover-capable screens it plays while its `[data-play-root]`
 *   ancestor is hovered or holds keyboard focus; on touch screens it plays while
 *   mostly in view.
 * Reduced motion: never plays by itself; the poster stays.
 */
export default function InViewVideo({
  src,
  poster,
  width,
  height,
  active,
  className = "",
  label,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  active?: boolean;
  className?: string;
  /** Accessible name; omit when the video is decorative (a caption says what it is) */
  label?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const controlled = active !== undefined;
  // The poster image loads only when the video comes near the screen, so the
  // first paint never waits on stills from further down the page.
  const [near, setNear] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || near) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [near]);

  // Parent-controlled playback.
  useEffect(() => {
    const v = ref.current;
    if (!v || !controlled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active, controlled]);

  // Self-managed playback: hover/focus on fine pointers, in-view on touch.
  useEffect(() => {
    const v = ref.current;
    if (!v || controlled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const play = () => v.play().catch(() => {});
    const pause = () => v.pause();

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const root = (v.closest("[data-play-root]") as HTMLElement | null) ?? v;
      const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && play();
      const onLeave = () => pause();
      const onFocusIn = (e: FocusEvent) => (e.target as HTMLElement).matches?.(":focus-visible") && play();
      const onFocusOut = (e: FocusEvent) => !root.contains(e.relatedTarget as Node) && pause();
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerleave", onLeave);
      root.addEventListener("focusin", onFocusIn);
      root.addEventListener("focusout", onFocusOut);
      return () => {
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerleave", onLeave);
        root.removeEventListener("focusin", onFocusIn);
        root.removeEventListener("focusout", onFocusOut);
      };
    }

    // Touch screens: autoplay in view, unless the visitor asked to save data.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const io = new IntersectionObserver(([entry]) => (entry.intersectionRatio >= 0.6 ? play() : pause()), {
      threshold: [0, 0.6, 1],
    });
    io.observe(v);
    return () => io.disconnect();
  }, [controlled]);

  return (
    <video
      ref={ref}
      className={className}
      width={width}
      height={height}
      poster={near ? poster : undefined}
      src={src}
      preload="none"
      muted
      loop
      playsInline
      disablePictureInPicture
      aria-label={label}
      aria-hidden={label ? undefined : true}
      tabIndex={-1}
    />
  );
}
