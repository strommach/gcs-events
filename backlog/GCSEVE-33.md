---
id: GCSEVE-33
title: Comentar tareas
status: backlog
type: story
epic: EPIC-04
points: 2
labels:
  - tareas
blocked_by:
  - GCSEVE-28
order: 300
created: 2026-10-27
updated: 2026-11-28
---

## Contexto

Las tareas suelen necesitar contexto: un proveedor confirmado, un cambio de sala, una duda. Los comentarios evitan mover la conversación a correos o chats externos.

## Criterios de aceptación

- [ ] Entidad ComentarioTarea con texto, autor y fecha.
- [ ] Cualquier usuario con acceso a la tarea puede comentar.
- [ ] Los comentarios se muestran en orden cronológico.
- [ ] El autor puede eliminar su comentario dentro de los 15 minutos posteriores.
- [ ] No se permiten comentarios vacíos ni con solo espacios.

## Notas

No hay edición de comentarios en el MVP; se elimina y se vuelve a escribir.
