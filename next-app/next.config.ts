import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Plain files in `out/`, so any static host can serve the site. */
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
