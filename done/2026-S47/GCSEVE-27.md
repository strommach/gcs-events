---
id: GCSEVE-27
title: Modelar tareas y plantillas de tareas
status: done
type: story
epic: EPIC-04
sprint: 2026-S47
points: 3
labels:
  - tareas
blocked_by:
  - GCSEVE-3
order: 240
created: 2026-10-27
updated: 2026-11-28
assignee: orlando-daniel
---

## Contexto

Las tareas son el trabajo interno que hace posible el evento. Necesitamos un modelo simple, sin dependencias entre tareas en el MVP, que soporte plantillas y seguimiento.

## Criterios de aceptación

- [ ] Entidad Tarea con título, descripción, prioridad, estado, fecha límite, fecha de completado, asignado por y fecha de asignación.
- [ ] Entidad PlantillaTarea con título, descripción, prioridad, días antes del evento y tipo de evento.
- [ ] Tarea se relaciona 1:N con Evento y 1:N con el usuario responsable.
- [ ] Enumeraciones PrioridadTarea y EstadoTarea creadas con los valores del plan.
- [ ] No se permite eliminar un evento con tareas; se debe cancelar el evento.
- [ ] Índice por responsable y fecha límite para las vistas de vencidas.

## Notas

Las dependencias entre tareas quedan fuera del MVP.
