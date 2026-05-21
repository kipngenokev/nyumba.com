"use client";

import Link from "next/link";
import { useState } from "react";

type SessionInfo = { role: "agent" | "admin"; name: string } | null;

const LINKS = [
  { href: "/listings", label: "Browse homes" },
  { href: "/listings?type=BEDSITTER", label: "Bedsitters" },
  { href: "/listings?type=ONE_BR", label: "1 Bedroom" },
  { href: "/listings?type=TWO_BR", label: "2 Bedroom" },
  { href: "/about", label: "About" },
];

export function MobileNav({ session }: { session: SessionInfo }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const dashboardHref = session?.role === "admin" ? "/admin" : "/agent/dashboard";

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={close}
            className="fixed inset-0 top-16 z-30 bg-ink/20"
          />
          <div className="fixed inset-x-0 top-16 z-40 border-b border-line bg-paper shadow-lg">
            <nav className="shell flex flex-col py-2">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={close}
                  className="border-b border-line/60 py-3 text-base text-ink-soft last:border-0 hover:text-ink"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-2 grid gap-2 pb-3 pt-2">
                {session ? (
                  <Link href={dashboardHref} onClick={close} className="btn-dark w-full">
                    {session.role === "admin" ? "Admin dashboard" : "My dashboard"}
                  </Link>
                ) : (
                  <>
                    <Link href="/listings" onClick={close} className="btn-dark w-full">
                      Find a home
                    </Link>
                    <Link href="/agent/login" onClick={close} className="btn-ghost w-full">
                      Agent login
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
