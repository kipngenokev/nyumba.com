import { Suspense } from "react";
import type { Metadata } from "next";
import { searchListings } from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";
import { SearchFilters } from "@/components/SearchFilters";
import { typeLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

type SP = { q?: string; type?: string; maxPrice?: string };

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SP>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const parts = [
    sp.type ? typeLabel(sp.type) : "Homes",
    sp.q ? `in ${sp.q}` : "for rent in Kenya",
  ];
  const title = parts.join(" ");
  return {
    title,
    description: `Browse ${title.toLowerCase()} on Nyumba. Real photos, video tours, map locations and direct agent contact.`,
  };
}

async function Results({ sp }: { sp: SP }) {
  let listings;
  try {
    listings = await searchListings(sp);
  } catch {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-14 text-center">
        <p className="font-display text-2xl text-ink">Listings are temporarily unavailable</p>
        <p className="mt-2 text-ink-muted">Please refresh the page in a moment.</p>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white p-14 text-center">
        <p className="font-display text-2xl text-ink">No homes match your search</p>
        <p className="mt-2 text-ink-muted">Try widening your budget or clearing filters.</p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 text-sm text-ink-muted">
        {listings.length} {listings.length === 1 ? "home" : "homes"} found
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>
    </>
  );
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  return (
    <div className="shell py-12">
      <header className="mb-8">
        <p className="eyebrow">Browse</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink">
          {sp.type ? `${typeLabel(sp.type)} homes` : "All homes"}
          {sp.q ? ` in ${sp.q}` : ""}
        </h1>
      </header>

      <div className="mb-10">
        <Suspense>
          <SearchFilters compact />
        </Suspense>
      </div>

      <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
        <Results sp={sp} />
      </Suspense>
    </div>
  );
}
