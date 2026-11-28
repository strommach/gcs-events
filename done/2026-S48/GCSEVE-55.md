---
id: GCSEVE-55
title: Home y CRUD de Eventos (listado, filtros, crear, editar, eliminar)
status: done
type: story
epic: EPIC-08
sprint: 2026-S48
points: 3
priority: 1
labels:
  - web
  - eventos
blocked_by:
  - GCSEVE-54
created: 2026-11-28
updated: 2026-11-28
order: 280
assignee: agent-antigravity
---

## Context

Construir la pantalla de inicio (`Global Consultancy Services`) y el CRUD completo de eventos (`Eventos`), replicando la sencillez y columnas de las referencias (`Evento`, `Fecha`, `Modalidad / Ubicación`, `Estado`, `Organiza`, `Acciones`) con búsqueda y filtro por estado usando HTMX.

## Acceptance criteria

- [ ] Pantalla `/` (Home) con bienvenida, resumen rápido y accesos a Eventos, Explorar y Tareas
- [ ] Listado `/events` con búsqueda por texto y filtro por estado vía HTMX sin recargar la página
- [ ] Formularios de creación (`/events/new`) y edición (`/events/:id/edit`) con validación de fechas coherentes
- [ ] Al crear un evento, el usuario creador se registra automáticamente como `organizer` en `event_members`
- [ ] Eliminación de evento restringida al organizador

## Delivery

- Commits: `c30c6d5`, `4e4bff7`
- Summary: Home y CRUD completo de Eventos con filtros HTMX implementados
- Checks: cd app && pnpm build
