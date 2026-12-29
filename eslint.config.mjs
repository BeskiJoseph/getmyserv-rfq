import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextVitals from "eslint-config-next/core-web-vitals";

const backendFiles = ["apps/api/**/*.ts", "packages/shared/**/*.ts"];
const frontendFiles = ["apps/web/**/*.{ts,tsx,js,jsx}"];

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/coverage/**",
      "**/next-env.d.ts",
    ],
  },
  { ...js.configs.recommended, files: ["**/*.js", "**/*.mjs"] },
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: backendFiles,
  })),
  ...nextVitals.map((config) => ({ ...config, files: frontendFiles })),
  { files: frontendFiles, settings: { next: { rootDir: "apps/web/" } } },
];
