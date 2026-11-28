---
id: GCSEVE-58
title: Tareas por Evento y vista global de Tareas (CRUD + cambio de estado HTMX)
status: done
type: story
epic: EPIC-08
sprint: 2026-S48
points: 3
priority: 1
labels:
  - web
  - tareas
blocked_by:
  - GCSEVE-57
created: 2026-11-28
updated: 2026-11-28
order: 310
assignee: agent-antigravity
---

## Context

Implementar la asignación y seguimiento de tareas dentro de cada evento (asignables a staff o miembros del evento) y una vista global `/tasks` ("Mis Tareas / Pendientes") inspirada en `Task_Board` de las referencias.

## Acceptance criteria

- [ ] Crear, editar y eliminar tareas dentro de un evento (`title`, `status`, `priority`, `due_date`, `assigned_to`) por `organizer` o `staff`
- [ ] Cambio rápido de estado en línea vía HTMX (`Pending`, `InProgress`, `Review`, `Completed`), permitido al responsable, staff u organizador
- [ ] Vista `/tasks` con resumen de pendientes y tabla filtrable por estado/asignación
- [ ] Indicador visual para tareas vencidas no completadas

## Delivery

- Commits: `6a93ee9`, `b75361c`
- Summary: Tareas por evento y tablero global /tasks con HTMX implementados
- Checks: cd app && pnpm build
