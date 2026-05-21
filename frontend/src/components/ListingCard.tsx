import Link from "next/link";
import { formatKES, typeLabel } from "@/lib/constants";

export type ListingCardData = {
  slug: string;
  title: string;
  type: string;
  price: number;
  location: string;
  available: boolean;
  media: { url: string; kind: string }[];
};

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const cover = listing.media.find((m) => m.kind === "IMAGE") ?? listing.media[0];
  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(22,20,19,0.35)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-line/40">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.url}
            alt={`${typeLabel(listing.type)} in ${listing.location}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink-muted">
            No photo yet
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-ink shadow-sm">
          {typeLabel(listing.type)}
        </span>
        {!listing.available && (
          <span className="absolute right-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-medium text-paper">
            Taken
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-medium leading-snug text-ink line-clamp-1">
          {listing.title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0">
            <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <span className="line-clamp-1">{listing.location}</span>
        </p>
        <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
          <span className="font-display text-lg font-semibold text-ink">
            {formatKES(listing.price)}
          </span>
          <span className="text-xs text-ink-muted">/ month</span>
        </div>
      </div>
    </Link>
  );
}
