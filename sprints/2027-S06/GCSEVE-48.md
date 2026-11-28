---
id: GCSEVE-48
title: Construir el tablero de indicadores
status: todo
type: story
epic: EPIC-06
sprint: 2027-S06
points: 5
labels:
  - calendario
blocked_by:
  - GCSEVE-23
  - GCSEVE-32
created: 2026-10-27
updated: 2026-10-27
order: 480
---

## Contexto

Los responsables necesitan una vista de salud de la operación: cuántos eventos hay, cuántos asistentes se registran, cuántos asisten y cuántas tareas están vencidas.

## Criterios de aceptación

- [ ] KPIs de eventos por estado, inscritos, asistentes, tasa de asistencia y tareas pendientes y vencidas.
- [ ] Filtros por región y rango de fechas.
- [ ] Gráficas de eventos por tipo y asistencia por evento.
- [ ] Cada tarjeta enlaza a la lista filtrada correspondiente.
- [ ] El tablero respeta permisos: el Organizador ve sus eventos.
- [ ] Carga en menos de 3 segundos con los datos demo.

## Notas

Los KPIs se calculan en microflows; no se almacenan totales para evitar datos inconsistentes.
