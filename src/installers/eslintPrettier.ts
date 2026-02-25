import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";

export const installESLintPrettier = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useEslintPrettier) return true;

  const pm = answers.packageManager;
  const useTypescript = answers.useTypescript;

  // ESLint packages
  const eslintDeps = [
    "eslint",
    "eslint-plugin-react",
    "eslint-plugin-react-hooks",
    "eslint-plugin-jsx-a11y",
    "eslint-plugin-import",
    "eslint-config-prettier",
    "eslint-plugin-prettier",
    "prettier",
    ...(answers.useTailwind ? ["prettier-plugin-tailwindcss"] : []),
  ];

  // TypeScript packages
  if (useTypescript) {
    eslintDeps.push(
      "@typescript-eslint/eslint-plugin",
      "@typescript-eslint/parser",
      "typescript-eslint",
    );
  }

  let installCmd = pm;
  let installArgs: string[];

  if (pm === "npm") {
    installArgs = ["install", "-D", ...eslintDeps];
  } else if (pm === "yarn") {
    installArgs = ["add", "-D", ...eslintDeps];
  } else {
    // pnpm
    installArgs = ["add", "-D", ...eslintDeps];
  }

  const installSuccess = await withSpinner(
    `Installing ESLint + Prettier using ${pm}...`,
    "ESLint & Prettier installed successfully",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install ESLint/Prettier packages",
  );

  if (!installSuccess) return false;

  const eslintConfigPath = path.join(targetDir, `eslint.config.js`);

  const eslintConfigContent = useTypescript
    ? `import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import prettier from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parser: tseslint.parser,
      parserOptions: {
        project: "./tsconfig.app.json",
      },
    },
    plugins: {
      react,
      "jsx-a11y": jsxA11y,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "jsx-a11y/alt-text": "warn",
      "jsx-a11y/anchor-has-content": "warn",
      "jsx-a11y/anchor-is-valid": "warn",
    },
  },
]);
`
    : `import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettier from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite, prettier],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      react,
      "jsx-a11y": jsxA11y,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "jsx-a11y/alt-text": "warn",
      "jsx-a11y/anchor-has-content": "warn",
      "jsx-a11y/anchor-is-valid": "warn",
    },
  },
]);
`;

  try {
    await fs.writeFile(eslintConfigPath, eslintConfigContent);
    clack.log.success(`Created eslint.config.js`);
  } catch (err) {
    clack.log.error(
      `Failed to create ESLint config: ${(err as Error).message}`,
    );
    return false;
  }

  // Create Prettier config file
  const prettierConfigPath = path.join(targetDir, ".prettierrc");

  const prettierConfigContent = {
    semi: true,
    singleQuote: false,
    tabWidth: 2,
    trailingComma: "es5",
    ...(answers.useTailwind && { plugins: ["prettier-plugin-tailwindcss"] }),
  };

  try {
    await fs.writeFile(
      prettierConfigPath,
      JSON.stringify(prettierConfigContent, null, 2),
    );
    clack.log.success("Created .prettierrc");
  } catch (err) {
    clack.log.error(
      `Failed to create Prettier config: ${(err as Error).message}`,
    );
    return false;
  }

  // Create .prettierignore
  const prettierIgnorePath = path.join(targetDir, ".prettierignore");
  const prettierIgnoreContent = `# Dependencies
node_modules
.pnpm-store

# Build output
dist
build
*.min.js
*.min.css

# Logs
*.log

# Environment files
.env
.env.local
.env.*.local

# Cache
.cache
*.cache

# Public assets
public

# Lock files
package-lock.json
yarn.lock
pnpm-lock.yaml
bun.lockb
`;

  try {
    await fs.writeFile(prettierIgnorePath, prettierIgnoreContent);
    clack.log.success("Created .prettierignore");
  } catch (err) {
    clack.log.error(
      `Failed to create .prettierignore: ${(err as Error).message}`,
    );
    return false;
  }

  // Update package.json with lint and format scripts
  const packageJsonPath = path.join(targetDir, "package.json");

  try {
    const packageJsonContent = await fs.readFile(packageJsonPath, "utf-8");
    const packageJson = JSON.parse(packageJsonContent);

    // Add scripts
    packageJson.scripts = {
      ...packageJson.scripts,
      lint: "eslint . --ext .ts,.tsx,.js,.jsx",
      "lint:fix": "eslint . --ext .ts,.tsx,.js,.jsx --fix",
      format: "prettier --write .",
      "format:check": "prettier --check .",
    };

    await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2));
    clack.log.success("Added lint and format scripts to package.json");
  } catch (err) {
    clack.log.error(`Failed to update package.json: ${(err as Error).message}`);
    return false;
  }

  // Install additional peer dependencies for ESLint config
  const peerDeps = ["globals"];
  let peerInstallArgs: string[];

  if (pm === "npm") {
    peerInstallArgs = ["install", "-D", ...peerDeps];
  } else if (pm === "yarn") {
    peerInstallArgs = ["add", "-D", ...peerDeps];
  } else {
    peerInstallArgs = ["add", "-D", ...peerDeps];
  }

  try {
    await execa(installCmd, peerInstallArgs, { cwd: targetDir });
    clack.log.success("Installed ESLint peer dependencies");
  } catch (err) {
    clack.log.warn(
      `Could not install peer dependencies: ${(err as Error).message}`,
    );
  }

  return true;
};
