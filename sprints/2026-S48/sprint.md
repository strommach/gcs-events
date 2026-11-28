---
id: 2026-S48
name: Sprint 3 — MVP Web (Hono + HTMX + Turso)
state: active
goal: Entregar una aplicación web funcional y simplificada con autenticación, eventos, directorio público de eventos, miembros, tareas asignadas y chat por evento sobre Turso libSQL.
start: 2026-11-28
end: 2026-12-11
capacity: 24
wip_soft: 3
wip_hard: 5
---

## Foco

Tras validar el modelo simplificado y la interfaz en Mendix durante los Sprints 1 y 2, el equipo migra la ejecución a un stack web ligero (HonoJS + HTMX + VanillaJS + CSS + `@libsql/client` sobre Turso) dentro de `app/`.

## Entregable demostrable

- Login y Sign Up con sesiones seguras y estética fiel a las pantallas de referencia.
- CRUD completo de eventos y directorio de eventos `Published` donde cualquier usuario puede unirse como `Member`.
- Detalle de evento con gestión de miembros (`Organizer`, `Staff`, `Member`), tareas asignadas y chat básico (grupal y directo a Organizador/Staff).
- Base de datos operativa en Turso cloud (con respaldo local SQLite para desarrollo).
