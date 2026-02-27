# create-rvp CLI

Interactive CLI tool for creating modern **React + Vite** projects with batteries included.

[![npm version](https://img.shields.io/npm/v/create-rvp.svg?color=blue)](https://www.npmjs.com/package/create-rvp)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)

## ✨ Features

- Beautiful interactive prompts (using [inquirer](https://www.npmjs.com/package/inquirer))
- Vite + React 19 scaffolding
- Optional **TypeScript**
- Optional **React Compiler** (new React 19 optimizations)
- Optional **Tailwind CSS** with PostCSS & autoprefixer
- Optional **React Router v7**
- Optional **TanStack Query (React Query) + Axios**
- Optional **Redux Toolkit** + RTK Query ready
- Optional **React Hook Form + Zod** for forms & validation
- **ESLint** + **Prettier** + basic Husky setup
- Two project structures:
  - **Simple** (flat & beginner-friendly)
  - **Scalable** (feature-based / domain-driven)

## Project Structures Preview

**Simple**

```
src/
├── components/
├── pages/
├── hooks/
├── utils/
└── App.tsx
```

**Scalable**

```
src/
├── features/
│   └── auth/
│       ├── components/
│       ├── hooks/
│       └── api/
├── shared/
│   ├── ui/
│   ├── hooks/
│   └── utils/
└── App.tsx
```

## Installation & Usage

See the **npm page** for quick start:  
https://www.npmjs.com/package/create-rvp

Or just run:

```bash
npx create-rvp@latest my-project
```
Or using pnpm (recommended)

```bash
pnpm create create-rvp my-app 
```

## Development

```bash
git clone https://github.com/M0stafa-Khaled/create-rvp.git
cd create-rvp

pnpm install

# Development mode (watch + tsx)
pnpm dev

# Build production binary
pnpm build

# Lint
pnpm lint
```

## Contributing

Contributions, issues and feature requests are welcome!  
Feel free to check [issues page](https://github.com/M0stafa-Khaled/create-rvp/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/amazing-feature`)
3. Commit your Changes (`git commit -m 'Add some amazing feature'`)
4. Push to the Branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Author

**Mostafa Khaled**  
GitHub: [@M0stafa-Khaled](https://github.com/M0stafa-Khaled)

<p align="center">Built with ❤️ for the React community</p>
