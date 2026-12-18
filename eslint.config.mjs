import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import js from "@eslint/js";

export default defineConfig([
  globalIgnores(["test/fixtures"]),
  {
    plugins: { js },
    extends: ["js/recommended"],
  },
  {
    ignores: ["runtimes/**"],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ["runtimes/*.js"],
    languageOptions: {
      globals: {
        $SOURCE: "readonly",
      },
    },
  },
  {
    files: ["runtimes/browser.js", "runtimes/browser-host.js"],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ["runtimes/node.js"],
    languageOptions: {
      globals: globals.node,
    },
  },
]);
