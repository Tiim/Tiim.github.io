import { resolve } from "path";
import { fileURLToPath } from "url";
import { sveltekit } from "@sveltejs/kit/vite";
import svg from "@poppanator/sveltekit-svg";
import { defineConfig } from "vite";
import { socialMedia } from "./vite-plugin-socialmedia.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

const svgOptions = {
  svgOptions: {
    multipass: true,
    plugins: [
      {
        name: "preset-default",
        params: { overrides: { removeViewBox: false } },
      },
    ],
  },
};

export default defineConfig({
  plugins: [socialMedia(), sveltekit(), svg(svgOptions)],
  resolve: {
    alias: {
      $content: resolve("./content"),
      "@": resolve(__dirname, "src"),
    },
  },
  server: {
    fs: {
      allow: ["content"],
    },
  },
});
