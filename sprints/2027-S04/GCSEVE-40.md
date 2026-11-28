---
id: GCSEVE-40
title: Enviar recordatorios 7 días y 24 horas antes
status: todo
type: story
epic: EPIC-05
sprint: 2027-S04
points: 5
labels:
  - comunicacion
blocked_by:
  - GCSEVE-39
created: 2026-10-27
updated: 2026-10-27
order: 400
---

## Contexto

Los recordatorios reducen el ausentismo. Deben enviarse en momentos predecibles y no duplicarse si el proceso corre más de una vez.

## Criterios de aceptación

- [ ] Un scheduled event diario identifica eventos que ocurren en 7 días y en 24 horas.
- [ ] Envía recordatorio solo a registros en estado Confirmado o Registrado.
- [ ] No duplica recordatorios si el proceso se ejecuta dos veces el mismo día.
- [ ] Usa la plantilla de recordatorio configurada.
- [ ] Los envíos quedan en el historial con estado.
- [ ] Si el evento se cancela, no se envían recordatorios pendientes.

## Notas

La ventana de envío se calcula con la zona horaria del evento. Se prueba con un evento de prueba y fechas relativas.
