import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/quant/:path*",
        destination: "http://localhost:3031/:path*",
      },
    ];
  },
};

export default nextConfig;
