import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How Nyumba works",
  description:
    "Nyumba connects renters directly with trusted agents and landlords across Kenya — honest listings, real photos and video, and direct contact.",
};

export default function AboutPage() {
  return (
    <div className="shell max-w-3xl py-16">
      <p className="eyebrow">About</p>
      <h1 className="mt-3 font-display text-5xl font-semibold leading-tight text-ink">
        Renting, without the runaround.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-ink-muted">
        Nyumba is a curated marketplace for homes across Kenya. We believe finding a place to live
        should feel calm and honest — not like a maze of brokers and blurry photos. Every listing
        carries real images, optional video tours, a verified map location, transparent pricing, and
        a direct line to the agent who holds the keys.
      </p>

      <div className="mt-12 space-y-8">
        <div>
          <h2 className="font-display text-2xl font-medium text-ink">For renters</h2>
          <p className="mt-2 leading-relaxed text-ink-soft">
            Search by location, house type and budget. Compare homes side by side, watch a walkthrough,
            then message or WhatsApp the agent directly. No account needed.
          </p>
        </div>
        <div>
          <h2 className="font-display text-2xl font-medium text-ink">For agents</h2>
          <p className="mt-2 leading-relaxed text-ink-soft">
            Agents are vetted and registered by the Nyumba team. Once onboarded, you post properties
            with photos and a short video, set the price and amenities, and manage every inquiry from
            one dashboard. Already an agent? <Link href="/agent/login" className="text-gold-dark underline">Log in here</Link>.
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/listings" className="btn-dark">Browse homes</Link>
        <Link href="/agent/login" className="btn-ghost">Agent login</Link>
      </div>
    </div>
  );
}
