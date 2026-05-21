import "server-only";
import { cookies } from "next/headers";

const BACKEND = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

/**
 * Server-side fetch to the backend API. For authenticated calls we forward the
 * incoming request's cookies so the backend can read the session.
 *
 * Network failures (backend down / still booting) are translated into an
 * ApiError(503) with a clear message instead of an opaque "fetch failed".
 */
async function api<T>(path: string, opts: { auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.auth) {
    const cookieHeader = (await cookies()).toString();
    if (cookieHeader) headers.cookie = cookieHeader;
  }

  let res: Response;
  try {
    res = await fetch(`${BACKEND}${path}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new ApiError(503, `Cannot reach the Nyumba API at ${BACKEND}. Is the backend running?`);
  }

  if (!res.ok) throw new ApiError(res.status, `Backend ${path} -> ${res.status}`);
  return res.json() as Promise<T>;
}

/** Like `api`, but returns `fallback` on any failure — for non-critical public reads. */
async function safeApi<T>(path: string, fallback: T): Promise<T> {
  try {
    return await api<T>(path);
  } catch (e) {
    console.warn(`[api] ${path} failed:`, e instanceof Error ? e.message : e);
    return fallback;
  }
}

// ---- Shared shapes returned by the backend ----
export type Media = { url: string; kind: string };
export type ListingCardData = {
  id: string;
  slug: string;
  title: string;
  type: string;
  price: number;
  location: string;
  available: boolean;
  media: Media[];
};
export type ListingDetail = ListingCardData & {
  description: string;
  mapLink: string | null;
  amenities: string;
  agent: { name: string; agency: string | null; phone: string; verified: boolean };
};
export type AgentListing = ListingCardData & { _count: { inquiries: number } };
export type OwnedListing = ListingDetail;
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
export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  read: boolean;
  createdAt: string;
  listing: { title: string; slug: string };
};

// ---- Public reads ----
export const getRecentListings = (take = 6) =>
  api<ListingCardData[]>(`/api/listings/recent?take=${take}`);

export const searchListings = (f: { q?: string; type?: string; maxPrice?: string }) => {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.type) sp.set("type", f.type);
  if (f.maxPrice) sp.set("maxPrice", f.maxPrice);
  return api<ListingCardData[]>(`/api/listings${sp.toString() ? `?${sp}` : ""}`);
};

export const getListingBySlug = async (slug: string): Promise<ListingDetail | null> => {
  try {
    return await api<ListingDetail>(`/api/listings/by-slug/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
};

export const getAllListingSlugs = () =>
  safeApi<{ slug: string; updatedAt: string }[]>(`/api/listings/slugs`, []);

// ---- Authenticated agent reads (forward session cookie) ----
export const getMyListings = () => api<AgentListing[]>(`/api/listings/mine`, { auth: true });
export const getMyInquiries = () => api<Inquiry[]>(`/api/inquiries/mine`, { auth: true });

export const getMyListing = async (id: string): Promise<OwnedListing | null> => {
  try {
    return await api<OwnedListing>(`/api/listings/mine/${encodeURIComponent(id)}`, { auth: true });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
};

// ---- Authenticated admin reads ----
export const listManagedAgents = () => api<ManagedAgent[]>(`/api/admin/agents`, { auth: true });
