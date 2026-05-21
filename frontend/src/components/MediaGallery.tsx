"use client";

import { useRef, useState } from "react";

type Item = { url: string; kind: string };

export function MediaGallery({ media, title }: { media: Item[]; title: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  if (media.length === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl border border-line bg-line/30 text-ink-muted">
        No media uploaded
      </div>
    );
  }

  const multiple = media.length > 1;

  function scrollToIndex(i: number) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  }

  function renderItem(m: Item, i: number) {
    return m.kind === "VIDEO" ? (
      <video
        src={m.url}
        controls
        playsInline
        className="h-full w-full bg-black object-contain"
      />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={m.url}
        alt={`${title} — ${i + 1} of ${media.length}`}
        className="h-full w-full object-cover"
        draggable={false}
      />
    );
  }

  return (
    <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-black/5">
      {/* Swipeable, scroll-snapping track (one item per frame) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {media.map((m, i) => (
          <div key={m.url} className="h-full w-full shrink-0 snap-center">
            {renderItem(m, i)}
          </div>
        ))}
      </div>

      {multiple && (
        <>
          {/* Count badge (top-right), Instagram-style */}
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-medium text-white">
            {active + 1}/{media.length}
          </span>

          {/* Desktop prev/next arrows (appear on hover) */}
          {active > 0 && (
            <button
              type="button"
              onClick={() => scrollToIndex(active - 1)}
              aria-label="Previous"
              className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-opacity group-hover:flex"
            >
              ‹
            </button>
          )}
          {active < media.length - 1 && (
            <button
              type="button"
              onClick={() => scrollToIndex(active + 1)}
              aria-label="Next"
              className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md transition-opacity group-hover:flex"
            >
              ›
            </button>
          )}

          {/* Dot indicators */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
            {media.map((m, i) => (
              <button
                key={m.url}
                type="button"
                onClick={() => scrollToIndex(i)}
                aria-label={`Go to item ${i + 1}`}
                aria-current={i === active}
                className={`h-1.5 rounded-full shadow-[0_0_3px_rgba(0,0,0,0.4)] transition-all duration-200 ${
                  i === active ? "w-4 bg-white" : "w-1.5 bg-white/60 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
