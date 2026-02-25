import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";

export const installRedux = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useRedux) return true;

  clack.note("Setting up Redux Toolkit...", "Redux");

  const pm = answers.packageManager;
  const fileType = answers.useTypescript ? "ts" : "js";
  const srcPath = path.join(targetDir, "src");

  // redux packages
  const deps = ["@reduxjs/toolkit", "react-redux"];

  const installCmd = pm;
  const installArgs = [pm === "npm" ? "install" : "add", ...deps];

  const installSuccess = await withSpinner(
    `Installing Redux Toolkit & react-redux using ${pm}...`,
    "Redux packages installed",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install Redux packages",
  );

  if (!installSuccess) return false;

  // create store file
  const isSimple = answers.folderStructure === "simple";
  const storeDir = isSimple
    ? path.join(srcPath, "store")
    : path.join(srcPath, "app/store");

  const storePath = path.join(storeDir, `index.${fileType}`);

  try {
    await fs.mkdir(storeDir, { recursive: true });

    const storeContent = `import { configureStore } from "@reduxjs/toolkit";
${answers.useTypescript
        ? `import {
  type TypedUseSelectorHook,
  useDispatch,
  useSelector,
} from "react-redux";`
        : ""
      }
  
export const store = configureStore({
  reducer: {
    // Add reducers here
  },
});
  
${answers.useTypescript
        ? `export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
  
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;`
        : ""
      }
  
`;

    await fs.writeFile(storePath, storeContent);

    clack.log.success(
      `Created ${isSimple ? "store" : "app/store"}/index.${fileType} (basic store)`,
    );
  } catch (err) {
    clack.log.error(`Failed to create store: ${(err as Error).message}`);
    return false;
  }

  return true;
};
