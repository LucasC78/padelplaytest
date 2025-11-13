import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    JWT_SECRET: process.env.JWT_SECRET,
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },

    // 👉 OBLIGATOIRE pour Prisma sur Vercel
    serverComponentsExternalPackages: ["@prisma/client", "prisma"],
  },

  // 👉 Empêche Vercel de supprimer Prisma du build
  webpack: (config) => {
    config.externals = [
      ...(config.externals || []),
      "@prisma/client",
      "prisma",
    ];
    return config;
  },
};

export default nextConfig;
