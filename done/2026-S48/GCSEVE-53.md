---
id: GCSEVE-53
title: Base del proyecto web (Hono, Turso/libSQL, schema SQL y layout CSS)
status: done
type: chore
epic: EPIC-08
sprint: 2026-S48
points: 3
priority: 1
labels:
  - web
  - fundamentos
created: 2026-11-28
updated: 2026-11-28
order: 260
assignee: agent-antigravity
---

## Context

Establecer la base técnica en `app/` usando HonoJS, `@libsql/client` (Turso cloud con fallback a `file:local.db`), inicialización idempotente del esquema SQL (`users`, `sessions`, `events`, `event_members`, `tasks`, `messages`), archivos estáticos (HTMX, CSS modular fiel a la estética Mendix y VanillaJS) y el shell de layout principal.

## Acceptance criteria

- [ ] Cliente `@libsql/client` configurado para leer `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` (o `secrets/turso.token`) con fallback a `file:local.db`
- [ ] Esquema SQL idempotente creado al iniciar (`users`, `sessions`, `events`, `event_members`, `tasks`, `messages`)
- [ ] Archivos estáticos servidos correctamente (`/public/css/tokens.css`, `/public/css/app.css`, `/public/js/app.js`, `/public/js/htmx.min.js`)
- [ ] Layout base con topbar oscura (`#171b22`), navegación limpia y estilos de tarjetas, botones y tablas fieles a `references/`

## Delivery

- Commits: `58a2dd3`, `60d272d`
- Summary: Base web Hono + libSQL + schema + CSS completada
- Checks: cd app && pnpm build
