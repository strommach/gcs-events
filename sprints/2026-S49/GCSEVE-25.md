---
id: GCSEVE-25
title: Exportar el listado de asistentes
status: todo
type: story
epic: EPIC-03
sprint: 2026-S49
points: 2
labels:
  - registro
blocked_by:
  - GCSEVE-20
created: 2026-10-27
updated: 2026-10-27
order: 250
---

## Contexto

El equipo necesita listas para logística, acreditación y seguimiento posterior. La exportación evita copiar datos a mano y mantiene el formato para Excel.

## Criterios de aceptación

- [ ] Exportación CSV o Excel con nombre, email, empresa, estado, check-in y fecha de registro.
- [ ] La exportación respeta los filtros aplicados en la lista.
- [ ] El archivo incluye encabezados en español y codificación UTF-8.
- [ ] Solo se exportan registros del evento y del rol permitido.
- [ ] El archivo se descarga con el nombre `<evento>-asistentes-YYYYMMDD.csv`.

## Notas

Si el módulo de Excel no está disponible, CSV es suficiente para el MVP.
