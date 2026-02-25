import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";

export const installTailwind = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useTailwind) return true;

  const pm = answers.packageManager;

  const deps = ["tailwindcss", "@tailwindcss/vite"]

  const installCmd = pm;
  const installArgs = [pm === "npm" ? "install" : "add", "-D", ...deps];

  const installSuccess = await withSpinner(
    `Installing Tailwind CSS using ${pm}...`,
    "Tailwind CSS installed successfully",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install Tailwind CSS",
  );

  if (!installSuccess) return false;

  const configExt = answers.useTypescript ? ".ts" : ".js";
  const viteConfigPath = path.join(targetDir, `vite.config${configExt}`);

  try {
    await fs.access(viteConfigPath);

    // Add tailwind plugin to vite config
    let configContent = await fs.readFile(viteConfigPath, "utf-8");

    const importLine = `import tailwindcss from "@tailwindcss/vite";\n`;
    if (!configContent.includes("tailwindcss from")) {
      configContent = importLine + configContent;
    }

    const pluginLine = `tailwindcss(),`;
    if (!configContent.includes("tailwindcss()")) {
      configContent = configContent.replace(
        /plugins:\s*\[/,
        `plugins: [${pluginLine}`,
      );
    }

    await fs.writeFile(viteConfigPath, configContent);
    clack.log.success(`Updated vite.config${configExt} with Tailwind plugin.`);
  } catch (err) {
    clack.log.error(
      `Failed to update vite.config${configExt}: ${(err as Error).message}`,
    );
    return false;
  }

  const cssPath = path.join(targetDir, "src/index.css");

  try {
    // add impport tailwind to css file
    await fs.access(cssPath);

    const cssContent = await fs.readFile(cssPath, "utf-8");
    const tailwindImport = `@import "tailwindcss";\n`;
    if (!cssContent.includes('@import "tailwindcss"')) {
      await fs.writeFile(cssPath, tailwindImport);
      clack.log.success("Added Tailwind import to src/index.css.");
    } else {
      clack.log.info("Tailwind already imported in src/index.css.");
    }
  } catch (err) {
    clack.log.error(
      `Failed to update src/index.css: ${(err as Error).message}`,
    );
    return false;
  }

  return true;
};
