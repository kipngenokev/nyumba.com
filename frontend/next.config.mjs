/** @type {import('next').NextConfig} */
const BACKEND = process.env.BACKEND_INTERNAL_URL ?? "http://localhost:4000";

const nextConfig = {
  reactStrictMode: true,
  // Allow an alternate build dir (e.g. for isolated test runs); defaults to .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Transparently proxy API + uploaded media to the standalone backend so the
  // browser only ever talks to this origin (keeps auth cookies first-party,
  // no CORS). Server components fetch the backend directly via BACKEND_INTERNAL_URL.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND}/api/:path*` },
      { source: "/uploads/:path*", destination: `${BACKEND}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
