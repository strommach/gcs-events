---
id: GCSEVE-16
title: Validar solapes de organizador y ubicación
status: todo
type: story
epic: EPIC-02
sprint: 2026-S47
points: 3
labels:
  - eventos
blocked_by:
  - GCSEVE-12
created: 2026-10-27
updated: 2026-10-27
order: 160
---

## Contexto

El principal error actual es agendar dos eventos en el mismo horario con el mismo organizador o en la misma ubicación. La validación debe ocurrir antes de publicar, no después.

## Criterios de aceptación

- [ ] Al guardar o publicar, se detectan eventos activos del mismo organizador con fechas solapadas.
- [ ] Se detectan eventos en la misma ubicación, comparando el texto sin distinción de mayúsculas ni espacios extra, con fechas solapadas.
- [ ] El sistema muestra los eventos en conflicto y bloquea la publicación.
- [ ] Un evento cancelado o finalizado no genera conflicto.
- [ ] La validación se ejecuta en un microflow before commit y tiene al menos una prueba automatizada o manual documentada.

## Notas

El MVP no tiene entidad Sala; la ubicación es un texto. La validación por sala física queda en el backlog post-MVP.
