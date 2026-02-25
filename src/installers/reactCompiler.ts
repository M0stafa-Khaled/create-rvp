import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";

export const installReactCompiler = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useReactCompiler) return true;

  const pm = answers.packageManager;

  const deps = [
    "react-compiler-runtime@latest",
    "babel-plugin-react-compiler@latest",
    "eslint-plugin-react-compiler@latest",
  ];

  let installCmd = pm;
  let installArgs = ["add", "-D", ...deps];

  if (pm === "yarn") installCmd = "yarn";

  const installSuccess = await withSpinner(
    `Installing React Compiler using ${pm}...`,
    "React Compiler packages installed",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install React Compiler packages",
  );

  if (!installSuccess) return false;

  const configExt = answers.useTypescript ? ".ts" : ".js";
  const viteConfigPath = path.join(targetDir, `vite.config${configExt}`);

  try {
    await fs.access(viteConfigPath);

    let configContent = await fs.readFile(viteConfigPath, "utf-8");

    const reactPluginRegex = /react\s*\([^)]*\)\s*,?/g;
    configContent = configContent.replace(reactPluginRegex, "");

    const newReactPlugin = `
    react({
      babel: {
        plugins: ["babel-plugin-react-compiler"],
      },
    }),`;

    configContent = configContent.replace(
      /plugins:\s*\[/,
      `plugins: [${newReactPlugin}`,
    );

    await fs.writeFile(viteConfigPath, configContent.trim());
    clack.log.success(
      `Updated vite.config${configExt} with React Compiler config.`,
    );
  } catch (err) {
    clack.log.error(
      `Failed to update vite.config${configExt}: ${(err as Error).message}`,
    );
    return false;
  }

  // Add React Compiler ESLint rules
  const eslintPath = path.join(targetDir, `eslint.config.js`);

  try {
    try {
      await fs.access(eslintPath);
    } catch {
      return true;
    }

    let eslintContent = await fs.readFile(eslintPath, "utf-8");

    const importLine = `import reactCompiler from "eslint-plugin-react-compiler";\n`;
    if (!eslintContent.includes('from "eslint-plugin-react-compiler"')) {
      eslintContent = importLine + eslintContent;
    }

    if (
      !eslintContent.includes('"react-compiler"') &&
      !eslintContent.includes("'react-compiler'")
    ) {
      eslintContent = eslintContent.replace(
        /plugins:\s*\[([^\]]*)\]/,
        (_, inner) => {
          const trimmed = inner.trim();
          const newInner = trimmed
            ? `${trimmed}, "react-compiler"`
            : '"react-compiler"';
          return `plugins: [${newInner}]`;
        },
      );
    }

    if (!eslintContent.includes("reactCompiler.configs.recommended")) {
      eslintContent = eslintContent.replace(
        /extends:\s*\[([^\]]*)\]/,
        (match, inner) => {
          const trimmed = inner.trim();
          const newInner = trimmed
            ? `${trimmed} reactCompiler.configs.recommended`
            : "reactCompiler.configs.recommended";
          return `extends: [${newInner}]`;
        },
      );
    }
  } catch (err) {
    clack.log.warn(
      `Failed to update ESLint config: ${(err as Error).message}. Skipping React Compiler ESLint rules. Add manually if needed.`,
    );
  }

  return true;
};
