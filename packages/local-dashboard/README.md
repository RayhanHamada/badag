# @badag/local-dashboard

The Badag web app: a static TanStack Router (React 19) single-page app built with Vite and Tailwind CSS. The package is private.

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

| Script      | What it does                              |
| ----------- | ----------------------------------------- |
| `dev`       | `vp dev`, mounted at `/__badag/`          |
| `build`     | `vp build` → static SPA in `dist/`        |
| `preview`   | Serve the production build at `/__badag/` |
| `typecheck` | `tsrs --noEmit --fast`                    |

## Build and mount

`vp build` emits `dist/index.html` plus hashed assets under `dist/assets/`. Asset URLs are relative, so one build serves from any mount prefix. The router reads the document's `<base href>` when a host sets one, and otherwise mounts at `/`.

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

The package is private and exports nothing. It builds a static SPA; nothing in the workspace consumes the build.

## Deploy

The build is fully static. Serve `dist/` under any prefix, setting `<base href>` when it is not the root, with an SPA fallback to `index.html` for client-side routes.

## Repository

Part of the [Badag](../../README.md) workspace.
