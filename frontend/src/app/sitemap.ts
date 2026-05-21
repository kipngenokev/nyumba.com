import type { MetadataRoute } from "next";
import { getAllListingSlugs } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const listings = await getAllListingSlugs().catch(() => []);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/listings`, priority: 0.9 },
    { url: `${base}/about`, priority: 0.5 },
  ];

  const listingRoutes: MetadataRoute.Sitemap = listings.map((l) => ({
    url: `${base}/listings/${l.slug}`,
    lastModified: l.updatedAt,
    priority: 0.8,
  }));

  return [...staticRoutes, ...listingRoutes];
}
