<div align="center">

# ⚡ create-rvp

**Scaffold a modern React + Vite app in seconds, with only the tools you pick.**

[![npm version](https://img.shields.io/npm/v/create-rvp.svg?style=for-the-badge&logo=npm&color=CB3837)](https://www.npmjs.com/package/create-rvp)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%E2%89%A5%2018-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

<img src="https://skillicons.dev/icons?i=react,vite,ts,tailwind,redux,nodejs" alt="Tech stack icons" />

[Quick start](#-quick-start) · [Features](#-features) · [Prompts](#-what-it-asks) · [Develop locally](#-develop-locally)

</div>

---

## 📑 Table of contents

- [Why create-rvp](#-why-create-rvp)
- [Quick start](#-quick-start)
- [What it asks](#-what-it-asks)
- [Features](#-features)
- [Tech stack of the CLI](#-tech-stack-of-the-cli)
- [Develop locally](#-develop-locally)
- [License](#-license)
- [Author](#-author)

## 💡 Why create-rvp

Starting a React project usually means installing and wiring the same libraries by hand: TypeScript, Tailwind, a router, data fetching, forms, state, linting. `create-rvp` asks a few questions and sets that up for you, with a folder structure to match.

## 🚀 Quick start

```bash
# pnpm (recommended)
pnpm create create-rvp my-app

# npm
npx create-rvp@latest my-app

# yarn
yarn create create-rvp my-app
```

Requires **Node.js 18 or newer**.

## 🧭 What it asks

| # | Question | Options |
| --- | --- | --- |
| 1 | Package manager | pnpm, npm, yarn |
| 2 | TypeScript? | yes / no |
| 3 | Tailwind CSS? | yes / no |
| 4 | React Router? | yes / no |
| 5 | React Query + Axios? | yes / no |
| 6 | Redux Toolkit? | yes / no |
| 7 | React Hook Form + Zod? | yes / no |
| 8 | ESLint + Prettier? | yes / no |
| 9 | Folder structure | simple or scalable (feature-based) |

## ✨ Features

| Feature | Status |
| --- | --- |
| ⚡ Vite + React 19 with the React Compiler | Always |
| 🔧 TypeScript | Optional |
| 🎨 Tailwind CSS | Optional |
| 🛣️ React Router | Optional |
| 📡 TanStack Query + Axios | Optional |
| 🗃️ Redux Toolkit | Optional |
| 📋 React Hook Form + Zod | Optional |
| 🧹 ESLint + Prettier | Optional |
| 📁 Simple or scalable folder structure | Your choice |

## 🛠️ Tech stack of the CLI

| Tool | Version | Purpose |
| --- | --- | --- |
| TypeScript | ^5.9 | Language |
| `@clack/prompts` | ^1.2 | Interactive prompts |
| `commander` | ^14 | Argument parsing |
| `execa` | ^9.6 | Running install and setup commands |
| `fs-extra` | ^11 | File system helpers |
| `picocolors` | ^1.1 | Terminal colors |
| `tsup` | ^8.5 | Build (ESM bundle to `dist/`) |
| `tsx` | ^4.21 | Run the CLI from source |

## 🧑‍💻 Develop locally

```bash
git clone https://github.com/M0stafa-Khaled/create-rvp.git
cd create-rvp
pnpm install
pnpm dev      # run the CLI from source (tsx src/cli.ts)
pnpm build    # bundle to dist/ with tsup
pnpm start    # run the built CLI
pnpm lint
```

## 📄 License

[MIT](LICENSE)

## 👤 Author

**Mostafa Khaled** · [@M0stafa-Khaled](https://github.com/M0stafa-Khaled)
