"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { HOUSE_TYPES } from "@/lib/constants";

export function SearchFilters({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [type, setType] = useState(params.get("type") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (type) sp.set("type", type);
    if (maxPrice) sp.set("maxPrice", maxPrice);
    router.push(`/listings${sp.toString() ? `?${sp}` : ""}`);
  }

  return (
    <form
      onSubmit={submit}
      className={`grid gap-3 rounded-2xl border border-line bg-white p-3 shadow-[0_18px_50px_-30px_rgba(22,20,19,0.5)] ${
        compact ? "sm:grid-cols-4" : "sm:grid-cols-[1.6fr_1fr_1fr_auto]"
      }`}
    >
      <div className="relative">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search location, e.g. Kilimani, Nakuru…"
          className="field border-transparent focus:ring-0"
          aria-label="Search by location"
        />
      </div>
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="field border-transparent focus:ring-0"
        aria-label="House type"
      >
        <option value="">Any type</option>
        {HOUSE_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <select
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        className="field border-transparent focus:ring-0"
        aria-label="Maximum price"
      >
        <option value="">Any price</option>
        <option value="10000">Up to 10k</option>
        <option value="20000">Up to 20k</option>
        <option value="35000">Up to 35k</option>
        <option value="50000">Up to 50k</option>
        <option value="100000">Up to 100k</option>
      </select>
      <button type="submit" className="btn-gold">
        Search
      </button>
    </form>
  );
}
