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
};

export default nextConfig;
