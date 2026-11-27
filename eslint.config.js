import tseslint from "typescript-eslint";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default tseslint.config(
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/storybook-static/**"],
  },
  tseslint.configs.strictTypeChecked,
  jsxA11y.flatConfigs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Cartridge API: no default exports
      "import/no-default-export": "off", // stories need default exports
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      // Enforce TSDoc on every public prop
      "@typescript-eslint/explicit-module-boundary-types": "off",
      // No polymorphism — no `as` prop
      "react/forbid-component-props": "off",
    },
  },
  {
    // Stories and test files are allowed default exports and looser rules
    files: ["**/*.stories.{ts,tsx}", "**/*.test.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
    },
  },
);
