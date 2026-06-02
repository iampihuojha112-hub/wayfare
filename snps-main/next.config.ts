import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // react-leaflet v4 can't survive StrictMode's dev double-mount
  // ("Map container is already initialized"), so we disable it.
  reactStrictMode: false,
  serverExternalPackages: ["mongoose"],
  // TypeScript (strict) is the source of truth; ESLint isn't wired into builds.
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
