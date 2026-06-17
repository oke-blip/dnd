import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["framer-motion", "lucide-react"],
  },
  // Anchor Turbopack to this project so it doesn't latch onto a sibling lockfile.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
