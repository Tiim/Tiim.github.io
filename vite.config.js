import { resolve } from "path";
import { fileURLToPath } from "url";
import { sveltekit } from "@sveltejs/kit/vite";
import adapter from "@sveltejs/adapter-static";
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

// The default prerender entries cover all static routes, the dynamic routes
// export `entries()`.
const kitOptions = {
  adapter: adapter(),
  // 404.html is served at any depth, so it can't use relative asset paths.
  paths: { relative: false },
};

export default defineConfig({
  plugins: [socialMedia(), sveltekit(kitOptions), svg(svgOptions)],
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
