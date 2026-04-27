import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "arxiv.org" },
      { protocol: "https", hostname: "ar5iv.labs.arxiv.org" },
    ],
  },
};

export default nextConfig;
