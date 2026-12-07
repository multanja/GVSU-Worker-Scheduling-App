import sonarjs from "eslint-plugin-sonarjs";
import globals from "globals";

export default [
    {
        ...sonarjs.configs.recommended,
        files: ["script.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "script",
            globals: {
                ...globals.browser,
                module: "readonly"
            }
        }
    }
];