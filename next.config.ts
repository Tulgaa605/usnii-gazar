import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(process.cwd()),
  serverExternalPackages: ["mysql2"],
  staleTimes: {
    dynamic: 30,
    static: 180,
  },
};

export default nextConfig;
