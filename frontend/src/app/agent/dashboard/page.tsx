import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getMyListings, getMyInquiries } from "@/lib/api";
import { formatKES, typeLabel } from "@/lib/constants";
import { LogoutButton } from "@/components/LogoutButton";
import { ListingControls } from "@/components/ListingControls";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function DashboardPage() {
  const session = await getSession();
  if (session?.role !== "agent") redirect("/agent/login");

  const [listings, inquiries] = await Promise.all([getMyListings(), getMyInquiries()]);

  const unread = inquiries.filter((i) => !i.read).length;

  return (
    <div className="shell py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Agent dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink">Hi, {session.name}</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/agent/new" className="btn-dark">+ New listing</Link>
          <LogoutButton />
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active listings", value: listings.filter((l) => l.available).length },
          { label: "Total listings", value: listings.length },
          { label: "Unread inquiries", value: unread },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-6">
            <p className="font-display text-3xl font-semibold text-ink">{s.value}</p>
            <p className="mt-1 text-sm text-ink-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* Listings */}
        <section>
          <h2 className="font-display text-2xl font-medium text-ink">Your properties</h2>
          <div className="mt-4 space-y-4">
            {listings.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-ink-muted">
                No listings yet. <Link href="/agent/new" className="text-gold-dark underline">Post your first property</Link>.
              </p>
            )}
            {listings.map((l) => {
              const cover = l.media.find((m) => m.kind === "IMAGE") ?? l.media[0];
              return (
                <div key={l.id} className="flex gap-4 rounded-2xl border border-line bg-white p-4">
                  <div className="h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-line/40">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover.url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-ink-muted">No photo</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/listings/${l.slug}`} className="font-medium text-ink hover:text-gold-dark">
                        {l.title}
                      </Link>
                      <span className={`chip shrink-0 ${l.available ? "border-green-300 text-green-700" : ""}`}>
                        {l.available ? "Available" : "Taken"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {typeLabel(l.type)} · {l.location} · {formatKES(l.price)}/mo
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">{l._count.inquiries} inquiries</p>
                    <div className="mt-2 flex items-center gap-3 text-sm">
                      <Link href={`/agent/listings/${l.id}/edit`} className="text-gold-dark hover:underline">
                        Edit
                      </Link>
                      <span className="text-line">|</span>
                      <ListingControls id={l.id} available={l.available} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Inquiries */}
        <section>
          <h2 className="font-display text-2xl font-medium text-ink">Inquiries</h2>
          <div className="mt-4 space-y-3">
            {inquiries.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-ink-muted">
                No inquiries yet.
              </p>
            )}
            {inquiries.map((iq) => (
              <div
                key={iq.id}
                className={`rounded-xl border bg-white p-4 ${iq.read ? "border-line" : "border-gold/50 bg-gold/5"}`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-ink">{iq.name}</p>
                  <span className="text-xs text-ink-muted">
                    {new Date(iq.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">
                  re: <Link href={`/listings/${iq.listing.slug}`} className="underline">{iq.listing.title}</Link>
                </p>
                <p className="mt-2 text-sm text-ink-soft">{iq.message}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs">
                  <a href={`mailto:${iq.email}`} className="text-gold-dark hover:underline">{iq.email}</a>
                  {iq.phone && <a href={`tel:${iq.phone}`} className="text-gold-dark hover:underline">{iq.phone}</a>}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
