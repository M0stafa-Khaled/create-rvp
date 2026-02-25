import * as clack from "@clack/prompts";
import picocolors from "picocolors";

type SpinnerTask<T> = () => Promise<T>;

export const withSpinner = async <T>(
  startMessage: string,
  successMessage: string,
  task: SpinnerTask<T>,
  errorMessage = "Failed",
): Promise<T> => {
  const spinner = clack.spinner();

  spinner.start(startMessage);

  try {
    const result = await task();
    spinner.stop(successMessage);
    return result;
  } catch (error) {
    spinner.stop(
      `${picocolors.red(errorMessage)}: ${(error as Error).message}`,
    );
    throw error;
  }
};
