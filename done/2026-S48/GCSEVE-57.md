---
id: GCSEVE-57
title: Vista Detalle de Evento y gestión de Miembros (Organizer, Staff, Member)
status: done
type: story
epic: EPIC-08
sprint: 2026-S48
points: 3
priority: 1
labels:
  - web
  - miembros
blocked_by:
  - GCSEVE-56
created: 2026-11-28
updated: 2026-11-28
order: 300
assignee: agent-antigravity
---

## Context

Construir la vista `/events/:id` como centro operativo del evento (Resumen, Miembros, Tareas y Chat) e implementar la gestión de miembros por evento con control de roles (`organizer`, `staff`, `member`).

## Acceptance criteria

- [ ] Vista `/events/:id` con información del evento, estado, organizador y pestañas/secciones claras
- [ ] Listado de miembros del evento mostrando nombre, email, empresa y rol actual
- [ ] El organizador puede agregar usuarios existentes por email/selector, promover/cambiar rol (`staff` / `member`) y quitar miembros vía HTMX
- [ ] Protección para que el organizador principal no quede huérfano ni sea eliminado por error

## Delivery

- Commits: `d5df339`, `ff82c8f`
- Summary: Vista detalle /events/:id y gestión de miembros por rol con HTMX implementadas
- Checks: cd app && pnpm build
