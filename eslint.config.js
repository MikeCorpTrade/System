import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

// Rule S1 of CONTRIBUTING.md: no HTML string, no dynamic code.
const FORBIDDEN = "Not allowed in System: no HTML string and no dynamic code (CONTRIBUTING.md).";
const HTML_SINKS = ["innerHTML", "outerHTML", "insertAdjacentHTML", "dangerouslySetInnerHTML"];

export default tseslint.config(
  { ignores: ["dist", "dist-demo", "test-results", "playwright-report"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  reactHooks.configs["recommended-latest"],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-restricted-properties": [
        "error",
        ...HTML_SINKS.map((property) => ({ property, message: FORBIDDEN })),
        { object: "document", property: "write", message: FORBIDDEN },
      ],
    },
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/**/*.test.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name=/^(style|dangerouslySetInnerHTML)$/]",
          message: "System writes no style attribute (strict CSP) and no HTML string.",
        },
      ],
    },
  },
  prettier,
);
