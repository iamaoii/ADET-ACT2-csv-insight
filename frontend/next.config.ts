import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable Turbopack to avoid WASM binding issues on Windows
  experimental: {},
};

export default nextConfig;
