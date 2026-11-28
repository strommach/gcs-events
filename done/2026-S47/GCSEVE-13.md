---
id: GCSEVE-13
title: Gestionar los estados del evento
status: done
type: story
epic: EPIC-02
sprint: 2026-S47
points: 3
labels:
  - eventos
blocked_by:
  - GCSEVE-12
order: 100
created: 2026-10-27
updated: 2026-11-28
assignee: orlando-daniel
---

## Contexto

El estado del evento ordena la operación y evita acciones fuera de momento, como registrar asistentes en un evento cancelado. Necesitamos transiciones explícitas y auditables.

## Criterios de aceptación

- [ ] Transiciones permitidas: Borrador a Publicado, Publicado a En curso, En curso a Finalizado, y Borrador o Publicado a Cancelado.
- [ ] No se puede publicar un evento sin fechas, aforo, cliente, región y organizador.
- [ ] Al publicar se genera un enlace público único y se guarda la fecha de publicación.
- [ ] El enlace público usa un token no secuencial e imposible de adivinar.
- [ ] Cancelar exige un motivo y no elimina registros, tareas ni notificaciones.
- [ ] Las acciones no permitidas no se muestran y el backend también las rechaza.
- [ ] Cada cambio de estado guarda usuario y fecha.

## Notas

El enlace público se usa en GCSEVE-22. Un evento finalizado no se puede volver a publicar.
