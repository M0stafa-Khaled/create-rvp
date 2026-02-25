import fs from "node:fs/promises";
import path from "node:path";
import * as clack from "@clack/prompts";
import picocolors from "picocolors";

export const prepareProjectDirectory = async (
  initialName: string,
): Promise<string | null> => {
  let currentName = initialName.trim() || "my-crvp-app";

  while (true) {
    const targetDir = path.resolve(process.cwd(), currentName);

    try {
      await fs.access(targetDir);

      const files = await fs.readdir(targetDir);

      if (files.length === 0) return targetDir;

      clack.note(
        `The directory ${picocolors.cyan(currentName)} already exists and contains files.`,
        "Directory Conflict",
      );

      const choice = await clack.select({
        message: "How do you want to proceed?",
        options: [
          { value: "overwrite", label: "Overwrite (delete existing content)" },
          { value: "new-name", label: "Choose a different name" },
          { value: "cancel", label: "Cancel" },
        ],
        initialValue: "new-name",
      });

      if (clack.isCancel(choice) || choice === "cancel") {
        clack.cancel("Project creation cancelled.");
        return null;
      }

      if (choice === "overwrite") {
        const confirmOverwrite = await clack.confirm({
          message: `Delete all files in ${picocolors.cyan(currentName)}? This action cannot be undone.`,
          initialValue: false,
        });

        if (clack.isCancel(confirmOverwrite) || !confirmOverwrite) {
          clack.cancel("Overwrite cancelled.");
          return null;
        }

        clack.log.warn("Deleting existing directory contents...");
        await fs.rm(targetDir, { recursive: true, force: true });
        await fs.mkdir(targetDir, { recursive: true });
        clack.log.success(
          `Directory prepared: ${picocolors.cyan(currentName)}`,
        );
        return targetDir;
      }

      const newNameInput = await clack.text({
        message: "Enter a new project name:",
        placeholder: "my-crvp-app-2",
        validate: (val) => {
          const trimmed = val?.trim();
          if (!trimmed) return "Name is required";
          const isSpecialPath = (name: string) => name === "." || name === "..";
          const isValidSlug = (name: string) =>
            /^(?:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(name);
          if (isSpecialPath(trimmed)) return undefined;
          if (!isValidSlug(trimmed)) {
            return "Use lowercase letters, numbers, hyphens, or '.' / '..'";
          }
          return undefined;
        },
      });

      if (clack.isCancel(newNameInput)) {
        clack.cancel("Project creation cancelled.");
        return null;
      }

      currentName = newNameInput.trim();
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        await fs.mkdir(targetDir, { recursive: true });
        clack.log.success(`Created directory: ${picocolors.cyan(currentName)}`);
        return targetDir;
      }

      clack.log.error(`Error: ${(err as Error).message}`);
      return null;
    }
  }
};
