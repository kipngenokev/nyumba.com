"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ListingControls({ id, available }: { id: string; available: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await fetch(`/api/listings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !available }),
    });
    setBusy(false);
    router.refresh();
  }

  async function remove() {
    if (!confirm("Delete this listing permanently? This cannot be undone.")) return;
    setBusy(true);
    await fetch(`/api/listings/${id}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <button onClick={toggle} disabled={busy} className="text-ink-soft hover:text-ink disabled:opacity-50">
        {available ? "Mark as taken" : "Mark available"}
      </button>
      <span className="text-line">|</span>
      <button onClick={remove} disabled={busy} className="text-red-600 hover:text-red-700 disabled:opacity-50">
        Delete
      </button>
    </div>
  );
}
