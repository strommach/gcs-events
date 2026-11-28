---
id: GCSEVE-61
title: Verificación integral (Turso cloud / SQLite local) y guía de ejecución
status: done
type: chore
epic: EPIC-08
sprint: 2026-S48
points: 2
priority: 2
labels:
  - web
  - calidad
blocked_by:
  - GCSEVE-60
created: 2026-11-28
updated: 2026-11-28
order: 340
assignee: agent-antigravity
---

## Context

Validar el flujo completo de extremo a extremo (build TypeScript, pruebas HTTP de auth, eventos, explorar/unirse, miembros, tareas y chat), comprobar la conexión a Turso cloud y documentar cómo ejecutar el proyecto en `app/README.md`.

## Acceptance criteria

- [ ] `pnpm build` compila sin errores de TypeScript (`strict: true`)
- [ ] Flujo completo probado contra la base de datos (signup, login, crear evento, publicar, unirse como miembro, promover a staff, asignar/completar tarea, enviar mensajes en chat)
- [ ] `app/.env.example` y `app/README.md` actualizados con instrucciones claras de ejecución local y con Turso

## Delivery

- Commits: `4ab635f`, `38a2a45`
- Summary: Build, smoke tests E2E y conexión/seed contra Turso cloud verificados
- Checks: cd app && pnpm build, tsx src/smoke-test.ts, pnpm seed
