---
id: GCSEVE-41
title: Notificar cambios y cancelaciones de eventos
status: todo
type: story
epic: EPIC-05
sprint: 2027-S04
points: 3
labels:
  - comunicacion
blocked_by:
  - GCSEVE-39
created: 2026-10-27
updated: 2026-10-27
order: 410
---

## Contexto

Un cambio de fecha, lugar o enlace sin aviso es peor que no tener app. Los asistentes ya registrados deben enterarse de inmediato y de forma consistente.

## Criterios de aceptación

- [ ] Al cambiar fecha, hora, ubicación o enlace de un evento publicado, se notifica a todos los registros activos.
- [ ] Al cancelar un evento, se envía correo de cancelación con el motivo.
- [ ] Solo se notifica una vez por cambio confirmado, no por cada edición de borrador.
- [ ] El correo usa la plantilla de cambio o cancelación.
- [ ] Los envíos quedan en el historial y los fallos se pueden reenviar.

## Notas

Los cambios en eventos en estado Borrador no generan notificación.
