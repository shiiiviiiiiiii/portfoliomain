import js from "@eslint/js";
import globals from "globals";

// The site's scripts share one global scope, loaded in the order index.html lists them.
const shared = { CONTENT: "readonly", SCENES: "readonly", ART: "readonly", TrailField: "readonly", Pages: "readonly" };

export default [
  js.configs.recommended,
  {
    files: ["*.js"],
    ignores: ["*.config.js"],
    languageOptions: { sourceType: "script", globals: { ...globals.browser, ...shared } },
    rules: {
      "no-unused-vars": ["error", { vars: "local" }],
      "no-redeclare": ["error", { builtinGlobals: false }],
      "no-eval": "error",
      "no-implied-eval": "error",
    },
  },
  { files: ["trail.js"], languageOptions: { globals: { module: "readonly" } } },
  { files: ["*.config.js", "tests/**"], languageOptions: { globals: { ...globals.node, ...globals.browser, CONTENT: "readonly" } }, rules: { "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }] } },
];
