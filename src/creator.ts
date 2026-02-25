import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "./utils/spinner";
import { CliAnswers } from "./prompts";
import {
  installESLintPrettier,
  installReactCompiler,
  installReactHookFormZod,
  installReactQuery,
  installReactRouter,
  installRedux,
  installTailwind,
  setupFolderStructure,
} from "./installers";
import {
  appContent,
  providersContent,
  typesContent,
  featureTypesContent,
  featureApiContent,
  featureLayoutContent,
} from "./utils/content";

export const createProject = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  const viteSuccess = await createViteProject(answers, targetDir);

  if (!viteSuccess) {
    clack.log.error("Failed to create Vite project. Aborting.");
    return false;
  }

  clack.note(
    "Next steps (dependencies, Tailwind, etc.) will be added gradually.",
  );
  const tailwindSuccess = await installTailwind(answers, targetDir);

  if (!tailwindSuccess) {
    clack.log.error("Failed to setup Tailwind. Aborting.");
    return false;
  }

  const reactCompilerSuccess = await installReactCompiler(answers, targetDir);
  if (!reactCompilerSuccess) {
    clack.log.error("Failed to setup React Compiler. Aborting.");
    return false;
  }

  const structureSuccess = await setupFolderStructure(answers, targetDir);
  if (!structureSuccess) {
    clack.log.error("Failed to setup folder structure.");
    return false;
  }

  const reactRouterSuccess = await installReactRouter(answers, targetDir);
  if (!reactRouterSuccess) {
    clack.log.error("Failed to setup React Router.");
    return false;
  }

  const reduxSuccess = await installRedux(answers, targetDir);
  if (!reduxSuccess) {
    clack.log.error("Failed to setup redux toolkit.");
    return false;
  }

  const reactQuerySuccess = await installReactQuery(answers, targetDir);
  if (!reactQuerySuccess) {
    clack.log.error("Failed to setup react query & axios.");
    return false;
  }

  const rhformZodSuccess = await installReactHookFormZod(answers, targetDir);
  if (!rhformZodSuccess) {
    clack.log.error("Failed to setup react hook form & zod.");
    return false;
  }

  const eslintPrettierSuccess = await installESLintPrettier(answers, targetDir);
  if (!eslintPrettierSuccess) {
    clack.log.error("Failed to setup ESLint & Prettier.");
    return false;
  }

  // Generate final application files (App, providers, router, etc.)
  const filesSuccess = await generateApplicationFiles(answers, targetDir);
  if (!filesSuccess) {
    clack.log.error("Failed to generate application files.");
    return false;
  }

  return true;
};

const createViteProject = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  const template = answers.useTypescript ? "react-ts" : "react";
  const pm = answers.packageManager;

  let cmd: string;
  let args: string[];

  if (pm === "npm") {
    cmd = "npm";
    args = [
      "create",
      "vite@latest",
      ".",
      "--",
      "--template",
      template,
      "--no-interactive",
    ];
  } else if (pm === "yarn") {
    cmd = "yarn";
    args = ["create", "vite", ".", "--template", template, "--no-interactive"];
  } else {
    // pnpm (default)
    cmd = "pnpm";
    args = [
      "create",
      "vite@latest",
      ".",
      "--template",
      template,
      "--no-interactive",
      "--",
    ];
  }

  return await withSpinner(
    `Creating Vite project using ${pm}...`,
    "Vite project created successfully! 🎉",
    async () => {
      const result = await execa(cmd, args, {
        cwd: targetDir,
        stdio: "pipe",
      });

      if (result.stderr) {
        clack.log.warn(`Warnings/Logs: ${result.stderr}`);
      }

      clack.log.message(result.stdout || "Done.");
      return true;
    },
    "Failed to create Vite project",
  ).catch((err) => {
    clack.log.error(`Error details: ${err.message}`);
    return false;
  });
};

const generateApplicationFiles = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  clack.note("Generating application files...", "Files");

  const fileType = answers.useTypescript ? "ts" : "js";
  const reactFileType = answers.useTypescript ? "tsx" : "jsx";
  const srcPath = path.join(targetDir, "src");
  const isSimple = answers.folderStructure === "simple";

  try {
    // Generate App.tsx
    const appPath = path.join(srcPath, `App.${reactFileType}`);
    await fs.writeFile(appPath, appContent(answers));
    clack.log.success(`Created App.${reactFileType}`);

    // Generate providers file
    const providersPath = isSimple
      ? path.join(srcPath, `components/providers.${reactFileType}`)
      : path.join(srcPath, `app/providers.${reactFileType}`);
    await fs.writeFile(providersPath, providersContent(answers));
    clack.log.success(
      `Created ${isSimple ? "components" : "app"}/providers.${reactFileType}`,
    );

    // Generate types files if TypeScript is enabled
    if (answers.useTypescript) {
      if (isSimple) {
        const typesPath = path.join(srcPath, `types/index.d.ts`);
        await fs.writeFile(typesPath, typesContent(answers));
        clack.log.success(`Created types/index.d.ts`);
      } else {
        // Global types in shared
        const sharedTypesPath = path.join(srcPath, `shared/types/index.d.ts`);
        await fs.writeFile(sharedTypesPath, typesContent(answers));
        clack.log.success(`Created shared/types/index.d.ts`);

        // Feature-specific types
        const featureTypesPath = path.join(srcPath, `features/auth/types.d.ts`);
        await fs.writeFile(featureTypesPath, featureTypesContent(answers));
        clack.log.success(`Created features/auth/types.d.ts`);
      }
    }

    // Generate feature API file for scalable structure
    if (!isSimple) {
      const apiPath = path.join(srcPath, `features/auth/api.${fileType}`);
      await fs.writeFile(apiPath, featureApiContent(answers));
      clack.log.success(`Created features/auth/api.${fileType}`);

      // Generate feature layout
      const layoutPath = path.join(
        srcPath,
        `features/auth/layout.${reactFileType}`,
      );
      await fs.writeFile(layoutPath, featureLayoutContent(answers));
      clack.log.success(`Created features/auth/layout.${reactFileType}`);

      // Generate shared API file
      const sharedApiPath = path.join(srcPath, `shared/api.${fileType}`);
      const sharedApiContent = answers.useReactQueryAxios
        ? `// Re-export API from lib location | OR can add shared api calls here
export { api } from "./lib/api";
`
        : `// Shared API configuration
export const api = {
  // Add your shared API configuration here
};
`;
      await fs.writeFile(sharedApiPath, sharedApiContent);
      clack.log.success(`Created shared/api.${fileType}`);
    }

    clack.log.success("Application files generated successfully!");
    return true;
  } catch (err) {
    clack.log.error(
      `Failed to generate application files: ${(err as Error).message}`,
    );
    return false;
  }
};
