import React, { useState } from "react";

/**
 * Click-to-load YouTube player: only a thumbnail until the visitor presses play,
 * so no YouTube scripts or cookies load with the page.
 */
export default function YouTubeEmbed({
  videoId,
  title,
  className = "",
  thumbQuality = "maxresdefault",
}: {
  videoId: string;
  title: string;
  className?: string;
  thumbQuality?: "maxresdefault" | "hqdefault";
}) {
  const [active, setActive] = useState(false);
  const thumb = `https://img.youtube.com/vi/${videoId}/${thumbQuality}.jpg`;
  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;

  return (
    <div className={`relative aspect-video overflow-hidden rounded-site bg-black ${className}`} data-theme="dark">
      {active ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={src}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          className="group absolute inset-0 h-full w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399]"
          onClick={() => setActive(true)}
          aria-label={`Play video: ${title}`}
        >
          <img src={thumb} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/30">
              <svg className="ml-1 h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
