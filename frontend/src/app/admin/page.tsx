import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { listManagedAgents } from "@/lib/api";
import { AgentManager } from "@/components/AgentManager";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const session = await getSession();
  if (session?.role !== "admin") redirect("/admin/login");

  const agents = await listManagedAgents();
  const activeCount = agents.filter((a) => a.active).length;
  const totalListings = agents.reduce((n, a) => n + a._count.listings, 0);

  return (
    <div className="shell py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Admin dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink">Hi, {session.name}</h1>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total agents", value: agents.length },
          { label: "Active agents", value: activeCount },
          { label: "Listings on platform", value: totalListings },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-white p-6">
            <p className="font-display text-3xl font-semibold text-ink">{s.value}</p>
            <p className="mt-1 text-sm text-ink-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <AgentManager agents={agents} />
      </div>
    </div>
  );
}
