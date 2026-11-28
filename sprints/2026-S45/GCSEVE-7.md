---
id: GCSEVE-7
title: Administrar regiones
status: todo
type: story
epic: EPIC-01
sprint: 2026-S45
points: 2
labels:
  - fundamentos
blocked_by:
  - GCSEVE-3
  - GCSEVE-5
created: 2026-10-27
updated: 2026-10-27
order: 70
---

## Contexto

GCS opera en varias regiones y cada una tiene una zona horaria por defecto. El catálogo permite filtrar eventos y mantener consistencia de fechas.

## Criterios de aceptación

- [ ] Lista de regiones con Nombre y ZonaHorariaPorDefecto.
- [ ] Alta y edición con nombre obligatorio y único.
- [ ] No se puede eliminar una región con eventos asociados.
- [ ] Solo el Administrador gestiona regiones.
- [ ] Existe una región inicial para GCS con America/Mexico_City.

## Notas

Las regiones se usan en el calendario, el tablero y la seguridad por organizador.
