---
id: GCSEVE-56
title: Directorio de Eventos Publicados y flujo de unión como Miembro
status: done
type: story
epic: EPIC-08
sprint: 2026-S48
points: 2
priority: 1
labels:
  - web
  - eventos
  - miembros
blocked_by:
  - GCSEVE-55
created: 2026-11-28
updated: 2026-11-28
order: 290
assignee: agent-antigravity
---

## Context

Ofrecer una página sencilla (`/explore`) que muestre los eventos con estatus `Published` disponibles para que cualquier usuario autenticado pueda unirse con un clic como `Member` (y salir del evento si no es organizador), pudiendo luego ser promovido a `Staff` por el organizador.

## Acceptance criteria

- [ ] Vista `/explore` listando únicamente eventos en estado `Published` con conteo de miembros y fechas
- [ ] Botón HTMX "Unirme al evento" que inserta al usuario actual como `member` en `event_members`
- [ ] Indicador visual si el usuario ya pertenece al evento con acceso directo al detalle
- [ ] Posibilidad de salir del evento para miembros no organizadores

## Delivery

- Commits: `4b938e4`, `92ed5c9`
- Summary: Directorio /explore de eventos publicados con unión/salida HTMX implementado
- Checks: cd app && pnpm build
