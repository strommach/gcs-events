---
id: GCSEVE-15
title: Listar, buscar y filtrar eventos
status: done
type: story
epic: EPIC-02
sprint: 2026-S47
points: 3
labels:
  - eventos
blocked_by:
  - GCSEVE-5
order: 120
created: 2026-10-27
updated: 2026-11-28
assignee: diego-kaliz
---

## Contexto

Con decenas de eventos por año, una lista plana no alcanza. Los organizadores necesitan encontrar rápido y ver solo lo que les corresponde.

## Criterios de aceptación

- [ ] Lista con nombre, fecha de inicio, tipo, modalidad, región, estado y organizador.
- [ ] Búsqueda por nombre de evento o cliente.
- [ ] Filtros por región, tipo, estado, cliente, organizador y rango de fechas.
- [ ] Orden por fecha de inicio ascendente por defecto.
- [ ] Paginación o carga incremental para más de 50 eventos.
- [ ] La lista solo muestra eventos permitidos por el rol.

## Notas

Los filtros se reutilizan en el calendario (GCSEVE-46).
