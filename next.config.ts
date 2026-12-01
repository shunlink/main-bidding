import type { NextConfig } from "next";

// Baked at build time; default localhost for monorepo local proxy (override in prod with BIDDING_SERVICE_URL).
const biddingProxyTarget =
  process.env.BIDDING_DEV_URL ??
  process.env.BIDDING_SERVICE_URL ??
  "http://localhost:3002";

const nextConfig: NextConfig = {
  serverExternalPackages: ["wrangler", "miniflare", "workerd", "sharp"],
  async rewrites() {
    if (!biddingProxyTarget) {
      return [];
    }
    const base = biddingProxyTarget.replace(/\/$/, "");
    return [
      { source: "/bidding", destination: `${base}/bidding` },
      { source: "/bidding/:path*", destination: `${base}/bidding/:path*` },
    ];
  },
};

export default nextConfig;
