import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { ListingForm } from "@/components/ListingForm";

export const metadata: Metadata = {
  title: "Post a property",
  robots: { index: false, follow: false },
};

export default async function NewListingPage() {
  const session = await getSession();
  if (session?.role !== "agent") redirect("/agent/login");
  return (
    <div className="shell max-w-3xl py-12">
      <Link href="/agent/dashboard" className="text-sm text-ink-muted hover:text-ink">
        ← Back to dashboard
      </Link>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Post a new property</h1>
      <p className="mb-8 mt-2 text-ink-muted">Fill in the details below. Listings publish instantly.</p>
      <ListingForm />
    </div>
  );
}
