# Dashboard is a static SPA served by the Vite plugin

**Status**: Superseded. The dashboard package and the Vite plugin that served it were removed.

The dashboard is built ahead of time as a static single-page app and copied into `@badag/vite`, which serves it at a configurable prefix (`/` by default) in dev and preview. The plugin starts no dashboard server and proxies no remote deployment.

## Context

The dashboard previously ran as a TanStack Start app with SSR and Nitro. Exposing it as a UI route inside `@badag/vite` then required the plugin to own a second server process, its port, and its lifecycle. The dashboard's data is static, so the server-side runtime had no current consumer.

## Decision

- Build the dashboard as a static SPA: `index.html` plus hashed assets.
- Copy that build into `@badag/vite`'s `dist/ui`.
- Serve it from the plugin at a configurable UI route, with an SPA fallback for dashboard pages.
- Serve static files with oRPC's Node static-file plugin; use a routing interceptor for the SPA entry, base injection, and cache policy.
- Leave every host path outside the UI route untouched.
- Do not ship an SSR or Nitro server for the dashboard.

## Consequences

- The plugin package carries the dashboard build; the dashboard must build before the plugin.
- Dashboard pages have no server rendering and no server-only data access.
- The UI route is reserved; the host must not own paths beneath it.
- The plugin uses oRPC's Node adapter and static-file plugin; the UI route's adapter can change without changing the dashboard contract.

## Considered options

- **Keep SSR and Nitro and proxy through the plugin.** Rejected: the plugin would own a second server's process, port, and shutdown.
- **Run the dashboard as a separate app.** Rejected: it loses the single-command host experience the plugin exists to provide.
- **Embed a remote dashboard in an iframe.** Rejected: it adds cross-origin, auth, and layout coupling for no current benefit.

## Revisit triggers

- The dashboard needs authenticated or server-rendered data.
- The bundled UI build becomes a distribution or package-size problem.
- A host needs the dashboard outside the Vite dev and preview servers.
