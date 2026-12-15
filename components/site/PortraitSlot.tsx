import React from "react";
import Image from "next/image";
import { Todo } from "./Todo";

/**
 * Jake's portrait, 4:5, rounded. When `src` is null (file not in public/ yet)
 * it renders a neutral placeholder with the jo mark, so the layout and the
 * build never depend on the photo existing. Real photos get the soft colour
 * grade in styles/globals.css (.portrait-tone) so they sit on the pale canvas.
 */
export default function PortraitSlot({
  src,
  priority = false,
  sizes = "(min-width: 768px) 360px, 320px",
  className = "",
  todo,
}: {
  src: string | null;
  priority?: boolean;
  sizes?: string;
  className?: string;
  /** Preview-only note shown under the placeholder */
  todo?: React.ReactNode;
}) {
  return (
    <figure className={className}>
      <div className={`relative aspect-[4/5] w-full overflow-hidden rounded-site ${src ? "portrait-tone" : "bg-ink/[0.06]"}`}>
        {src ? (
          <Image
            src={src}
            alt="Portrait of Jake Owens"
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center border border-line rounded-site"
            role="img"
            aria-label="Photo of Jake Owens coming soon"
          >
            <img src="/optimized/jo-mark.webp" alt="" width={200} height={249} className="jo-img h-auto w-[28%] opacity-25" />
          </div>
        )}
      </div>
      {!src && todo ? <Todo className="mt-3 text-[12px]">{todo}</Todo> : null}
    </figure>
  );
}
