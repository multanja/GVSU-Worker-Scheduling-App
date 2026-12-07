import js from "@eslint/js";
import globals from "globals";

export default [
    {
        ignores: [
            "node_modules/**",
            "coverage/**",
            "docs/**"
        ]
    },
    {
        ...js.configs.recommended,
        files: ["script.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "script",
            globals: {
                ...globals.browser,
                module: "readonly"
            }
        },
        rules: {
            "indent": ["error", 4],
            "quotes": ["error", "double"],
            "semi": ["error", "always"],
            "eqeqeq": ["error", "always"],
            "no-var": "error",
            "prefer-const": "error",
            "no-trailing-spaces": "error",
            "no-unused-vars": "warn"
        }
    }
];