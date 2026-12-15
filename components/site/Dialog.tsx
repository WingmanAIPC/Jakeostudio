import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { TbX } from "react-icons/tb";

const FOCUSABLE = 'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * Modal shell: dark backdrop, focus kept inside, Escape and backdrop click close,
 * page scroll locked, focus returned to the opener. Rendered into <body> so a
 * transformed ancestor (marquee, card hover) can't trap its fixed position.
 * Mount it only while open.
 */
export default function Dialog({
  label,
  onClose,
  onKey,
  children,
  className = "",
}: {
  label: string;
  onClose: () => void;
  /** Extra keys (e.g. arrows for prev/next) */
  onKey?: (e: KeyboardEvent) => void;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onKeyRef = useRef(onKey);
  onKeyRef.current = onKey;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement as HTMLElement | null;
    const list = () => Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
    (root.querySelector<HTMLElement>("[data-autofocus]") ?? list()[0])?.focus();

    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const items = list();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      onKeyRef.current?.(e);
    };

    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    window.addEventListener("keydown", handle);
    return () => {
      html.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handle);
      previous?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-theme="dark"
      className={`dialog-in fixed inset-0 z-[200] flex flex-col items-center justify-center gap-4 bg-black/[0.92] p-4 text-white md:p-8 ${className}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399] md:right-5 md:top-5"
        aria-label="Close"
      >
        <TbX className="h-5 w-5" aria-hidden />
      </button>
      {children}
    </div>,
    document.body,
  );
}
