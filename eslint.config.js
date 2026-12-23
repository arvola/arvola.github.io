import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import ts from "typescript-eslint";

export default defineConfig(
    { files: ["**/*.js"], extends: [js.configs.recommended] },
    { files: ["**/*.ts"], extends: [js.configs.recommended, ts.configs.recommended] },
    astro.configs.recommended,
    {
        files: ["**/*.astro"],
        languageOptions: { parserOptions: { parser: ts.parser } },
    },
    {
        files: ["**/*.ts", "**/*.astro"],
        plugins: { "@typescript-eslint": ts.plugin },
        rules: {
            "@typescript-eslint/no-import-type-side-effects": "error",
            "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
        },
    },
    {
        files: ["src/lib/**/*.ts", "src/references/**/*.ts"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        {
                            group: ["**/admin/**", "**/pages/**", "**/*.astro"],
                            message: "Keep content modules independent of the CMS and page templates.",
                        },
                    ],
                },
            ],
        },
    },
);
