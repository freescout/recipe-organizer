import { API_INTERNAL_URL } from "@/lib/apiUrl";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  images: {
    // Only our own Cloudinary account: next/image fetches and resizes
    // remote images on our server, so it must not accept any URL
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/djr7qwefw/image/upload/**",
      },
    ],
  },
  // The browser calls /api/... on our own domain and Next forwards it to
  // the Express API. For the browser it's the same site, so the auth cookie
  // is first-party: SameSite=Lax works in every browser, Safari included.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_INTERNAL_URL}/:path*` },
    ];
  },
};

export default nextConfig;
