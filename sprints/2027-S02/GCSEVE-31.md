---
id: GCSEVE-31
title: Ver el tablero kanban de tareas
status: todo
type: story
epic: EPIC-04
sprint: 2027-S02
points: 3
labels:
  - tareas
blocked_by:
  - GCSEVE-28
created: 2026-10-27
updated: 2026-10-27
order: 310
---

## Contexto

El equipo necesita ver el estado del trabajo de un vistazo, no abrir tarea por tarea. El tablero kanban es la vista operativa principal.

## Criterios de aceptación

- [ ] Tablero con columnas Pendiente, En progreso, Bloqueada y Completada.
- [ ] Se puede cambiar el estado desde la tarjeta o arrastrando entre columnas.
- [ ] La tarjeta muestra título, evento, responsable, prioridad y fecha límite.
- [ ] Filtros por evento, responsable y prioridad.
- [ ] Las tareas vencidas se resaltan visualmente.
- [ ] El tablero respeta los permisos del rol.

## Notas

El MVP no incluye límites WIP por columna; el límite es del tablero de scrumit, no del producto.
