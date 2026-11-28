---
id: GCSEVE-3
title: Modelar las entidades de cliente, región, evento y usuario
status: done
type: story
epic: EPIC-01
sprint: 2026-S45
points: 5
labels:
  - fundamentos
blocked_by:
  - GCSEVE-1
order: 30
created: 2026-10-27
updated: 2026-11-28
assignee: diego-kaliz
---

## Contexto

El evento es la entidad central. Necesitamos un modelo mínimo que soporte el ciclo del MVP sin agregar entidades que todavía no se usan.

## Criterios de aceptación

- [ ] Entidades Cliente, Region y Evento con los atributos definidos en el plan del MVP.
- [ ] Evento se relaciona 1:N con Cliente, 1:N con Region y 1:N con el usuario organizador.
- [ ] El usuario de Mendix se extiende con NombreCompleto y Region; el email usa el atributo del sistema.
- [ ] Enumeraciones TipoEvento, ModalidadEvento y EstadoEvento creadas con los valores del plan.
- [ ] El modelo valida y genera la base de datos local sin errores.

## Notas

Asistente, Registro, Tarea, Notificacion y sus entidades de apoyo se modelan en los sprints 3, 4 y 5.
