---
id: GCSEVE-2
title: Configurar roles y seguridad base
status: done
type: story
epic: EPIC-01
sprint: 2026-S45
points: 3
labels:
  - fundamentos
  - seguridad
blocked_by:
  - GCSEVE-1
order: 20
created: 2026-10-27
updated: 2026-11-28
assignee: orlando-daniel
---

## Contexto

El MVP maneja datos de clientes, asistentes y presupuestos. Los permisos deben existir antes de construir páginas para no exponer información ni rehacer el trabajo.

## Criterios de aceptación

- [ ] Roles Administrador, Organizador, Miembro de equipo e Invitado creados en Mendix.
- [ ] El Administrador accede a todos los módulos y datos.
- [ ] El Organizador solo accede a sus eventos y a los registros, tareas y notificaciones relacionados.
- [ ] El Miembro de equipo consulta eventos publicados y gestiona las tareas que tiene asignadas.
- [ ] El Invitado solo accede al formulario público de registro.
- [ ] La matriz de permisos queda documentada en el plan del MVP.

## Notas

La regla XPath de eventos por organizador se implementa y prueba en GCSEVE-18. Aquí se dejan los roles y la configuración base.
