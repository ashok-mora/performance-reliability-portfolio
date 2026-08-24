import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Pre-generated assets are WebP; the optimizer serves AVIF where accepted.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
