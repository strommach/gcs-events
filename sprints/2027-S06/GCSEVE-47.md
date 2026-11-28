---
id: GCSEVE-47
title: Unificar el manejo de zonas horarias
status: todo
type: story
epic: EPIC-06
sprint: 2027-S06
points: 2
labels:
  - calendario
blocked_by:
  - GCSEVE-4
  - GCSEVE-45
created: 2026-10-27
updated: 2026-10-27
order: 470
---

## Contexto

Mendix guarda fechas en UTC y GCS opera en varias regiones. El MVP no necesita conversión automática para cada asistente, pero sí mostrar la hora correcta del evento.

## Criterios de aceptación

- [ ] Todas las fechas se almacenan en UTC y se muestran en la zona horaria de la región del evento.
- [ ] La zona horaria se muestra junto a la fecha en el detalle y en el calendario.
- [ ] Un evento virtual muestra su zona horaria y su enlace.
- [ ] La configuración por defecto es America/Mexico_City.
- [ ] Las pruebas cubren al menos un evento de otra región.

## Notas

La conversión automática a la zona horaria del asistente queda fuera del MVP. Se documenta como limitación.
