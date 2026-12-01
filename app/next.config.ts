import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  // le SDK pump.fun est chargé par Node tel quel (le regrouper casse son format CommonJS : « exports is not defined »)
  serverExternalPackages: ["@pump-fun/pump-sdk"],
  // les pages sont les pages statiques construites depuis ../site (scripts/build-page.mjs)
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/index.html" },
        { source: "/list", destination: "/list.html" },
        { source: "/docs", destination: "/docs.html" },
        { source: "/orders", destination: "/orders.html" },
        { source: "/coins", destination: "/coins.html" },
        { source: "/coin/:mint", destination: "/coin.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default config;
