import type { NextConfig } from "next";

const API_BASE = process.env.BACKEND_URL || "http://127.0.0.1:8765";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_BASE}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
