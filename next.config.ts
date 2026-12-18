import type { NextConfig } from "next";

// Static export for GitHub Pages. Cache Components and Partial Prefetching
// are not supported with output: 'export' (node_modules/next/dist/docs/app/guides/static-exports.md).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  cacheComponents: false,
  partialPrefetching: false,
};

export default nextConfig;
