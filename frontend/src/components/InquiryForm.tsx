"use client";

import { useState } from "react";

export function InquiryForm({
  listingId,
  listingTitle,
}: {
  listingId: string;
  listingTitle: string;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    const fd = new FormData(e.currentTarget);
    const body = {
      listingId,
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      message: fd.get("message"),
    };
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setStatus("sent");
      (e.target as HTMLFormElement).reset();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-xl border border-gold/40 bg-gold/5 p-5 text-sm text-ink-soft">
        <p className="font-medium text-ink">Message sent ✓</p>
        <p className="mt-1">The agent has received your inquiry and will reach out shortly.</p>
        <button onClick={() => setStatus("idle")} className="mt-3 text-sm text-gold-dark underline">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="iq-name">Your name</label>
          <input id="iq-name" name="name" required className="field" placeholder="Jane Wanjiru" />
        </div>
        <div>
          <label className="label" htmlFor="iq-phone">Phone</label>
          <input id="iq-phone" name="phone" className="field" placeholder="07xx xxx xxx" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="iq-email">Email</label>
        <input id="iq-email" name="email" type="email" required className="field" placeholder="you@email.com" />
      </div>
      <div>
        <label className="label" htmlFor="iq-message">Message</label>
        <textarea
          id="iq-message"
          name="message"
          required
          rows={4}
          className="field resize-none"
          defaultValue={`Hi, I'm interested in "${listingTitle}". Is it still available?`}
        />
      </div>
      {status === "error" && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="btn-dark w-full">
        {status === "sending" ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
