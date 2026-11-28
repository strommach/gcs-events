---
id: GCSEVE-30
title: Aplicar plantillas de tareas por tipo de evento
status: todo
type: story
epic: EPIC-04
sprint: 2027-S02
points: 3
labels:
  - tareas
blocked_by:
  - GCSEVE-27
created: 2026-10-27
updated: 2026-10-27
order: 300
---

## Contexto

Cada tipo de evento repite una lista de preparación. Las plantillas reducen el olvido de tareas y hacen que un evento nuevo nazca con un plan mínimo.

## Criterios de aceptación

- [ ] El Administrador puede crear, editar y desactivar plantillas por tipo de evento.
- [ ] Al crear un evento, se pueden generar las tareas de la plantilla con fechas calculadas como fecha del evento menos los días indicados.
- [ ] Se puede aplicar una plantilla a un evento existente sin duplicar tareas ya generadas.
- [ ] Las tareas generadas quedan sin asignar y en estado Pendiente.
- [ ] Si no hay plantilla, el evento se crea sin tareas y no se muestra error.

## Notas

La clonación de eventos (GCSEVE-14) reutiliza esta lógica.
