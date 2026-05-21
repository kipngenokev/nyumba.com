import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { getMyListing } from "@/lib/api";
import { ListingForm } from "@/components/ListingForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Edit listing",
  robots: { index: false, follow: false },
};

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (session?.role !== "agent") redirect("/agent/login");

  const { id } = await params;
  const listing = await getMyListing(id);
  if (!listing) notFound();

  const amenities: string[] = JSON.parse(listing.amenities || "[]");

  return (
    <div className="shell max-w-3xl py-12">
      <Link href="/agent/dashboard" className="text-sm text-ink-muted hover:text-ink">
        ← Back to dashboard
      </Link>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Edit listing</h1>
      <p className="mb-8 mt-2 text-ink-muted">
        Update the details, price, amenities or media. Re-uploading media replaces the old set.
      </p>
      <ListingForm
        initial={{
          id: listing.id,
          slug: listing.slug,
          title: listing.title,
          description: listing.description,
          type: listing.type,
          price: listing.price,
          location: listing.location,
          mapLink: listing.mapLink,
          amenities,
          media: listing.media.map((m) => ({ url: m.url, kind: m.kind })),
        }}
      />
    </div>
  );
}
