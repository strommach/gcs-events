---
id: GCSEVE-39
title: Enviar confirmación al registrar un asistente
status: todo
type: story
epic: EPIC-05
sprint: 2027-S04
points: 3
labels:
  - comunicacion
blocked_by:
  - GCSEVE-36
  - GCSEVE-37
  - GCSEVE-38
created: 2026-10-27
updated: 2026-10-27
order: 390
---

## Contexto

La confirmación es el primer correo que recibe un asistente y la prueba de que el registro funcionó. Debe enviarse sin bloquear la respuesta del formulario.

## Criterios de aceptación

- [ ] Al crear un registro se genera una notificación de confirmación.
- [ ] El correo incluye evento, fecha, lugar o enlace y código de registro.
- [ ] Si el registro entra en lista de espera, se envía el correo de lista de espera, no el de confirmación.
- [ ] Si el envío falla, el registro no se pierde y la notificación queda Fallida.
- [ ] Se guardan fecha de envío y estado.
- [ ] El envío no bloquea el registro del asistente ni muestra un error técnico al invitado.

## Notas

Si el correo falla, el asistente igual ve su código en pantalla.
