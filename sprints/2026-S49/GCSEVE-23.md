---
id: GCSEVE-23
title: Controlar aforo y lista de espera
status: todo
type: story
epic: EPIC-03
sprint: 2026-S49
points: 5
labels:
  - registro
blocked_by:
  - GCSEVE-20
  - GCSEVE-21
created: 2026-10-27
updated: 2026-10-27
order: 230
---

## Contexto

El aforo es una regla de negocio, no una validación de formulario. Debe funcionar igual en el registro público, en el alta interna y en la promoción manual.

## Criterios de aceptación

- [ ] Plazas disponibles = aforo máximo menos registros en estado Registrado, Confirmado o Asistió.
- [ ] Si no hay plazas, el nuevo registro entra en Lista de espera.
- [ ] Al cancelar un registro en estado Registrado o Confirmado, el primero en lista de espera pasa automáticamente a Registrado.
- [ ] No se puede confirmar un registro si no hay plaza disponible.
- [ ] El organizador puede promover manualmente de lista de espera solo si hay plaza.
- [ ] El detalle del evento muestra ocupación, plazas disponibles y tamaño de la lista de espera.

## Notas

La regla se valida en un microflow before commit y se prueba con dos registros simultáneos para evitar sobreventa.
