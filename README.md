# Christmas Arcade

Christmas Classroom Arcade 2026 — a monorepo of festive classroom games built with Next.js, deployed on Netlify.

## Overview

Christmas Arcade is a collection of six interactive holiday games for classroom celebrations, plus a leaderboard and an admin dashboard for managing students, teams, scores, and game settings.

Games included:
- Spin the Christmas Wheel
- Christmas Memory Challenge
- Unscramble the Christmas Word
- Christmas Pictionary
- Random Student Challenge
- Pin the Tail on the Reindeer

## Monorepo folder structure

```text
christmas/
├── apps/
│   └── web/                 # Next.js application (the Christmas Arcade UI)
│       ├── public/          # Static assets
│       ├── src/             # App source (app/, components/, context/, hooks/, lib/, types/)
│       ├── package.json
│       ├── next.config.ts
│       └── tsconfig.json
├── packages/
│   └── shared/              # Reusable types, constants, and utilities (@christmas/shared)
│       ├── package.json
│       ├── src/
│       └── tsconfig.json
├── package.json             # Root workspace manifest + scripts
├── package-lock.json        # Single lockfile for all workspaces
├── netlify.toml             # Netlify deployment configuration
├── .gitignore
├── README.md
├── AGENTS.md
└── LICENSE
```

## Technologies used

- **Next.js 16** (App Router, Turbopack)
- **React 19**
- **Tailwind CSS 4**
- **Framer Motion** — animations
- **Lucide React** — icons
- **clsx / tailwind-merge** — conditional classes
- **canvas-confetti** — celebration effects
- **TypeScript** — type checking

## Local development

Install dependencies (single root workspace):

```bash
npm install
```

Run the Next.js dev server (served from `apps/web`):

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build and lint commands

Run from the repository root:

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Production build of the Next.js app |
| `npm run start` | Start the Next.js production server |
| `npm run lint` | Run ESLint on `apps/web` |
| `npm run typecheck` | Run TypeScript type checking on all workspaces |

Workspace-scoped commands are also available, e.g. `npm run build --workspace=apps/web` or `npm run typecheck --workspace=@christmas/shared`.

## Netlify deployment

This repository is configured to deploy to Netlify with zero manual dashboard setup:

- `netlify.toml` at the repo root sets `base = "apps/web"` and `command = "npm run build"`.
- Netlify installs dependencies from the single root `package-lock.json`.
- Netlify's built-in Next.js runtime detects and builds the Next.js app in `apps/web`; no Next.js plugin is required.
- Next.js routing, static assets, and server-side functionality are handled automatically by the runtime.
- There is no `publish` directory configured (not applicable for Next.js).

To deploy, connect the `2danielzanthosh/christmas` repository to Netlify. Netlify will read `netlify.toml` and build automatically.

## Shared workspace package

`packages/shared` (`@christmas/shared`) is a workspace package intended to hold reusable types, constants, and utilities that can be consumed by `apps/web` and any future applications.

It is intentionally minimal and does **not** duplicate code from `apps/web`. Existing `apps/web` code continues to use its own local `@/` path aliases. No code was moved into `packages/shared` to avoid introducing broken imports; it is available for future shared code.

## License

[MIT](LICENSE)
