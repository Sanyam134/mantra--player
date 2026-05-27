import js from "@eslint/js";

export default [
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: {
                process: "readonly",
                console: "readonly",
                setTimeout: "readonly",
                Date: "readonly",
                fetch: "readonly",
                Audio: "readonly",
                document: "readonly",
                window: "readonly",
                navigator: "readonly",
                alert: "readonly",
                URLSearchParams: "readonly"
            }
        },
        rules: {
            "no-unused-vars": "warn",
            "no-undef": "error"
        }
    }
];
