import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";

export const installReactHookFormZod = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useRhformZod) return true;

  clack.note("Setting up React Hook Form + Zod...", "React Hook Form");

  const pm = answers.packageManager;
  const fileType = answers.useTypescript ? "ts" : "js";
  const srcPath = path.join(targetDir, "src");

  const deps = ["react-hook-form", "zod", "@hookform/resolvers"];

  let installCmd = pm;
  let installArgs = ["add", ...deps];

  if (pm === "yarn") installCmd = "yarn";

  const installSuccess = await withSpinner(
    `Installing React Hook Form & Zod using ${pm}...`,
    "React Hook Form & Zod installed",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install React Hook Form & Zod packages",
  );

  if (!installSuccess) return false;

  // Create schema/validation files based on structure
  const isSimple = answers.folderStructure === "simple";

  if (isSimple) {
    // Simple structure - create validations folder with example schema
    const validationsPath = path.join(srcPath, `validations/index.${fileType}`);
    try {
      const schemaContent = answers.useTypescript
        ? `import { z } from "zod";

// Example validation schema
export const loginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

export type LoginFormData = z.infer<typeof loginSchema>;

// Add more validation schemas here
`
        : `import { z } from "zod";

// Example validation schema
export const loginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

// Add more validation schemas here
`;
      await fs.writeFile(validationsPath, schemaContent);
      clack.log.success(`Created validations/index.${fileType}`);
    } catch (err) {
      clack.log.error(
        `Failed to create validations: ${(err as Error).message}`,
      );
      return false;
    }
  } else {
    // Scalable structure - create schema in features/auth/schema
    const schemaPath = path.join(srcPath, `features/auth/schema.${fileType}`);
    try {
      const schemaContent = answers.useTypescript
        ? `import { z } from "zod";

// Auth feature validation schemas
export const loginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

export const registerSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;

// Add more validation schemas here
`
        : `import { z } from "zod";

// Auth feature validation schemas
export const loginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

export const registerSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// Add more validation schemas here
`;
      await fs.writeFile(schemaPath, schemaContent);
      clack.log.success(`Created features/auth/schema.${fileType}`);
    } catch (err) {
      clack.log.error(`Failed to create schema: ${(err as Error).message}`);
      return false;
    }
  }

  return true;
};
