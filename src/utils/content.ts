import { CliAnswers } from "../prompts";

// Providers component content 
export const providersContent = (answers: CliAnswers): string => {
  const isTypescript = answers.useTypescript;
  const redux = answers.useRedux;
  const reactQuery = answers.useReactQueryAxios;
  const reactRouter = answers.useRouter;
  const isSimple = answers.folderStructure === "simple";

  const imports: string[] = [];

  if (redux) {
    imports.push(`import { Provider } from "react-redux"`);
    imports.push(`import { store } from "${isSimple ? "../store" : "./store"}"`);
  }

  if (reactQuery) {
    imports.push(`import { QueryClientProvider } from "@tanstack/react-query"`);
    imports.push(`import { queryClient } from "${isSimple ? "../lib/queryClient" : "../shared/lib/queryClient"}"`);
  }

  if (reactRouter) {
    imports.push(`import { RouterProvider } from "react-router"`);
    imports.push(`import { router } from "${isSimple ? "../routes" : "./router"}"`);
  }

  if (!reactRouter && isTypescript) {
    imports.push(`import type { ReactNode } from "react"`);
  }

  const providersWrapper = (content: string): string => {
    let wrapped = content;
    if (reactQuery) wrapped = `<QueryClientProvider client={queryClient}>\n${wrapped}</QueryClientProvider>`;
    if (redux) wrapped = `<Provider store={store}>\n${wrapped}</Provider>`;
    return wrapped;
  };

  const innerContent = reactRouter
    ? `    <RouterProvider router={router} />`
    : `    {children}`;

  const props = !reactRouter
    ? isTypescript
      ? "{ children }: { children: ReactNode }"
      : "{ children }"
    : "";

  return `${imports.join("\n")}

const Providers = (${props}) => {
  return (
${providersWrapper(innerContent)}
  );
};

export default Providers;
`;
};

// App component content
export const appContent = (answers: CliAnswers): string => {
  const isSimple = answers.folderStructure === "simple";
  const reactRouter = answers.useRouter;
  const providersImport = isSimple
    ? `"./components/providers"`
    : `"./app/providers"`;

  return `import Providers from ${providersImport};

const App = () => {
  return ${reactRouter ? `<Providers />` : `<Providers><div>App</div></Providers>`};
};

export default App;
`;
};

// Router content for simple structure 
export const simpleRouterContent = (answers: CliAnswers): string => {
  return `import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Home</div>,
    children: [
      // Add your routes here
    ],
  },
]);
`;
};

// Feature routes content for scalable structure
export const featureRoutesContent = (answers: CliAnswers): string => {
  return `import AuthLayout from "./layout";

export const authRoutes = [
  {
    path: "auth",
    element: <AuthLayout />,
    children: [
      {
        path: "login",
        element: <div>Login</div>,
      },
      {
        path: "register",
        element: <div>Register</div>,
      },
    ],
  },
];
`;
};

// Main router content for scalable structure
export const scalableRouterContent = (answers: CliAnswers): string => {
  return `import { createBrowserRouter } from "react-router";
import { authRoutes } from "../features/auth/routes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Home</div>,
  },
  ...authRoutes,
]);
`;
};

// Types definition content
export const typesContent = (answers: CliAnswers): string => {
  return `// Global type definitions

// Example: User type
export interface User {
  id: string;
  email: string;
  name: string;
}

// Example: API response type
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

// Add more global types here
`;
};

// Feature types content
export const featureTypesContent = (answers: CliAnswers): string => {
  return `// Auth feature types

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  confirmPassword: string;
}

// Add more auth-related types here
`;
};

// API content for feature (conditional: axios if react query, fetch otherwise)
export const featureApiContent = (answers: CliAnswers): string => {
  const isTypescript = answers.useTypescript;
  const useAxios = answers.useReactQueryAxios;

  if (useAxios) {
    // Axios version for React Query users
    return `// Auth feature API calls using Axios
${isTypescript ? `import type { AuthUser, LoginCredentials, RegisterCredentials } from "./types";
import type { ApiResponse } from "../../shared/types";
import { api } from "../../shared/lib/api";` : `import { api } from "../shared/lib/api";`}

// Example API functions
export const login = async (credentials${isTypescript ? ": LoginCredentials" : ""})${isTypescript ? ": Promise<ApiResponse<AuthUser>>" : ""} => {
  const { data } = await api.post("/auth/login", credentials);
  return data;
};

export const register = async (credentials${isTypescript ? ": RegisterCredentials" : ""})${isTypescript ? ": Promise<ApiResponse<AuthUser>>" : ""} => {
  const { data } = await api.post("/auth/register", credentials);
  return data;
};

// Add more API functions here
`;
  }

  // Fetch version for non-React Query users
  return `// Auth feature API calls using Fetch
${isTypescript ? `import type { AuthUser, LoginCredentials, RegisterCredentials } from "./types";
import type { ApiResponse } from "../shared/types";` : ""}

// Example API functions
export const login = async (credentials${isTypescript ? ": LoginCredentials" : ""})${isTypescript ? ": Promise<ApiResponse<AuthUser>>" : ""} => {
  // Implement login API call
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return response.json();
};

export const register = async (credentials${isTypescript ? ": RegisterCredentials" : ""})${isTypescript ? ": Promise<ApiResponse<AuthUser>>" : ""} => {
  // Implement register API call
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return response.json();
};

// Add more API functions here
`;
};

// Layout content for feature
export const featureLayoutContent = (answers: CliAnswers): string => {
  return `import { Outlet } from "react-router";

const AuthLayout = () => {
  return (
    <div>
      Auth Layout
      <Outlet />
    </div>
  );
};

export default AuthLayout;
`;
};
