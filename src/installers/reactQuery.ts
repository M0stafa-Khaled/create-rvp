import { execa } from "execa";
import * as clack from "@clack/prompts";
import fs from "node:fs/promises";
import path from "node:path";
import { withSpinner } from "../utils/spinner";
import { CliAnswers } from "../prompts";

export const installReactQuery = async (
  answers: CliAnswers,
  targetDir: string,
): Promise<boolean> => {
  if (!answers.useReactQueryAxios) return true;

  clack.note("Setting up React Query + Axios...", "React Query");

  const pm = answers.packageManager;
  const fileType = answers.useTypescript ? "ts" : "js";
  const srcPath = path.join(targetDir, "src");

  const deps = ["@tanstack/react-query", "axios"];

  let installCmd = pm;
  let installArgs = ["add", ...deps];

  if (pm === "yarn") installCmd = "yarn";

  const installSuccess = await withSpinner(
    `Installing React Query + Axios using ${pm}...`,
    "React Query & Axios installed",
    async () => {
      await execa(installCmd, installArgs, { cwd: targetDir });
      return true;
    },
    "Failed to install React Query packages",
  );

  if (!installSuccess) return false;

  // Create API instance - always in lib folder (simple: src/lib, scalable: src/shared/lib)
  const isSimple = answers.folderStructure === "simple";
  const apiDir = isSimple
    ? path.join(srcPath, "lib")
    : path.join(srcPath, "shared/lib");

  const apiPath = path.join(apiDir, `api.${fileType}`);

  try {
    await fs.mkdir(apiDir, { recursive: true });

    const apiContent = `import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = \`Bearer \${token}\`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login or refresh token
      localStorage.removeItem("token");
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

export default api;
`;

    await fs.writeFile(apiPath, apiContent);
    clack.log.success(
      `Created ${isSimple ? "lib" : "shared/lib"}/api.${fileType}`,
    );
  } catch (err) {
    clack.log.error(`Failed to create api instance: ${(err as Error).message}`);
    return false;
  }

  // Create queryClient
  const queryDir = isSimple
    ? path.join(srcPath, "lib")
    : path.join(srcPath, "shared/lib");

  const queryPath = path.join(queryDir, `queryClient.${fileType}`);

  try {
    await fs.mkdir(queryDir, { recursive: true });

    const queryContent = `import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60, // 1 minute
      gcTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: true,
    },
  },
});
`;

    await fs.writeFile(queryPath, queryContent);

    clack.log.success(
      `Created ${isSimple ? "lib" : "shared/lib"}/queryClient.${fileType}`,
    );
  } catch (err) {
    clack.log.error(`Failed to create queryClient: ${(err as Error).message}`);
    return false;
  }

  // For scalable structure, create queriesAndMutations file
  if (!isSimple) {
    const queriesPath = path.join(
      srcPath,
      `shared/queriesAndMutations.${fileType}`,
    );
    try {
      const queriesContent = `import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

// Example query hook
export const useExampleQuery = () => {
  return useQuery({
    queryKey: ["example"],
    queryFn: async () => {
      const { data } = await api.get("/example");
      return data;
    },
  });
};

// Example mutation hook
export const useExampleMutation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload${answers.useTypescript ? ": unknown" : ""}) => {
      const { data } = await api.post("/example", payload);
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["example"] });
    },
  });
};
`;
      await fs.writeFile(queriesPath, queriesContent);
      clack.log.success(`Created shared/queriesAndMutations.${fileType}`);
    } catch (err) {
      clack.log.error(
        `Failed to create queriesAndMutations: ${(err as Error).message}`,
      );
      return false;
    }
  }

  return true;
};
