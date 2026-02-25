import * as clack from "@clack/prompts";
import picocolors from "picocolors";

export type CliAnswers = {
  projectName: string;
  packageManager: "pnpm" | "npm" | "yarn";
  useTypescript: boolean;
  useReactCompiler: boolean;
  useTailwind: boolean;
  useRouter: boolean;
  useReactQueryAxios: boolean;
  useRedux: boolean;
  useRhformZod: boolean;
  useEslintPrettier: boolean;
  folderStructure: "simple" | "scalable";
};

export const collectAnswers = async (
  preProvidedProjectName?: string,
): Promise<CliAnswers | null> => {
  clack.intro(picocolors.bold("🚀 Welcome to crvp CLI!"));

  // Intro note
  clack.note(
    "Interactive scaffolding for modern React + Vite projects\nwith Tailwind, Redux, React Query, etc.",
    "crvp v1.0.1",
  );
  let projectName;

  const isValidSlug = (name: string) =>
    /^(?:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(name);

  const isSpecialPath = (name: string) => name === "." || name === "..";

  if (preProvidedProjectName && preProvidedProjectName.trim() !== "") {
    const trimmed = preProvidedProjectName.trim();

    if (!isSpecialPath(trimmed) && !isValidSlug(trimmed)) {
      clack.log.error(
        "Invalid project name. Use lowercase letters, numbers, hyphens, or '.' / '..'",
      );
      return null;
    }

    projectName = trimmed;

    clack.log.info(
      `Using project name from argument: ${picocolors.cyan(projectName)}`,
    );
  } else {
    const rawProjectName = await clack.text({
      message: "Project name (folder name):",
      placeholder: "my-crvp-app",
      defaultValue: "my-crvp-app",
      validate: (value) => {
        const trimmed = value?.trim();
        if (!trimmed) return undefined;

        if (isSpecialPath(trimmed)) return undefined;

        if (!isValidSlug(trimmed)) {
          return "Use lowercase letters, numbers, hyphens, or '.' / '..'";
        }

        return undefined;
      },
    });

    if (clack.isCancel(rawProjectName)) {
      clack.cancel("Operation cancelled.");
      return null;
    }

    const trimmed = rawProjectName.trim();

    projectName = trimmed === "" ? "my-crvp-app" : trimmed;

    clack.log.info(`Using project name: ${picocolors.cyan(projectName)}`);
  }

  // Package manager
  const packageManager = await clack.select({
    message: "Preferred package manager:",
    options: [
      { value: "pnpm", label: "pnpm (recommended - fastest)" },
      { value: "npm", label: "npm" },
      { value: "yarn", label: "Yarn" },
    ],
    initialValue: "pnpm",
  });

  if (clack.isCancel(packageManager)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // TypeScript
  const useTypescript = await clack.confirm({
    message: "Use TypeScript?",
    initialValue: true,
  });

  if (clack.isCancel(useTypescript)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // react compiler
  const useReactCompiler = await clack.confirm({
    message: "Use React Compiler?",
    initialValue: false,
  });

  if (clack.isCancel(useReactCompiler)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // Tailwind
  const useTailwind = await clack.confirm({
    message: "Use Tailwind CSS?",
    initialValue: true,
  });

  if (clack.isCancel(useTailwind)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // Router
  const useRouter = await clack.confirm({
    message: "Use React Router?",
    initialValue: true,
  });

  if (clack.isCancel(useRouter)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // React Query + Axios
  const useReactQueryAxios = await clack.confirm({
    message: "Use React Query (TanStack) + Axios?",
    initialValue: true,
  });

  if (clack.isCancel(useReactQueryAxios)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // Redux Toolkit
  const useRedux = await clack.confirm({
    message: "Use Redux Toolkit?",
    initialValue: false,
  });

  if (clack.isCancel(useRedux)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // react-hook-form + zod
  const useRhformZod = await clack.confirm({
    message: "Use react-hook-form + zod?",
    initialValue: true,
  });

  if (clack.isCancel(useRhformZod)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // ESLint + Prettier
  const useEslintPrettier = await clack.confirm({
    message: "Setup ESLint + Prettier?",
    initialValue: true,
  });

  if (clack.isCancel(useEslintPrettier)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  // Folder structure
  const folderStructure = await clack.select({
    message: "Folder structure style:",
    options: [
      {
        value: "simple",
        label: "Simple (flat, good for small/medium projects)",
      },
      {
        value: "scalable",
        label: "Scalable (feature-based, for larger projects)",
      },
    ],
    initialValue: "simple",
  });

  if (clack.isCancel(folderStructure)) {
    clack.cancel("Operation cancelled.");
    return null;
  }

  clack.outro(
    picocolors.green("All answers collected! Starting scaffolding... 🎉"),
  );

  return {
    projectName,
    packageManager: packageManager as CliAnswers["packageManager"],
    useTypescript,
    useReactCompiler,
    useTailwind,
    useRouter,
    useReactQueryAxios,
    useRedux,
    useRhformZod,
    useEslintPrettier,
    folderStructure: folderStructure as CliAnswers["folderStructure"],
  };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    const answers = await collectAnswers();
    if (answers) {
      console.log("\nCollected answers:", answers);
    }
  })();
}
