import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell flex flex-col items-center py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-ink-muted">The home may have been taken down or the link is wrong.</p>
      <Link href="/listings" className="btn-dark mt-6">Browse homes</Link>
    </div>
  );
}
