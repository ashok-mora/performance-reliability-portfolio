import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      { source: "/case-studies", destination: "/walkthroughs", permanent: false },
      { source: "/articles", destination: "/writing", permanent: false },
    ];
  },
};

export default nextConfig;
