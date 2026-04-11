#!/usr/bin/env node
import*as re from"@clack/prompts";import{program as we}from"commander";import*as n from"@clack/prompts";import V from"picocolors";var J=async e=>{n.intro(V.bold("\u{1F680} Welcome to crvp CLI!")),n.note(`Interactive scaffolding for modern React + Vite projects
with Tailwind, Redux, React Query, etc.`,"crvp v1.2.0");let t,r=g=>/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(g),s=g=>g==="."||g==="..";if(e&&e.trim()!==""){let g=e.trim();if(!s(g)&&!r(g))return n.log.error("Invalid project name. Use lowercase letters, numbers, hyphens, or '.' / '..'"),null;t=g,n.log.info(`Using project name from argument: ${V.cyan(t)}`)}else{let g=await n.text({message:"Project name (folder name):",placeholder:"my-crvp-app",defaultValue:"my-crvp-app",validate:A=>{let v=A?.trim();if(v&&!s(v)&&!r(v))return"Use lowercase letters, numbers, hyphens, or '.' / '..'"}});if(n.isCancel(g))return n.cancel("Operation cancelled."),null;let w=g.trim();t=w===""?"my-crvp-app":w,n.log.info(`Using project name: ${V.cyan(t)}`)}let a=await n.select({message:"Preferred package manager:",options:[{value:"pnpm",label:"pnpm (recommended - fastest)"},{value:"npm",label:"npm"},{value:"yarn",label:"Yarn"}],initialValue:"pnpm"});if(n.isCancel(a))return n.cancel("Operation cancelled."),null;let o=await n.confirm({message:"Use TypeScript?",initialValue:!0});if(n.isCancel(o))return n.cancel("Operation cancelled."),null;let i=await n.confirm({message:"Use Tailwind CSS?",initialValue:!0});if(n.isCancel(i))return n.cancel("Operation cancelled."),null;let u=await n.confirm({message:"Use React Router?",initialValue:!0});if(n.isCancel(u))return n.cancel("Operation cancelled."),null;let p=await n.confirm({message:"Use React Query (TanStack) + Axios?",initialValue:!0});if(n.isCancel(p))return n.cancel("Operation cancelled."),null;let l=await n.confirm({message:"Use Redux Toolkit?",initialValue:!1});if(n.isCancel(l))return n.cancel("Operation cancelled."),null;let c=await n.confirm({message:"Use react-hook-form + zod?",initialValue:!0});if(n.isCancel(c))return n.cancel("Operation cancelled."),null;let d=await n.confirm({message:"Setup ESLint + Prettier?",initialValue:!0});if(n.isCancel(d))return n.cancel("Operation cancelled."),null;let h=await n.select({message:"Folder structure style:",options:[{value:"simple",label:"Simple (flat, good for small/medium projects)"},{value:"scalable",label:"Scalable (feature-based, for larger projects)"}],initialValue:"simple"});return n.isCancel(h)?(n.cancel("Operation cancelled."),null):(n.outro(V.green("All answers collected! Starting scaffolding... \u{1F389}")),{projectName:t,packageManager:a,useTypescript:o,useTailwind:i,useRouter:u,useReactQueryAxios:p,useRedux:l,useRhformZod:c,useEslintPrettier:d,folderStructure:h})};import.meta.url===`file://${process.argv[1]}`&&(async()=>{let e=await J();e&&console.log(`
Collected answers:`,e)})();import se from"picocolors";import I from"fs/promises";import ke from"path";import*as f from"@clack/prompts";import M from"picocolors";var ae=async e=>{let t=e.trim()||"my-crvp-app";for(;;){let r=ke.resolve(process.cwd(),t);try{if(await I.access(r),(await I.readdir(r)).length===0)return r;f.note(`The directory ${M.cyan(t)} already exists and contains files.`,"Directory Conflict");let a=await f.select({message:"How do you want to proceed?",options:[{value:"overwrite",label:"Overwrite (delete existing content)"},{value:"new-name",label:"Choose a different name"},{value:"cancel",label:"Cancel"}],initialValue:"new-name"});if(f.isCancel(a)||a==="cancel")return f.cancel("Project creation cancelled."),null;if(a==="overwrite"){let i=await f.confirm({message:`Delete all files in ${M.cyan(t)}? This action cannot be undone.`,initialValue:!1});return f.isCancel(i)||!i?(f.cancel("Overwrite cancelled."),null):(f.log.warn("Deleting existing directory contents..."),await I.rm(r,{recursive:!0,force:!0}),await I.mkdir(r,{recursive:!0}),f.log.success(`Directory prepared: ${M.cyan(t)}`),r)}let o=await f.text({message:"Enter a new project name:",placeholder:"my-crvp-app-2",validate:i=>{let u=i?.trim();if(!u)return"Name is required";let p=c=>c==="."||c==="..",l=c=>/^(?:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(c);if(!p(u)&&!l(u))return"Use lowercase letters, numbers, hyphens, or '.' / '..'"}});if(f.isCancel(o))return f.cancel("Project creation cancelled."),null;t=o.trim()}catch(s){return s.code==="ENOENT"?(await I.mkdir(r,{recursive:!0}),f.log.success(`Created directory: ${M.cyan(t)}`),r):(f.log.error(`Error: ${s.message}`),null)}}};import{execa as ve}from"execa";import*as m from"@clack/prompts";import $ from"fs/promises";import C from"path";import*as oe from"@clack/prompts";import xe from"picocolors";var y=async(e,t,r,s="Failed")=>{let a=oe.spinner();a.start(e);try{let o=await r();return a.stop(t),o}catch(o){throw a.stop(`${xe.red(s)}: ${o.message}`),o}};import{execa as Ce}from"execa";import*as F from"@clack/prompts";import T from"fs/promises";import ie from"path";var B=async(e,t)=>{if(!e.useTailwind)return!0;let r=e.packageManager,s=["tailwindcss","@tailwindcss/vite"],a=r,o=[r==="npm"?"install":"add","-D",...s];if(!await y(`Installing Tailwind CSS using ${r}...`,"Tailwind CSS installed successfully",async()=>(await Ce(a,o,{cwd:t}),!0),"Failed to install Tailwind CSS"))return!1;let u=e.useTypescript?".ts":".js",p=ie.join(t,`vite.config${u}`);try{await T.access(p);let c=await T.readFile(p,"utf-8");c.includes("tailwindcss from")||(c=`import tailwindcss from "@tailwindcss/vite";
`+c),c.includes("tailwindcss()")||(c=c.replace(/plugins:\s*\[/,"plugins: [tailwindcss(),")),await T.writeFile(p,c),F.log.success(`Updated vite.config${u} with Tailwind plugin.`)}catch(c){return F.log.error(`Failed to update vite.config${u}: ${c.message}`),!1}let l=ie.join(t,"src/index.css");try{await T.access(l),(await T.readFile(l,"utf-8")).includes('@import "tailwindcss"')?F.log.info("Tailwind already imported in src/index.css."):(await T.writeFile(l,`@import "tailwindcss";
`),F.log.success("Added Tailwind import to src/index.css."))}catch(c){return F.log.error(`Failed to update src/index.css: ${c.message}`),!1}return!0};import j from"fs/promises";import z from"path";import*as L from"@clack/prompts";var W=async(e,t)=>{let r=e.folderStructure;L.note(`Setting up ${r} folder structure...`,"Structure");let s=e.useTypescript?"ts":"js",a=e.useTypescript?"tsx":"jsx",o=z.join(t,"src");try{try{await j.stat(`${o}/App.css`),await j.unlink(`${o}/App.css`)}catch{}try{await j.stat(`${o}/App.${a}`),await j.unlink(`${o}/App.${a}`)}catch{}if(await j.access(o),r==="simple"){let i=["components","components/ui",...e.useRedux?["store"]:[],"pages","lib","hooks",...e.useRouter?["routes"]:[],...e.useRhformZod?["validations"]:[],...e.useTypescript?["types"]:[]];for(let p of i){let l=z.join(o,p);await j.mkdir(l,{recursive:!0})}let u=[...e.useTypescript?["types/index.d.ts"]:[]];for(let p of u){let l=z.join(o,p);await j.writeFile(l,"")}}else{let i=["app",...e.useRedux?["app/store"]:[],"features","features/auth/pages","features/auth/components",...e.useTypescript?["features/auth/types"]:[],"shared/components/ui","shared/lib","shared/hooks","shared/utils",...e.useTypescript?["shared/types"]:[]];for(let p of i){let l=z.join(o,p);await j.mkdir(l,{recursive:!0})}let u=[...e.useRouter?[`app/router.${a}`]:[],`features/auth/api.${s}`,`features/auth/layout.${a}`,...e.useTypescript?["features/auth/types.d.ts"]:[],...e.useRouter?[`features/auth/routes.${a}`]:[],...e.useRhformZod?[`features/auth/schema.${s}`]:[],...e.useTypescript?["shared/types/index.d.ts"]:[],`shared/api.${s}`,...e.useReactQueryAxios?[`shared/queriesAndMutations.${s}`]:[]];for(let p of u){let l=z.join(o,p);await j.writeFile(l,"")}}return L.log.success(`${r} folder structure setup complete.`),!0}catch(i){return L.log.error(`Failed to setup folder structure: ${i.message}`),!1}};import{execa as Ae}from"execa";import*as q from"@clack/prompts";import ne from"fs/promises";import N from"path";var _=async(e,t)=>{if(!e.useRedux)return!0;q.note("Setting up Redux Toolkit...","Redux");let r=e.packageManager,s=e.useTypescript?"ts":"js",a=N.join(t,"src"),o=["@reduxjs/toolkit","react-redux"],i=r,u=[r==="npm"?"install":"add",...o];if(!await y(`Installing Redux Toolkit & react-redux using ${r}...`,"Redux packages installed",async()=>(await Ae(i,u,{cwd:t}),!0),"Failed to install Redux packages"))return!1;let l=e.folderStructure==="simple",c=l?N.join(a,"store"):N.join(a,"app/store"),d=N.join(c,`index.${s}`);try{await ne.mkdir(c,{recursive:!0});let h=`import { configureStore } from "@reduxjs/toolkit";
${e.useTypescript?`import {
  type TypedUseSelectorHook,
  useDispatch,
  useSelector,
} from "react-redux";`:""}
  
export const store = configureStore({
  reducer: {
    // Add reducers here
  },
});
  
${e.useTypescript?`export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
  
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;`:""}
  
`;await ne.writeFile(d,h),q.log.success(`Created ${l?"store":"app/store"}/index.${s} (basic store)`)}catch(h){return q.log.error(`Failed to create store: ${h.message}`),!1}return!0};import{execa as je}from"execa";import*as R from"@clack/prompts";import O from"fs/promises";import P from"path";var G=async(e,t)=>{if(!e.useReactQueryAxios)return!0;R.note("Setting up React Query + Axios...","React Query");let r=e.packageManager,s=e.useTypescript?"ts":"js",a=P.join(t,"src"),o=["@tanstack/react-query","axios"],i=r,u=["add",...o];if(r==="yarn"&&(i="yarn"),!await y(`Installing React Query + Axios using ${r}...`,"React Query & Axios installed",async()=>(await je(i,u,{cwd:t}),!0),"Failed to install React Query packages"))return!1;let l=e.folderStructure==="simple",c=l?P.join(a,"lib"):P.join(a,"shared/lib"),d=P.join(c,`api.${s}`);try{await O.mkdir(c,{recursive:!0}),await O.writeFile(d,`import axios from "axios";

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
`),R.log.success(`Created ${l?"lib":"shared/lib"}/api.${s}`)}catch(w){return R.log.error(`Failed to create api instance: ${w.message}`),!1}let h=l?P.join(a,"lib"):P.join(a,"shared/lib"),g=P.join(h,`queryClient.${s}`);try{await O.mkdir(h,{recursive:!0}),await O.writeFile(g,`import { QueryClient } from "@tanstack/react-query";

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
`),R.log.success(`Created ${l?"lib":"shared/lib"}/queryClient.${s}`)}catch(w){return R.log.error(`Failed to create queryClient: ${w.message}`),!1}if(!l){let w=P.join(a,`shared/queriesAndMutations.${s}`);try{let A=`import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
    mutationFn: async (payload${e.useTypescript?": unknown":""}) => {
      const { data } = await api.post("/example", payload);
      return data;
    },
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["example"] });
    },
  });
};
`;await O.writeFile(w,A),R.log.success(`Created shared/queriesAndMutations.${s}`)}catch(A){return R.log.error(`Failed to create queriesAndMutations: ${A.message}`),!1}}return!0};import{execa as Re}from"execa";import*as b from"@clack/prompts";import ce from"fs/promises";import K from"path";var Y=async(e,t)=>{if(!e.useRhformZod)return!0;b.note("Setting up React Hook Form + Zod...","React Hook Form");let r=e.packageManager,s=e.useTypescript?"ts":"js",a=K.join(t,"src"),o=["react-hook-form","zod","@hookform/resolvers"],i=r,u=["add",...o];if(r==="yarn"&&(i="yarn"),!await y(`Installing React Hook Form & Zod using ${r}...`,"React Hook Form & Zod installed",async()=>(await Re(i,u,{cwd:t}),!0),"Failed to install React Hook Form & Zod packages"))return!1;if(e.folderStructure==="simple"){let c=K.join(a,`validations/index.${s}`);try{let d=e.useTypescript?`import { z } from "zod";

// Example validation schema
export const loginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

export type LoginFormData = z.infer<typeof loginSchema>;

// Add more validation schemas here
`:`import { z } from "zod";

// Example validation schema
export const loginSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

// Add more validation schemas here
`;await ce.writeFile(c,d),b.log.success(`Created validations/index.${s}`)}catch(d){return b.log.error(`Failed to create validations: ${d.message}`),!1}}else{let c=K.join(a,`features/auth/schema.${s}`);try{let d=e.useTypescript?`import { z } from "zod";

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
`:`import { z } from "zod";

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
`;await ce.writeFile(c,d),b.log.success(`Created features/auth/schema.${s}`)}catch(d){return b.log.error(`Failed to create schema: ${d.message}`),!1}}return!0};import{execa as le}from"execa";import*as x from"@clack/prompts";import Q from"fs/promises";import H from"path";var X=async(e,t)=>{if(!e.useEslintPrettier)return!0;let r=e.packageManager,s=e.useTypescript,a=["eslint","eslint-plugin-react","eslint-plugin-react-hooks","eslint-plugin-jsx-a11y","eslint-plugin-import","eslint-config-prettier","eslint-plugin-prettier","prettier",...e.useTailwind?["prettier-plugin-tailwindcss"]:[]];s&&a.push("@typescript-eslint/eslint-plugin","@typescript-eslint/parser","typescript-eslint");let o=r,i;if(r==="npm"?i=["install","-D",...a]:r==="yarn"?i=["add","-D",...a]:i=["add","-D",...a],!await y(`Installing ESLint + Prettier using ${r}...`,"ESLint & Prettier installed successfully",async()=>(await le(o,i,{cwd:t}),!0),"Failed to install ESLint/Prettier packages"))return!1;let p=H.join(t,"eslint.config.js"),l=s?`import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import prettier from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parser: tseslint.parser,
      parserOptions: {
        project: "./tsconfig.app.json",
      },
    },
    plugins: {
      react,
      "jsx-a11y": jsxA11y,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "jsx-a11y/alt-text": "warn",
      "jsx-a11y/anchor-has-content": "warn",
      "jsx-a11y/anchor-is-valid": "warn",
    },
  },
]);
`:`import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import prettier from "eslint-plugin-prettier/recommended";
import react from "eslint-plugin-react";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite, prettier],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      react,
      "jsx-a11y": jsxA11y,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "jsx-a11y/alt-text": "warn",
      "jsx-a11y/anchor-has-content": "warn",
      "jsx-a11y/anchor-is-valid": "warn",
    },
  },
]);
`;try{await Q.writeFile(p,l),x.log.success("Created eslint.config.js")}catch(k){return x.log.error(`Failed to create ESLint config: ${k.message}`),!1}let c=H.join(t,".prettierrc"),d={semi:!0,singleQuote:!1,tabWidth:2,trailingComma:"es5",...e.useTailwind&&{plugins:["prettier-plugin-tailwindcss"]}};try{await Q.writeFile(c,JSON.stringify(d,null,2)),x.log.success("Created .prettierrc")}catch(k){return x.log.error(`Failed to create Prettier config: ${k.message}`),!1}let h=H.join(t,".prettierignore"),g=`# Dependencies
node_modules
.pnpm-store

# Build output
dist
build
*.min.js
*.min.css

# Logs
*.log

# Environment files
.env
.env.local
.env.*.local

# Cache
.cache
*.cache

# Public assets
public

# Lock files
package-lock.json
yarn.lock
pnpm-lock.yaml
bun.lockb
`;try{await Q.writeFile(h,g),x.log.success("Created .prettierignore")}catch(k){return x.log.error(`Failed to create .prettierignore: ${k.message}`),!1}let w=H.join(t,"package.json");try{let k=await Q.readFile(w,"utf-8"),D=JSON.parse(k);D.scripts={...D.scripts,lint:"eslint . --ext .ts,.tsx,.js,.jsx","lint:fix":"eslint . --ext .ts,.tsx,.js,.jsx --fix",format:"prettier --write .","format:check":"prettier --check ."},await Q.writeFile(w,JSON.stringify(D,null,2)),x.log.success("Added lint and format scripts to package.json")}catch(k){return x.log.error(`Failed to update package.json: ${k.message}`),!1}let A=["globals"],v;r==="npm"?v=["install","-D",...A]:r==="yarn"?v=["add","-D",...A]:v=["add","-D",...A];try{await le(o,v,{cwd:t}),x.log.success("Installed ESLint peer dependencies")}catch(k){x.log.warn(`Could not install peer dependencies: ${k.message}`)}return!0};import{execa as Se}from"execa";import*as S from"@clack/prompts";import U from"fs/promises";import E from"path";var pe=e=>{let t=e.useTypescript,r=e.useRedux,s=e.useReactQueryAxios,a=e.useRouter,o=e.folderStructure==="simple",i=[];r&&(i.push('import { Provider } from "react-redux"'),i.push(`import { store } from "${o?"../store":"./store"}"`)),s&&(i.push('import { QueryClientProvider } from "@tanstack/react-query"'),i.push(`import { queryClient } from "${o?"../lib/queryClient":"../shared/lib/queryClient"}"`)),a&&(i.push('import { RouterProvider } from "react-router"'),i.push(`import { router } from "${o?"../routes":"./router"}"`)),!a&&t&&i.push('import type { ReactNode } from "react"');let u=c=>{let d=c;return s&&(d=`<QueryClientProvider client={queryClient}>
${d}</QueryClientProvider>`),r&&(d=`<Provider store={store}>
${d}</Provider>`),d},p=a?"    <RouterProvider router={router} />":"    {children}",l=a?"":t?"{ children }: { children: ReactNode }":"{ children }";return`${i.join(`
`)}

const Providers = (${l}) => {
  return (
${u(p)}
  );
};

export default Providers;
`},ue=e=>{let t=e.folderStructure==="simple",r=e.useRouter;return`import Providers from ${t?'"./components/providers"':'"./app/providers"'};

const App = () => {
  return ${r?"<Providers />":"<Providers><div>App</div></Providers>"};
};

export default App;
`},de=e=>`import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Home</div>,
    children: [
      // Add your routes here
    ],
  },
]);
`,me=e=>`import AuthLayout from "./layout";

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
`,fe=e=>`import { createBrowserRouter } from "react-router";
import { authRoutes } from "../features/auth/routes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Home</div>,
  },
  ...authRoutes,
]);
`,ee=e=>`// Global type definitions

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
`,ge=e=>`// Auth feature types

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
`,he=e=>{let t=e.useTypescript;return e.useReactQueryAxios?`// Auth feature API calls using Axios
${t?`import type { AuthUser, LoginCredentials, RegisterCredentials } from "./types";
import type { ApiResponse } from "../../shared/types";
import { api } from "../../shared/lib/api";`:'import { api } from "../shared/lib/api";'}

// Example API functions
export const login = async (credentials${t?": LoginCredentials":""})${t?": Promise<ApiResponse<AuthUser>>":""} => {
  const { data } = await api.post("/auth/login", credentials);
  return data;
};

export const register = async (credentials${t?": RegisterCredentials":""})${t?": Promise<ApiResponse<AuthUser>>":""} => {
  const { data } = await api.post("/auth/register", credentials);
  return data;
};

// Add more API functions here
`:`// Auth feature API calls using Fetch
${t?`import type { AuthUser, LoginCredentials, RegisterCredentials } from "./types";
import type { ApiResponse } from "../shared/types";`:""}

// Example API functions
export const login = async (credentials${t?": LoginCredentials":""})${t?": Promise<ApiResponse<AuthUser>>":""} => {
  // Implement login API call
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return response.json();
};

export const register = async (credentials${t?": RegisterCredentials":""})${t?": Promise<ApiResponse<AuthUser>>":""} => {
  // Implement register API call
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return response.json();
};

// Add more API functions here
`},Z=e=>`import { Outlet } from "react-router";

const AuthLayout = () => {
  return (
    <div>
      Auth Layout
      <Outlet />
    </div>
  );
};

export default AuthLayout;
`;var te=async(e,t)=>{if(!e.useRouter)return!0;S.note("Setting up React Router...","React Router");let r=e.packageManager,s=e.useTypescript?"tsx":"jsx",a=E.join(t,"src"),o=["react-router"],i=r,u=["add",...o];if(r==="npm"?u=["install",...o]:r==="yarn"&&(u=["add",...o]),!await y(`Installing React Router using ${r}...`,"React Router installed",async()=>(await Se(i,u,{cwd:t}),!0),"Failed to install React Router"))return!1;let l=e.folderStructure==="simple";try{if(l){let c=E.join(a,"routes");await U.mkdir(c,{recursive:!0});let d=E.join(c,`index.${s}`);await U.writeFile(d,de(e)),S.log.success(`Created routes/index.${s}`)}else{let c=E.join(a,`app/router.${s}`);await U.writeFile(c,fe(e)),S.log.success(`Created app/router.${s}`);let d=E.join(a,`features/auth/routes.${s}`);await U.writeFile(d,me(e)),S.log.success(`Created features/auth/routes.${s}`);let h=E.join(a,`features/auth/layout.${s}`);await U.writeFile(h,Z(e)),S.log.success(`Created features/auth/layout.${s}`)}return S.log.success("React Router setup complete!"),!0}catch(c){return S.log.error(`Failed to create router files: ${c.message}`),!1}};var ye=async(e,t)=>await Pe(e,t)?(m.note("Next steps (dependencies, Tailwind, etc.) will be added gradually."),await B(e,t)?await W(e,t)?await te(e,t)?await _(e,t)?await G(e,t)?await Y(e,t)?await X(e,t)?await $e(e,t)?!0:(m.log.error("Failed to generate application files."),!1):(m.log.error("Failed to setup ESLint & Prettier."),!1):(m.log.error("Failed to setup react hook form & zod."),!1):(m.log.error("Failed to setup react query & axios."),!1):(m.log.error("Failed to setup redux toolkit."),!1):(m.log.error("Failed to setup React Router."),!1):(m.log.error("Failed to setup folder structure."),!1):(m.log.error("Failed to setup Tailwind. Aborting."),!1)):(m.log.error("Failed to create Vite project. Aborting."),!1),Pe=async(e,t)=>{let r=e.useTypescript?"react-compiler-ts":"react-compiler",s=e.packageManager,a,o;return s==="npm"?(a="npm",o=["create","vite@latest",".","--","--template",r,"--no-interactive"]):s==="yarn"?(a="yarn",o=["create","vite",".","--template",r,"--no-interactive"]):(a="pnpm",o=["create","vite@latest",".","--template",r,"--no-interactive","--"]),await y(`Creating Vite project using ${s}...`,"Vite project created successfully! \u{1F389}",async()=>{let i=await ve(a,o,{cwd:t,stdio:"pipe"});return i.stderr&&m.log.warn(`Warnings/Logs: ${i.stderr}`),m.log.message(i.stdout||"Done."),!0},"Failed to create Vite project").catch(i=>(m.log.error(`Error details: ${i.message}`),!1))},$e=async(e,t)=>{m.note("Generating application files...","Files");let r=e.useTypescript?"ts":"js",s=e.useTypescript?"tsx":"jsx",a=C.join(t,"src"),o=e.folderStructure==="simple";try{let i=C.join(a,`App.${s}`);await $.writeFile(i,ue(e)),m.log.success(`Created App.${s}`);let u=o?C.join(a,`components/providers.${s}`):C.join(a,`app/providers.${s}`);if(await $.writeFile(u,pe(e)),m.log.success(`Created ${o?"components":"app"}/providers.${s}`),e.useTypescript)if(o){let p=C.join(a,"types/index.d.ts");await $.writeFile(p,ee(e)),m.log.success("Created types/index.d.ts")}else{let p=C.join(a,"shared/types/index.d.ts");await $.writeFile(p,ee(e)),m.log.success("Created shared/types/index.d.ts");let l=C.join(a,"features/auth/types.d.ts");await $.writeFile(l,ge(e)),m.log.success("Created features/auth/types.d.ts")}if(!o){let p=C.join(a,`features/auth/api.${r}`);await $.writeFile(p,he(e)),m.log.success(`Created features/auth/api.${r}`);let l=C.join(a,`features/auth/layout.${s}`);await $.writeFile(l,Z(e)),m.log.success(`Created features/auth/layout.${s}`);let c=C.join(a,`shared/api.${r}`),d=e.useReactQueryAxios?`// Re-export API from lib location | OR can add shared api calls here
export { api } from "./lib/api";
`:`// Shared API configuration
export const api = {
  // Add your shared API configuration here
};
`;await $.writeFile(c,d),m.log.success(`Created shared/api.${r}`)}return m.log.success("Application files generated successfully!"),!0}catch(i){return m.log.error(`Failed to generate application files: ${i.message}`),!1}};console.log(se.bold("crvp CLI v1.2.0"));we.name("crvp").description("Interactive CLI to create modern React + Vite projects").version("1.2.0").argument("[project-name]","Name of the project (folder)").action(async e=>{let r=await J(e);if(r){re.log.step("Preparing project directory...");let s=await ae(r.projectName);if(!s){console.log(se.yellow("Project creation cancelled."));return}s&&r&&(await ye(r,s)||process.exit(1)),re.log.success(`Ready to scaffold in: ${se.cyan(s)}`)}});we.parse();
