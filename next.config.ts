import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  experimental: { staleTimes: { dynamic: 30, static: 180 } },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.unsplash.com" },
      {
        protocol: "https",
        hostname: "znmastaqdaplodjspmgr.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;