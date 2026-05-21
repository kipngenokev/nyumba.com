import Link from "next/link";
import { getSession } from "@/lib/session";
import { MobileNav } from "@/components/MobileNav";

export async function SiteHeader() {
  const session = await getSession();
  const dashboardHref = session?.role === "admin" ? "/admin" : "/agent/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-semibold tracking-tight text-ink">
            Nyumba
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-ink-soft md:flex">
          <Link href="/listings" className="transition-colors hover:text-ink">
            Browse homes
          </Link>
          <Link href="/listings?type=BEDSITTER" className="transition-colors hover:text-ink">
            Bedsitters
          </Link>
          <Link href="/listings?type=ONE_BR" className="transition-colors hover:text-ink">
            1 Bedroom
          </Link>
          <Link href="/about" className="transition-colors hover:text-ink">
            About
          </Link>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <Link href={dashboardHref} className="btn-dark h-10 px-5 py-0">
              {session.role === "admin" ? "Admin" : "Dashboard"}
            </Link>
          ) : (
            <>
              <Link href="/listings" className="btn-dark h-10 px-5 py-0">
                Find a home
              </Link>
              <Link href="/agent/login" className="text-sm text-ink-soft hover:text-ink">
                Agent login
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu */}
        <MobileNav session={session ? { role: session.role, name: session.name } : null} />
      </div>
    </header>
  );
}
