---
id: GCSEVE-60
title: Datos semilla (seed), pulido visual y validaciones UX
status: done
type: chore
epic: EPIC-08
sprint: 2026-S48
points: 2
priority: 2
labels:
  - web
  - ux
blocked_by:
  - GCSEVE-58
  - GCSEVE-59
created: 2026-11-28
updated: 2026-11-28
order: 330
assignee: agent-antigravity
---

## Context

Incorporar un seed idempotente con usuarios demo (Organizador, Staff y Miembro), eventos de muestra, tareas y mensajes iniciales, además de pulir detalles visuales, estados vacíos y responsividad.

## Acceptance criteria

- [ ] Script/función seed idempotente con cuentas demo documentadas y datos de prueba realistas
- [ ] Mensajes de error y confirmación claros en formularios y acciones HTMX
- [ ] Navegación responsiva y coherencia visual con la paleta de `references/`

## Delivery

- Commits: `a0f1f82`, `d35364f`
- Summary: Seed idempotente con cuentas demo y mejoras UX implementado
- Checks: cd app && pnpm build
