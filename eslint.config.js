import js from "@eslint/js";
import svelte from "eslint-plugin-svelte";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default [
  js.configs.recommended,
  ...svelte.configs["flat/recommended"],
  prettier,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.es2017,
        ...globals.node,
      },
    },
    rules: {
      "svelte/no-at-html-tags": "off", // Expected for markdown content rendering
      "svelte/no-navigation-without-resolve": "off", // The site has no base path, and most links come from content
      "svelte/require-each-key": "off", // Lists are prerendered and rarely change on the client
    },
  },
  {
    ignores: [".svelte-kit/**", "build/**", "static/**", "node_modules/**"],
  },
];
