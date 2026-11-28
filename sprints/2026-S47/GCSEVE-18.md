---
id: GCSEVE-18
title: Restringir eventos por organizador
status: todo
type: story
epic: EPIC-02
sprint: 2026-S47
points: 3
labels:
  - eventos
  - seguridad
blocked_by:
  - GCSEVE-2
  - GCSEVE-12
created: 2026-10-27
updated: 2026-10-27
order: 180
---

## Contexto

La seguridad por entidad es la diferencia entre un prototipo y una aplicación usable. Un organizador no debe ver presupuestos, asistentes ni eventos de otro.

## Criterios de aceptación

- [ ] Regla XPath de Evento que permite al Organizador solo sus eventos.
- [ ] Listas, detalle, edición y acciones respetan la regla.
- [ ] Un Organizador no puede abrir por URL un evento ajeno.
- [ ] El Administrador ve todos los eventos; el Miembro de equipo ve eventos publicados.
- [ ] El presupuesto solo es visible para el Administrador y el Organizador del evento.
- [ ] Prueba ejecutada con dos organizadores y un administrador, con evidencia en el repositorio.

## Notas

La seguridad de registros y tareas se apoya en la relación con el evento y se prueba en los sprints 3 y 4.
