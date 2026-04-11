#!/usr/bin/env node
import * as clack from "@clack/prompts";
import { program } from "commander";
import { collectAnswers } from "./prompts";
import picocolors from "picocolors";
import { prepareProjectDirectory } from "./utils/fs";
import { createProject } from "./creator";

console.log(picocolors.bold("crvp CLI v1.1.2"));

program
  .name("crvp")
  .description("Interactive CLI to create modern React + Vite projects")
  .version("1.1.2")
  .argument("[project-name]", "Name of the project (folder)")
  .action(async (projectNameFromArg: string | undefined) => {
    const finalProjectName = projectNameFromArg;
    const answers = await collectAnswers(finalProjectName);
    if (answers) {
      clack.log.step("Preparing project directory...");
      const targetDir = await prepareProjectDirectory(answers.projectName);
      if (!targetDir) {
        console.log(picocolors.yellow("Project creation cancelled."));
        return;
      }

      if (targetDir && answers) {
        const success = await createProject(answers, targetDir);

        if (!success) {
          process.exit(1);
        }
      }

      clack.log.success(`Ready to scaffold in: ${picocolors.cyan(targetDir)}`);
    }
  });

program.parse();
