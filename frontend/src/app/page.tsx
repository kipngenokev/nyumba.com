import Link from "next/link";
import { Suspense } from "react";
import { getRecentListings } from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";
import { SearchFilters } from "@/components/SearchFilters";
import { HOUSE_TYPES, typeLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

async function FeaturedListings() {
  let listings;
  try {
    listings = await getRecentListings(6);
  } catch {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-ink-muted">
        Listings are temporarily unavailable. Please refresh in a moment.
      </p>
    );
  }

  if (listings.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-ink-muted">
        No homes listed yet. Please check back soon — new listings are added regularly.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((l) => (
        <ListingCard key={l.id} listing={l} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="eyebrow">Curated homes · Kenya</p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
              Find a place that
              <br />
              <span className="text-gold">feels like home.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink-muted sm:mt-6 sm:text-lg">
              Bedsitters to maisonettes — browse honest listings with real photos, video tours,
              verified map locations, and a direct line to the agent.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/listings" className="btn-dark">Browse all homes</Link>
              <Link href="/listings?type=BEDSITTER" className="btn-ghost">Bedsitters from 9k</Link>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-gold-soft/30 via-paper to-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=70"
                alt="A bright, well-furnished apartment living room"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-line bg-white px-5 py-4 shadow-lg sm:block">
              <p className="font-display text-2xl font-semibold text-ink">100%</p>
              <p className="text-xs text-ink-muted">Direct agent contact</p>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="shell -mt-4 pb-4">
          <Suspense>
            <SearchFilters />
          </Suspense>
        </div>
      </section>

      {/* Quick type links */}
      <section className="shell py-8">
        <div className="flex flex-wrap gap-2.5">
          {HOUSE_TYPES.map((t) => (
            <Link
              key={t.value}
              href={`/listings?type=${t.value}`}
              className="chip transition-colors hover:border-gold hover:text-gold-dark"
            >
              {t.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="shell py-10">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="eyebrow">Fresh listings</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Recently added homes</h2>
          </div>
          <Link href="/listings" className="hidden text-sm text-ink-soft hover:text-ink sm:block">
            View all →
          </Link>
        </div>
        <Suspense fallback={<p className="text-ink-muted">Loading homes…</p>}>
          <FeaturedListings />
        </Suspense>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-white">
        <div className="shell grid gap-8 py-16 sm:grid-cols-3">
          {[
            { n: "01", t: "Search with intent", d: "Filter by location, house type and budget. Every listing shows real photos and the map pin." },
            { n: "02", t: "Tour from anywhere", d: "Watch video walkthroughs and view galleries before you ever leave the house." },
            { n: "03", t: "Talk to the agent", d: "Message or WhatsApp the agent directly — no middlemen, no guesswork." },
          ].map((s) => (
            <div key={s.n}>
              <span className="font-display text-3xl font-semibold text-gold">{s.n}</span>
              <h3 className="mt-3 text-xl font-medium text-ink">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Agent CTA */}
      <section className="shell py-20">
        <div className="overflow-hidden rounded-[2rem] bg-ink px-8 py-14 text-center sm:px-16">
          <p className="eyebrow">Rent with confidence</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-semibold text-paper">
            Every listing comes from a verified agent.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-paper/70">
            Agents on Nyumba are vetted and onboarded by our team — so the home you see is the home
            you get, with a real person behind every listing.
          </p>
          <Link href="/listings" className="btn-gold mt-8">Start your search</Link>
        </div>
      </section>
    </>
  );
}
