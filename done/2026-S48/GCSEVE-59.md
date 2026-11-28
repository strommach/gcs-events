---
id: GCSEVE-59
title: Chat básico por Evento (canal grupal + directo a Organizador/Staff)
status: done
type: story
epic: EPIC-08
sprint: 2026-S48
points: 3
priority: 1
labels:
  - web
  - chat
blocked_by:
  - GCSEVE-57
created: 2026-11-28
updated: 2026-11-28
order: 320
assignee: agent-antigravity
---

## Context

Agregar un chat ligero dentro de cada evento para que los miembros se comuniquen entre sí en un canal grupal del evento o envíen mensajes directos al organizador o a un miembro del staff.

## Acceptance criteria

- [ ] Sección de chat en `/events/:id` accesible para miembros del evento (`organizer`, `staff`, `member`)
- [ ] Soporte de canal grupal del evento (`recipient_id IS NULL`) y mensajes directos a organizador/staff (`recipient_id = user.id`)
- [ ] Envío de mensajes con `hx-post` y refresco automático ligero con polling HTMX (`every 5s`)
- [ ] Mensajes directos visibles únicamente para el remitente y el destinatario

## Delivery

- Commits: `e4b3c90`, `0f5ee6a`
- Summary: Chat básico por evento (grupal + directo a Organizador/Staff con HTMX) implementado
- Checks: cd app && pnpm build
