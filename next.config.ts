import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the server to bind to the PORT env var (required on Render)
  serverRuntimeConfig: {
    port: process.env.PORT || 3000,
  },
};

export default nextConfig;
