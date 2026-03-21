import { resolve } from "node:path";

import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

// Build frontend with Vite
await build({
  root: resolve(import.meta.dirname!, "src"),
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname!, "src"),
    },
  },
  build: {
    outDir: resolve(import.meta.dirname!, "dist/client"),
    emptyOutDir: true,
  },
});

// Bundle server entry with Vite (Node target)
await build({
  build: {
    ssr: "./src/index.ts",
    outDir: "./dist",
    emptyOutDir: false,
    rollupOptions: {
      output: {
        entryFileNames: "preview.mjs",
        banner: "#!/usr/bin/env node",
      },
    },
  },
});

console.log("Build complete: dist/preview.mjs");
