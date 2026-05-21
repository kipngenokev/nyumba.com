"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AMENITIES, HOUSE_TYPES } from "@/lib/constants";

type Uploaded = { url: string; kind: string; name?: string };

export type ListingFormInitial = {
  id: string;
  slug: string;
  title: string;
  description: string;
  type: string;
  price: number;
  location: string;
  mapLink: string | null;
  amenities: string[];
  media: { url: string; kind: string }[];
};

export function ListingForm({ initial }: { initial?: ListingFormInitial }) {
  const router = useRouter();
  const isEdit = Boolean(initial);
  const fileRef = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<Uploaded[]>(initial?.media ?? []);
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities ?? []);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggleAmenity(a: string) {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    setUploading(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setMedia((prev) => [...prev, { url: data.url, kind: data.kind, name: file.name }]);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? `Could not upload ${file.name}.`);
      }
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function removeMedia(url: string) {
    setMedia((prev) => prev.filter((m) => m.url !== url));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: fd.get("title"),
      description: fd.get("description"),
      type: fd.get("type"),
      price: Number(fd.get("price")),
      location: fd.get("location"),
      mapLink: fd.get("mapLink"),
      amenities,
      media: media.map((m) => ({ url: m.url, kind: m.kind })),
    };

    const res = await fetch(isEdit ? `/api/listings/${initial!.id}` : "/api/listings", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      router.push(isEdit ? `/listings/${initial!.slug}` : `/listings/${data.slug}`);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not save listing.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-7">
      {/* Basics */}
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-xl font-medium text-ink">The basics</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="title">Listing title</label>
            <input id="title" name="title" required defaultValue={initial?.title} className="field" placeholder="Sunny 1 bedroom in Kilimani" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="type">House type</label>
              <select id="type" name="type" required className="field" defaultValue={initial?.type ?? ""}>
                <option value="" disabled>Select type</option>
                {HOUSE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="price">Monthly price (KES)</label>
              <input id="price" name="price" type="number" min={1} required defaultValue={initial?.price} className="field" placeholder="25000" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="location">Location</label>
            <input id="location" name="location" required defaultValue={initial?.location} className="field" placeholder="Kilimani, Nairobi" />
          </div>
          <div>
            <label className="label" htmlFor="mapLink">Google Maps link (optional)</label>
            <input id="mapLink" name="mapLink" type="url" defaultValue={initial?.mapLink ?? ""} className="field" placeholder="https://maps.app.goo.gl/…" />
          </div>
          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea id="description" name="description" required rows={5} defaultValue={initial?.description} className="field resize-none"
              placeholder="Describe the space, the neighbourhood, what's included…" />
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-xl font-medium text-ink">Amenities</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {AMENITIES.map((a) => {
            const active = amenities.includes(a);
            return (
              <button
                type="button"
                key={a}
                onClick={() => toggleAmenity(a)}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  active
                    ? "border-gold bg-gold/10 text-gold-dark"
                    : "border-line text-ink-soft hover:border-ink"
                }`}
              >
                {active ? "✓ " : ""}{a}
              </button>
            );
          })}
        </div>
      </section>

      {/* Media */}
      <section className="rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-xl font-medium text-ink">Photos &amp; video</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Images: JPG, PNG, WebP up to 5 MB · Video: MP4, WebM up to 50 MB.
        </p>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line py-10 text-center transition-colors hover:border-gold">
          <span className="font-medium text-ink">{uploading ? "Uploading…" : "Click to upload media"}</span>
          <span className="mt-1 text-xs text-ink-muted">You can select multiple files</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>

        {media.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {media.map((m) => (
              <div key={m.url} className="relative overflow-hidden rounded-lg border border-line">
                {m.kind === "VIDEO" ? (
                  <video src={m.url} className="aspect-square w-full bg-black object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.name ?? ""} className="aspect-square w-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => removeMedia(m.url)}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-xs text-paper"
                  aria-label="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={submitting || uploading} className="btn-dark">
          {submitting ? "Saving…" : isEdit ? "Save changes" : "Publish listing"}
        </button>
        <span className="text-sm text-ink-muted">
          {isEdit ? "Changes apply immediately." : "It goes live immediately."}
        </span>
      </div>
    </form>
  );
}
