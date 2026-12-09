import type { NextConfig } from "next";
import { DEFAULT_API_BASE, DEFAULT_API_PROXY_BASE } from "./app/lib/api-config";

const APP_BASE_PATH = "/sibudaya";

const nextConfig: NextConfig = {
  basePath: APP_BASE_PATH,
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/",
        destination: APP_BASE_PATH,
        permanent: false,
        basePath: false,
      },
      {
        source: "/verify-email",
        destination: `${APP_BASE_PATH}/verify-email`,
        permanent: false,
        basePath: false,
      },
      {
        source: "/auth/verify-email",
        destination: `${APP_BASE_PATH}/auth/verify-email`,
        permanent: false,
        basePath: false,
      },
    ];
  },
  // Expose env vars ke client
  env: {
    NEXT_PUBLIC_BASE_PATH: APP_BASE_PATH,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE,
    NEXT_PUBLIC_API_PROXY_BASE: process.env.NEXT_PUBLIC_API_PROXY_BASE ?? DEFAULT_API_PROXY_BASE,
  },
};

export default nextConfig;
