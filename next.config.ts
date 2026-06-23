import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Slides are large and image-first; serve modern formats with a wide size ladder.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1200, 1920, 2560, 3840],
    imageSizes: [256, 384, 512],
  },
};

export default nextConfig;
