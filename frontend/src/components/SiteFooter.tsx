import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-white">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-xl font-semibold text-ink">Nyumba</span>
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-muted">
            A curated marketplace for homes across Kenya. Real photos, honest listings, and a direct
            line to the people who hold the keys.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link href="/listings" className="hover:text-ink">All homes</Link></li>
            <li><Link href="/listings?type=BEDSITTER" className="hover:text-ink">Bedsitters</Link></li>
            <li><Link href="/listings?type=ONE_BR" className="hover:text-ink">1 Bedroom</Link></li>
            <li><Link href="/listings?type=TWO_BR" className="hover:text-ink">2 Bedroom</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-ink-muted">Agents &amp; staff</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link href="/agent/login" className="hover:text-ink">Agent login</Link></li>
            <li><Link href="/admin/login" className="hover:text-ink">Admin login</Link></li>
            <li><Link href="/about" className="hover:text-ink">How it works</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="shell flex flex-col items-center justify-between gap-2 py-6 text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Nyumba. All rights reserved.</p>
          <p>Made for renters &amp; agents in Kenya.</p>
        </div>
      </div>
    </footer>
  );
}
