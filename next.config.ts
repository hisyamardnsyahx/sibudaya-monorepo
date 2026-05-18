import type { NextConfig } from "next";
import { DEFAULT_API_BASE, DEFAULT_API_PROXY_BASE } from "./app/lib/api-config";

const nextConfig: NextConfig = {
  basePath: "/sibudaya",
  // Expose env vars ke client
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE,
    NEXT_PUBLIC_API_PROXY_BASE: process.env.NEXT_PUBLIC_API_PROXY_BASE ?? DEFAULT_API_PROXY_BASE,
  },
};

export default nextConfig;
