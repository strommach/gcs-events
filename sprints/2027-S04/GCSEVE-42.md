---
id: GCSEVE-42
title: Notificar asignación y vencimiento de tareas
status: todo
type: story
epic: EPIC-05
sprint: 2027-S04
points: 3
labels:
  - comunicacion
blocked_by:
  - GCSEVE-28
  - GCSEVE-39
created: 2026-10-27
updated: 2026-10-27
order: 420
---

## Contexto

El responsable de una tarea necesita enterarse sin abrir la app, y el organizador necesita un recordatorio cuando una tarea se vence. Es la conexión entre tareas y comunicación.

## Criterios de aceptación

- [ ] Al asignar una tarea, el responsable recibe un correo con título, evento y fecha límite.
- [ ] Un scheduled event diario envía aviso de tareas vencidas al responsable y al organizador.
- [ ] No se envía más de un aviso de vencimiento por tarea y día.
- [ ] Las tareas completadas no generan aviso.
- [ ] Los correos usan las plantillas de asignación y tarea vencida.
- [ ] El historial registra destinatario y estado.

## Notas

Depende del modelo de tareas de GCSEVE-27 y del envío de GCSEVE-37.
