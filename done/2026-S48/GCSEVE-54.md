---
id: GCSEVE-54
title: Autenticación web (Login, Sign Up, sesiones y protección de rutas)
status: done
type: story
epic: EPIC-08
sprint: 2026-S48
points: 3
priority: 1
labels:
  - web
  - seguridad
blocked_by:
  - GCSEVE-53
created: 2026-11-28
updated: 2026-11-28
order: 270
assignee: agent-antigravity
---

## Context

Implementar registro (`Sign Up`), inicio de sesión (`Login`) y cierre de sesión (`Logout`) con diseño split-screen fiel a las pantallas de referencia en `references/`, contraseñas hasheadas con `crypto.scrypt` y sesiones en cookie `HttpOnly` persistidas en base de datos.

## Acceptance criteria

- [ ] Registro de usuario (`name`, `email`, `company`, `password`, `confirmPassword`) con validación y hash `scrypt`
- [ ] Inicio de sesión con verificación segura y creación de sesión en `sessions` + cookie `HttpOnly`
- [ ] Middleware `requireAuth` que protege las rutas internas y redirige a `/login`
- [ ] Pantallas `/login` y `/signup` con layout dividido (visual azul oceánico + formulario limpio)

## Delivery

- Commits: `784216e`, `a51f8a3`
- Summary: Login, Sign Up, sesiones HttpOnly y middleware requireAuth implementados
- Checks: cd app && pnpm build
