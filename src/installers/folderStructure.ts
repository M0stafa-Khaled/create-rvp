import fs from "node:fs/promises";
import path from "node:path";
import * as clack from "@clack/prompts";
import { CliAnswers } from "../prompts";

export const setupFolderStructure = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  const structure = answers.folderStructure;

  clack.note(`Setting up ${structure} folder structure...`, "Structure");

  const fileType = answers.useTypescript ? "ts" : "js";
  const reactFileType = answers.useTypescript ? "tsx" : "jsx";
  const srcPath = path.join(targetDir, "src");

  try {
    // Delete default App & App.css created by Vite
    try {
      await fs.stat(`${srcPath}/App.css`);
      await fs.unlink(`${srcPath}/App.css`);
    } catch {
    }
    try {
      await fs.stat(`${srcPath}/App.${reactFileType}`);
      await fs.unlink(`${srcPath}/App.${reactFileType}`);
    } catch {
    }

    await fs.access(srcPath);

    if (structure === "simple") {
      // Simple structure folders
      const folders = [
        "components",
        "components/ui",
        ...(answers.useRedux ? ["store"] : []),
        "pages",
        "lib",
        "hooks",
        ...(answers.useRouter ? ["routes"] : []),
        ...(answers.useRhformZod ? ["validations"] : []),
        ...(answers.useTypescript ? ["types"] : []),
      ];

      for (const folder of folders) {
        const fullPath = path.join(srcPath, folder);
        await fs.mkdir(fullPath, { recursive: true });
      }

      // Create placeholder files
      const files = [
        ...(answers.useTypescript ? [`types/index.d.ts`] : []),
      ];

      for (const file of files) {
        const fullPath = path.join(srcPath, file);
        await fs.writeFile(fullPath, "");
      }
    } else {
      // Scalable structure folders
      const folders = [
        "app",
        ...(answers.useRedux ? ["app/store"] : []),
        "features",
        "features/auth/pages",
        "features/auth/components",
        ...(answers.useTypescript ? ["features/auth/types"] : []),
        "shared/components/ui",
        "shared/lib",
        "shared/hooks",
        "shared/utils",
        ...(answers.useTypescript ? ["shared/types"] : []),
      ];

      for (const folder of folders) {
        const fullPath = path.join(srcPath, folder);
        await fs.mkdir(fullPath, { recursive: true });
      }

      // Create files for scalable structure
      const files = [
        // App router file
        ...(answers.useRouter
          ? [`app/router.${reactFileType}`]
          : []),
        // Feature files
        `features/auth/api.${fileType}`,
        `features/auth/layout.${reactFileType}`,
        ...(answers.useTypescript ? [`features/auth/types.d.ts`] : []),
        ...(answers.useRouter
          ? [`features/auth/routes.${reactFileType}`]
          : []),
        ...(answers.useRhformZod
          ? [`features/auth/schema.${fileType}`]
          : []),
        // Shared files
        ...(answers.useTypescript ? [`shared/types/index.d.ts`] : []),
        `shared/api.${fileType}`,
        ...(answers.useReactQueryAxios
          ? [`shared/queriesAndMutations.${fileType}`]
          : []),
      ];

      for (const file of files) {
        const fullPath = path.join(srcPath, file);
        await fs.writeFile(fullPath, "");
      }
    }

    clack.log.success(`${structure} folder structure setup complete.`);
    return true;
  } catch (err) {
    clack.log.error(
      `Failed to setup folder structure: ${(err as Error).message}`,
    );
    return false;
  }
};
