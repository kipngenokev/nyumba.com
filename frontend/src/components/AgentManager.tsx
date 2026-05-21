"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type ManagedAgent = {
  id: string;
  name: string;
  email: string;
  phone: string;
  agency: string | null;
  verified: boolean;
  active: boolean;
  createdAt: string;
  _count: { listings: number; inquiries: number };
};

export function AgentManager({ agents }: { agents: ManagedAgent[] }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function createAgent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreating(true);
    setError("");
    setOk("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await fetch("/api/admin/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        agency: fd.get("agency"),
        password: fd.get("password"),
      }),
    });
    if (res.ok) {
      form.reset();
      setOk("Agent registered. They can now log in.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not register agent.");
    }
    setCreating(false);
  }

  async function toggleActive(a: ManagedAgent) {
    setBusyId(a.id);
    await fetch(`/api/admin/agents/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !a.active }),
    });
    setBusyId(null);
    router.refresh();
  }

  async function remove(a: ManagedAgent) {
    if (!confirm(`Delete ${a.name}? This also removes their ${a._count.listings} listing(s).`)) return;
    setBusyId(a.id);
    await fetch(`/api/admin/agents/${a.id}`, { method: "DELETE" });
    setBusyId(null);
    router.refresh();
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
      {/* Register agent */}
      <section className="lg:sticky lg:top-24 lg:h-fit">
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-display text-xl font-medium text-ink">Register a new agent</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Agents you create are verified and can log in immediately.
          </p>
          <form onSubmit={createAgent} className="mt-5 space-y-3">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" name="name" required className="field" placeholder="Faith Ouma" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required className="field" placeholder="faith@email.com" />
            </div>
            <div>
              <label className="label" htmlFor="phone">Phone (WhatsApp)</label>
              <input id="phone" name="phone" required className="field" placeholder="07xx xxx xxx" />
            </div>
            <div>
              <label className="label" htmlFor="agency">Agency (optional)</label>
              <input id="agency" name="agency" className="field" placeholder="Coastline Homes" />
            </div>
            <div>
              <label className="label" htmlFor="password">Temporary password</label>
              <input id="password" name="password" type="text" required minLength={6} className="field" placeholder="At least 6 characters" />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {ok && <p className="text-sm text-green-700">{ok}</p>}
            <button type="submit" disabled={creating} className="btn-dark w-full">
              {creating ? "Registering…" : "Register agent"}
            </button>
          </form>
        </div>
      </section>

      {/* Agents list */}
      <section>
        <h2 className="font-display text-xl font-medium text-ink">
          Registered agents ({agents.length})
        </h2>
        <div className="mt-4 space-y-3">
          {agents.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-ink-muted">
              No agents yet. Register your first one on the left.
            </p>
          )}
          {agents.map((a) => (
            <div key={a.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-ink">{a.name}</p>
                    {a.verified && (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold-dark">
                        Verified
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        a.active ? "bg-green-100 text-green-700" : "bg-ink/10 text-ink-muted"
                      }`}
                    >
                      {a.active ? "Active" : "Suspended"}
                    </span>
                  </div>
                  <p className="truncate text-sm text-ink-muted">
                    {a.email} · {a.phone}
                    {a.agency ? ` · ${a.agency}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {a._count.listings} listings · {a._count.inquiries} inquiries
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 border-t border-line pt-3 text-sm">
                <button
                  onClick={() => toggleActive(a)}
                  disabled={busyId === a.id}
                  className="text-ink-soft hover:text-ink disabled:opacity-50"
                >
                  {a.active ? "Suspend" : "Reactivate"}
                </button>
                <span className="text-line">|</span>
                <button
                  onClick={() => remove(a)}
                  disabled={busyId === a.id}
                  className="text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
