---
id: GCSEVE-43
title: Consultar el historial de envíos y reenviar
status: todo
type: story
epic: EPIC-05
sprint: 2027-S04
points: 2
labels:
  - comunicacion
blocked_by:
  - GCSEVE-39
created: 2026-10-27
updated: 2026-10-27
order: 430
---

## Contexto

Cuando un correo falla o un asistente dice que no lo recibió, el equipo necesita evidencia y una forma de reenviar sin recrear el registro.

## Criterios de aceptación

- [ ] Pantalla con historial filtrable por evento, tipo, estado y fecha.
- [ ] Muestra destinatario, asunto, fecha programada, fecha de envío y estado.
- [ ] Permite reenviar una notificación fallida.
- [ ] Solo el Administrador y el Organizador del evento acceden.
- [ ] El reenvío crea un nuevo registro de notificación y no sobrescribe el anterior.

## Notas

El historial no reemplaza el log técnico del servidor; es la vista de negocio.
