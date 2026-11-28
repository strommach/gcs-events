---
id: GCSEVE-28
title: Gestionar tareas de un evento
status: done
type: story
epic: EPIC-04
sprint: 2026-S47
points: 5
labels:
  - tareas
blocked_by:
  - GCSEVE-27
order: 250
created: 2026-10-27
updated: 2026-11-28
assignee: diego-kaliz
---

## Contexto

El organizador debe poder crear y ajustar tareas desde el evento, sin pasar por una pantalla administrativa separada.

## Criterios de aceptación

- [ ] Desde el detalle del evento se listan y crean tareas.
- [ ] Formulario con título, descripción, responsable, prioridad, fecha límite y estado.
- [ ] Título y fecha límite son obligatorios.
- [ ] Se puede editar, completar, reabrir y eliminar una tarea sin comentarios; si tiene comentarios, se bloquea la eliminación.
- [ ] Al completar se guarda la fecha de completado; al reabrir se limpia.
- [ ] Lista con filtros por estado y responsable.
- [ ] Solo el Organizador del evento, el responsable y el Administrador pueden editar.

## Notas

La notificación al responsable se implementa en GCSEVE-42, cuando existe el módulo de correo.
