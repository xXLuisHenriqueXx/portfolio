import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

function preloadInterFontPlugin(): Plugin {
  return {
    name: "preload-inter-font",
    enforce: "post",
    transformIndexHtml(html, ctx) {
      const bundle = ctx.bundle;
      if (!bundle) return html;

      const fontAsset = Object.keys(bundle).find(
        (fileName) =>
          fileName.includes("inter-latin-wght-normal") &&
          fileName.endsWith(".woff2"),
      );
      if (!fontAsset) return html;

      const href = `/portfolio/${fontAsset.replace(/^\/+/, "")}`;
      return {
        html,
        tags: [
          {
            tag: "link",
            attrs: {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              href,
              crossorigin: "anonymous",
            },
            injectTo: "head-prepend",
          },
        ],
      };
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: "/portfolio/",
  plugins: [react(), tailwindcss(), preloadInterFontPlugin()],
  build: {
    sourcemap: true,
  },
  resolve: {
    alias: {
      "@src": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
