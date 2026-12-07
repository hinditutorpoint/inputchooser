export default [
    {
        files: ["InputChooser.js", "tests/**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "commonjs",
            globals: {
                window: "readonly",
                document: "readonly",
                navigator: "readonly",
                Image: "readonly",
                File: "readonly",
                FormData: "readonly",
                DataTransfer: "readonly",
                XMLHttpRequest: "readonly",
                CustomEvent: "readonly",
                URL: "readonly",
                HTMLElement: "readonly",
                globalThis: "readonly"
            }
        },
        rules: {
            "no-unused-vars": ["warn", { argsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" }],
            "no-undef": "error",
            "no-dupe-keys": "error",
            "no-unreachable": "error",
            "eqeqeq": ["warn", "smart"]
        }
    }
];
