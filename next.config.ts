import type { NextConfig } from "next";

/**
 * Alamat backend yang dipanggil dari server Next.js.
 * Peramban TIDAK memanggil api.kawal.site langsung. Peramban memanggil /api/v1/... di domain
 * yang sama, lalu rewrites di bawah meneruskannya ke backend (lihat Dokumentasi Integrasi bagian 2).
 */
const API = process.env.API_INTERNAL_URL ?? "https://api.kawal.site";

/** API_MOCK=1 membuat semua /api/* dilayani data dummy di src/mocks, tanpa backend. */
const MOCK = process.env.API_MOCK === "1";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: MOCK ? "/mock-api/:path*" : `${API}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
