import globals from "globals";

export default [{
  files: ["src/**/*.{js,jsx}"],
  languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.browser, parserOptions: { ecmaFeatures: { jsx: true } } },
  // Existing JSX uses the automatic React runtime and retains imports while features are toggled.
  rules: { "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }] }
}];
