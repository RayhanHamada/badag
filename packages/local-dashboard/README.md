# @badag/local-dashboard

The Badag web app: a static TanStack Router (React 19) single-page app built with Vite and Tailwind CSS. The package is private; [`@badag/vite`](../vite) copies the production build into its own `dist/ui` and serves it at `/__badag`.

The overview and activity pages render static demo data from `src/features/dashboard/data.ts`.

## Requirements

- Bun `1.4.4` (the workspace package manager).

## Local development

Install from the repository root so the workspace packages resolve:

```sh
bun install
```

Start the app:

```sh
bun run --cwd packages/local-dashboard dev
```

Vite serves the app under its mount prefix: open <http://localhost:5173/__badag/>. The overview is the root route and activity lives at `/__badag/activity`.

## Scripts

| Script      | What it does                                   |
| ----------- | ---------------------------------------------- |
| `dev`       | `vite dev` with the app mounted at `/__badag/` |
| `build`     | `vite build` → static SPA in `dist/`           |
| `preview`   | Serve the production build at `/__badag/`      |
| `typecheck` | `tsrs --noEmit --fast`                         |

## Build and mount

`vite build` emits `dist/index.html` plus hashed assets under `dist/assets/`. Asset URLs use the `/__badag/` base, so the build expects to be served at that prefix.

`@badag/vite`'s build copies `dist/` into `packages/vite/dist/ui`, and its dev and preview middleware serves that directory at `/__badag`. The router reads `import.meta.env.BASE_URL` for its basepath, so the same build works under the UI route.

## Source layout

| Path | Responsibility |
| --- | --- |
| `index.html` | Static document shell; loads `src/main.tsx` |
| `src/routes/` | File-based TanStack Router routes for the dashboard pages |
| `src/features/dashboard/` | Overview and activity components, hooks, and demo data |
| `src/integrations/tanstack-query/` | Shared query client |
| `src/lib/theme.ts` | Light/dark preference and the pre-paint head script |
| `src/components/ui/` | shadcn (Base UI) primitives; configured in `components.json` |
| `src/main.tsx` | Client entry: query provider and router |
| `src/router.tsx` | Router factory with the Vite base as its basepath |
| `vite.config.ts` | Vite, TanStack Router, Tailwind, and theme-script plugins |

## Package export

The package is private and exports nothing. Its only consumer is the workspace build: [`@badag/vite`](../vite) copies the `dist/` output.

## Deploy

The build is fully static. Serve `dist/` under `/__badag/` with an SPA fallback to `index.html` for client-side routes.

## Repository

Part of the [Badag](../../README.md) workspace.
