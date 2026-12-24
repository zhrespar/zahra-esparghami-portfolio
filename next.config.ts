import type { NextConfig } from "next";

// GitHub Pages serves plain files from a subfolder. The workflow in .github/workflows sets this; everywhere else it is empty.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  ...(basePath
    ? { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }
    : {
        async redirects() {
          return [
            { source: "/", has: [{ type: "cookie" as const, key: "lang", value: "tr" }], destination: "/tr", permanent: false },
            { source: "/", destination: "/en", permanent: false },
          ];
        },
      }),
};
export default nextConfig;
