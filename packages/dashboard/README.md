# @badag/dashboard

The Badag web app: a TanStack Start (React 19) dashboard built with Vite and Tailwind CSS. The package is private and source-exported so [`@badag/vite`](../vite) can mount its routes and components later; until then it runs as a standalone app.

The overview and activity pages render static demo data from `src/features/dashboard/data.ts`.

## Requirements

- Bun `1.4.4` (the workspace package manager).
- Node.js `22.22+` on the `PATH` (Nitro's minimum).

## Local development

Install from the repository root so the workspace packages resolve:

```sh
bun install
```

Start the app:

```sh
bun run --cwd packages/dashboard dev
```

`bun dev` runs `vite dev`; the Nitro plugin serves both the app and the server. The overview is the root page and activity lives at `/activity`.

## Scripts

| Script | What it does |
| --- | --- |
| `dev` | `vite dev` with the Nitro server on the Vite dev port |
| `build` | `vite build` → Nitro output in `.output/` |
| `preview` | Preview the production build through Nitro |
| `start` | Run the built Node server from `.output/server/index.mjs` |
| `generate-routes` | Regenerate `src/routeTree.gen.ts` with `tsr` |
| `typecheck` | `tsrs --noEmit --fast` |

## Package export

`package.json` exposes exactly one entry point: the app's SSR server.

| Specifier          | Target                                            |
| ------------------ | ------------------------------------------------- |
| `@badag/dashboard` | `src/server.ts` — the TanStack Start server entry |

Internal modules resolve through the package's `#/*` subpath imports (`imports` in `package.json`, mirrored in `tsconfig.json`); they are not exported to consumers.

## Source layout

| Path | Responsibility |
| --- | --- |
| `src/routes/` | File-based TanStack Router routes for the dashboard pages |
| `src/features/dashboard/` | Overview and activity components, hooks, and demo data |
| `src/integrations/tanstack-query/` | Query client context and SSR bridging |
| `src/lib/theme.ts` | Light/dark preference: storage, document class, and the pre-paint head script |
| `src/components/ui/` | shadcn (Base UI) primitives; configured in `components.json` |
| `src/router.tsx` | Router factory; the package's default export |
| `src/server.ts` | TanStack Start SSR entry loaded by Nitro |
| `vite.config.ts` | Vite, TanStack Start, Tailwind, and the Nitro plugin |

## Deploy

`bun run build` produces a standard Nitro `.output/` directory. Run it with Node (`bun run start`) or apply a Nitro deployment preset.

## Repository

Part of the [Badag](../../README.md) workspace.
