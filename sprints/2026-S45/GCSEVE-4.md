---
id: GCSEVE-4
title: Definir el manejo de fechas y zona horaria
status: todo
type: story
epic: EPIC-01
sprint: 2026-S45
points: 2
labels:
  - fundamentos
blocked_by:
  - GCSEVE-1
created: 2026-10-27
updated: 2026-10-27
order: 40
---

## Contexto

Mendix almacena fechas en UTC y la operación de GCS trabaja en una zona horaria local. Si esto se define tarde, los eventos y recordatorios aparecen con horas incorrectas.

## Criterios de aceptación

- [ ] La zona horaria por defecto del proyecto es America/Mexico_City.
- [ ] Las fechas de inicio y fin se almacenan como fecha y hora, no como texto.
- [ ] Existe un microflow reutilizable para formatear fechas en dd/MM/yyyy HH:mm.
- [ ] Las listas y formularios muestran la fecha en la zona horaria configurada.
- [ ] La decisión queda documentada en el plan del MVP.

## Notas

La conversión avanzada entre zonas horarias del asistente queda fuera del MVP. El evento muestra su zona horaria como referencia.
