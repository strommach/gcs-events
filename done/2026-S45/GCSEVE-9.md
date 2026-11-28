---
id: GCSEVE-9
title: Configurar repositorio, ramas y despliegue en test
status: done
type: chore
epic: EPIC-01
sprint: 2026-S45
points: 2
labels:
  - fundamentos
  - entrega
blocked_by:
  - GCSEVE-1
order: 60
created: 2026-10-27
updated: 2026-11-28
assignee: diego-kaliz
---

## Contexto

Sin un ambiente compartido y un flujo de ramas claro, las demos y las pruebas de aceptación dependen de la laptop de cada desarrollador.

## Criterios de aceptación

- [ ] Repositorio Git con ramas `main`, `sprint/<id>` y `task/<id>-<slug>`.
- [ ] main protegida y convención de commits documentada.
- [ ] Proceso de despliegue a test documentado y ejecutado al menos una vez.
- [ ] La app vacía es accesible en test para todo el equipo.
- [ ] Variables de entorno separadas para local y test; ninguna credencial en el repositorio.

## Notas

El despliegue a producción se cubre en GCSEVE-52.
