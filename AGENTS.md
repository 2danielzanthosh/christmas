# Christmas Arcade — Monorepo

## Repository layout

This is an npm workspace monorepo. The Next.js application lives in `apps/web`; reusable shared code lives in `packages/shared`.

```text
christmas/
├── apps/web/          # Next.js application (build target for Netlify)
├── packages/shared/   # @christmas/shared workspace package
├── package.json       # Root workspace manifest + scripts
├── package-lock.json  # Single lockfile for all workspaces
├── netlify.toml       # Netlify deployment config (base = apps/web)
└── ...
```

## Key conventions

- **Root scripts** delegate to workspaces:
  - `npm run dev` → `next dev` in `apps/web`
  - `npm run build` → `next build` in `apps/web`
  - `npm run start` → `next start` in `apps/web`
  - `npm run lint` → ESLint in `apps/web`
  - `npm run typecheck` → `tsc --noEmit` across all workspaces
- **Path alias**: `@/*` maps to `./src/*` inside `apps/web` (unchanged from the original app).
- **Dependencies**: installed once at the root; a single `package-lock.json` is used. Do not add workspace-level lockfiles.
- **Netlify**: `netlify.toml` sets `base = "apps/web"` and `command = "npm run build"`. Netlify's built-in Next.js runtime handles the build; no plugin is required. Do not set a `publish` directory for Next.js.

## Adding shared code

`packages/shared` is available for types, constants, and utilities shared between apps. Existing `apps/web` code keeps its local `@/` imports; do not move code into `packages/shared` unless it is genuinely shared, to avoid broken imports.

## Verification

Before committing, run from the repo root:

```bash
npm install
npm run build
npm run typecheck
npm run lint
```

The production build and type check must pass. ESLint may report pre-existing warnings/errors that are not caused by restructuring.
