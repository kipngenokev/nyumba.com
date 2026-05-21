import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getListingBySlug } from "@/lib/api";
import { MediaGallery } from "@/components/MediaGallery";
import { InquiryForm } from "@/components/InquiryForm";
import { formatKES, typeLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

function waLink(phone: string, message: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "254" + digits.slice(1);
  if (digits.startsWith("7") || digits.startsWith("1")) digits = "254" + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Listing not found" };
  const cover = listing.media.find((m) => m.kind === "IMAGE")?.url;
  const desc = `${typeLabel(listing.type)} in ${listing.location} — ${formatKES(
    listing.price
  )}/month. ${listing.description.slice(0, 120)}`;
  return {
    title: listing.title,
    description: desc,
    openGraph: {
      title: listing.title,
      description: desc,
      images: cover ? [cover] : undefined,
      type: "website",
    },
  };
}

export default async function ListingDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const amenities: string[] = JSON.parse(listing.amenities || "[]");
  const waMessage = `Hi ${listing.agent.name}, I'm interested in "${listing.title}" (${formatKES(
    listing.price
  )}/mo) on Nyumba. Is it still available?`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Apartment",
    name: listing.title,
    description: listing.description,
    image: listing.media.filter((m) => m.kind === "IMAGE").map((m) => m.url),
    numberOfRoomsTotal: typeLabel(listing.type),
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "KES",
      availability: listing.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    address: { "@type": "PostalAddress", addressLocality: listing.location, addressCountry: "KE" },
  };

  return (
    <div className="shell py-10 lg:pb-10 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-6 text-sm text-ink-muted">
        <Link href="/listings" className="hover:text-ink">Homes</Link>
        <span className="mx-2">/</span>
        <span className="text-ink-soft">{typeLabel(listing.type)}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        {/* Main column */}
        <div>
          <MediaGallery media={listing.media} title={listing.title} />

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-gold/40 text-gold-dark">{typeLabel(listing.type)}</span>
              {listing.available ? (
                <span className="chip border-green-300 text-green-700">Available</span>
              ) : (
                <span className="chip">Taken</span>
              )}
            </div>
            <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{listing.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-ink-muted">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              {listing.location}
            </p>

            <div className="mt-8 border-t border-line pt-8">
              <h2 className="font-display text-2xl font-medium text-ink">About this home</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">
                {listing.description}
              </p>
            </div>

            {amenities.length > 0 && (
              <div className="mt-8 border-t border-line pt-8">
                <h2 className="font-display text-2xl font-medium text-ink">Amenities</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {amenities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-ink-soft">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                        ✓
                      </span>
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {listing.mapLink && (
              <div className="mt-8 border-t border-line pt-8">
                <h2 className="font-display text-2xl font-medium text-ink">Location</h2>
                <a
                  href={listing.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost mt-4"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                  Open in Google Maps
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_18px_50px_-30px_rgba(22,20,19,0.4)]">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-semibold text-ink">
                {formatKES(listing.price)}
              </span>
              <span className="text-sm text-ink-muted">/ month</span>
            </div>

            <div className="mt-5 flex items-center gap-3 border-y border-line py-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper font-display text-lg">
                {listing.agent.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-medium text-ink">{listing.agent.name}</p>
                  {listing.agent.verified && (
                    <span
                      title="Verified by Nyumba"
                      className="inline-flex items-center rounded-full bg-gold/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gold-dark"
                    >
                      ✓ Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  {listing.agent.agency ?? "Independent agent"}
                </p>
              </div>
            </div>

            <a href={waLink(listing.agent.phone, waMessage)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-5 w-full">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a9.2 9.2 0 0 1-4.9-4.3c-.4-.6-.7-1.4-.7-2.2 0-.8.4-1.2.6-1.4.2-.2.4-.2.5-.2h.4c.2 0 .3 0 .5.4l.6 1.4c0 .2.1.3 0 .5l-.3.4-.3.3c-.1.1-.2.3-.1.5a7 7 0 0 0 3.2 2.8c.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.5-.1l1.4.7c.2.1.4.2.4.3.1.1.1.6 0 .9Z" />
              </svg>
              Text agent on WhatsApp
            </a>
            <a href={`tel:${listing.agent.phone}`} className="btn-ghost mt-3 w-full">
              Call {listing.agent.phone}
            </a>
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-xl font-medium text-ink">Send an inquiry</h2>
            <p className="mb-4 mt-1 text-sm text-ink-muted">
              Have a question? Message the agent directly.
            </p>
            <InquiryForm listingId={listing.id} listingTitle={listing.title} />
          </div>
        </aside>
      </div>

      {/* Sticky mobile contact bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            <p className="font-display text-lg font-semibold text-ink">{formatKES(listing.price)}</p>
            <p className="text-xs text-ink-muted">per month</p>
          </div>
          <a
            href={waLink(listing.agent.phone, waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold flex-1 max-w-[60%]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
              <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a9.2 9.2 0 0 1-4.9-4.3c-.4-.6-.7-1.4-.7-2.2 0-.8.4-1.2.6-1.4.2-.2.4-.2.5-.2h.4c.2 0 .3 0 .5.4l.6 1.4c0 .2.1.3 0 .5l-.3.4-.3.3c-.1.1-.2.3-.1.5a7 7 0 0 0 3.2 2.8c.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.5-.1l1.4.7c.2.1.4.2.4.3.1.1.1.6 0 .9Z" />
            </svg>
            Text agent
          </a>
        </div>
      </div>
    </div>
  );
}
