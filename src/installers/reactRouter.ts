import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";
import {
  simpleRouterContent,
  scalableRouterContent,
  featureRoutesContent,
  featureLayoutContent,
} from "../utils/content";

export const installReactRouter = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useRouter) return true;

  clack.note("Setting up React Router...", "React Router");

  const pm = answers.packageManager;
  const reactFileType = answers.useTypescript ? "tsx" : "jsx";
  const srcPath = path.join(targetDir, "src");

  const deps = ["react-router"];

  let installCmd = pm;
  let installArgs = ["add", ...deps];

  if (pm === "npm") {
    installArgs = ["install", ...deps];
  } else if (pm === "yarn") {
    installArgs = ["add", ...deps];
  }

  const installSuccess = await withSpinner(
    `Installing React Router using ${pm}...`,
    "React Router installed",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install React Router",
  );

  if (!installSuccess) return false;

  const isSimple = answers.folderStructure === "simple";

  try {
    if (isSimple) {
      // Simple structure: create routes/index.tsx | jsx
      const routesDir = path.join(srcPath, "routes");
      await fs.mkdir(routesDir, { recursive: true });

      const routerPath = path.join(routesDir, `index.${reactFileType}`);
      await fs.writeFile(routerPath, simpleRouterContent(answers));
      clack.log.success(`Created routes/index.${reactFileType}`);
    } else {
      // Scalable structure: create app/router.tsx and features/auth/routes.tsx
      const routerPath = path.join(srcPath, `app/router.${reactFileType}`);
      await fs.writeFile(routerPath, scalableRouterContent(answers));
      clack.log.success(`Created app/router.${reactFileType}`);

      // Feature routes
      const featureRoutesPath = path.join(
        srcPath,
        `features/auth/routes.${reactFileType}`,
      );
      await fs.writeFile(featureRoutesPath, featureRoutesContent(answers));
      clack.log.success(`Created features/auth/routes.${reactFileType}`);

      // Feature layout component
      const layoutPath = path.join(
        srcPath,
        `features/auth/layout.${reactFileType}`,
      );
      await fs.writeFile(layoutPath, featureLayoutContent(answers));
      clack.log.success(`Created features/auth/layout.${reactFileType}`);
    }

    clack.log.success("React Router setup complete!");
    return true;
  } catch (err) {
    clack.log.error(`Failed to create router files: ${(err as Error).message}`);
    return false;
  }
};
