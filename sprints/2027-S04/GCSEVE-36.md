---
id: GCSEVE-36
title: Modelar plantillas y notificaciones
status: todo
type: story
epic: EPIC-05
sprint: 2027-S04
points: 3
labels:
  - comunicacion
blocked_by:
  - GCSEVE-20
created: 2026-10-27
updated: 2026-10-27
order: 360
---

## Contexto

Las notificaciones deben ser datos, no código disperso. Un modelo de plantillas y envíos permite cambiar textos, auditar qué se envió y reintentar fallos.

## Criterios de aceptación

- [ ] Entidad PlantillaNotificacion con nombre, tipo, asunto, cuerpo y estado activo.
- [ ] Entidad Notificacion con asunto, mensaje, tipo, canal, destinatario, fecha programada, fecha de envío, estado de envío, error, clave de idempotencia e intentos.
- [ ] Notificacion se relaciona con Evento y, según el caso, con el Registro del asistente o con la Tarea que originó el aviso.
- [ ] Notificacion guarda DestinatarioEmail y DestinatarioNombre para cualquier tipo de envío.
- [ ] Las relaciones con Registro y con Tarea son opcionales, para permitir avisos a responsables de tareas.
- [ ] Enumeraciones TipoNotificacion, CanalNotificacion y EstadoEnvio creadas.
- [ ] Las plantillas admiten variables de evento, asistente, tarea y fecha.
- [ ] El modelo soporta correo como único canal del MVP; otros canales quedan para después.

## Notas

No se crea una relación N:M con asistentes; cada notificación tiene un destinatario y un registro de envío.
