---
id: GCSEVE-21
title: Gestionar asistentes y registros internos
status: todo
type: story
epic: EPIC-03
sprint: 2026-S49
points: 5
labels:
  - registro
blocked_by:
  - GCSEVE-20
created: 2026-10-27
updated: 2026-10-27
order: 210
---

## Contexto

No todos los asistentes llegan por el formulario público. El organizador necesita dar de alta invitados, corregir datos y cambiar estados durante la operación.

## Criterios de aceptación

- [ ] Desde el detalle del evento se pueden agregar asistentes manualmente.
- [ ] Si el email ya existe en el evento, se reutiliza el registro y se muestra un aviso.
- [ ] Se puede editar datos, cambiar estado y agregar observaciones.
- [ ] El organizador puede crear un registro en estado Invitado para su lista de invitados.
- [ ] Después del evento, el organizador puede marcar como No asistió a los registros activos que no hicieron check-in.
- [ ] Los cambios de estado respetan las reglas de aforo y lista de espera de GCSEVE-23.
- [ ] Lista de registros con búsqueda por nombre o email y filtro por estado.
- [ ] Solo el Organizador del evento y el Administrador pueden gestionar registros.

## Notas

La pantalla de check-in se separa en GCSEVE-24 para no mezclar operación con mantenimiento.
