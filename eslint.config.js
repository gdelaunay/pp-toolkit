import js from "@eslint/js";

export default [
  { ignores: ["node_modules/", "_upstream/", "sandbox/", "engine/fx/bin/", "engine/fx/obj/", "engine/fx/dist/"] },
  {
    files: ["**/*.mjs"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: { console: "readonly", process: "readonly", URL: "readonly", fetch: "readonly", AbortSignal: "readonly", TextEncoder: "readonly", TextDecoder: "readonly", setTimeout: "readonly", clearTimeout: "readonly", setInterval: "readonly", clearInterval: "readonly", Buffer: "readonly", structuredClone: "readonly" },
    },
    rules: {
      "max-len": ["warn", { code: 160, ignoreComments: true, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreRegExpLiterals: true }],
      "no-duplicate-imports": "error",
      "no-empty": ["error", { allowEmptyCatch: false }],
      "no-unused-vars": ["warn", { args: "none", ignoreRestSiblings: true }],
      "no-irregular-whitespace": ["error", { skipTemplates: true }],
    },
  },
];
