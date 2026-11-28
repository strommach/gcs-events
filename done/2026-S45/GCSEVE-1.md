---
id: GCSEVE-1
title: Crear el proyecto Mendix y la estructura de módulos
status: done
type: chore
epic: EPIC-01
sprint: 2026-S45
points: 2
labels:
  - fundamentos
order: 10
created: 2026-10-27
updated: 2026-11-28
assignee: diego-kaliz
---

## Contexto

El equipo necesita un solo proyecto Mendix, versionado y separado por módulos, para que dos desarrolladores trabajen en paralelo sin mezclar cambios. Sin esta base, los sprints siguientes acumulan deuda técnica y conflictos de integración.

## Criterios de aceptación

- [ ] Proyecto Mendix creado con el nombre GCSEvents y la versión de Mendix acordada por el equipo.
- [ ] Módulos GCS_Common, GCS_Events, GCS_Tasks, GCS_Comms y GCS_Dashboard creados con carpetas de dominio, páginas y microflujos.
- [ ] El proyecto abre y ejecuta en local sin errores ni advertencias críticas.
- [ ] El repositorio incluye un README con los pasos para ejecutar la app en local.
- [ ] La estructura de módulos queda revisada por el otro desarrollador.

## Notas

El despliegue a test se cubre en GCSEVE-9. No se implementan funcionalidades en esta tarea.
