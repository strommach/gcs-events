---
id: 2026-S47
name: Sprint 2 — Eventos
state: closed
goal: Permitir crear, publicar y consultar eventos con validaciones y acceso por organizador.
start: 2026-11-16
end: 2026-11-27
capacity: 23
wip_soft: 4
wip_hard: 6
---

## Foco

Ciclo de vida del evento: alta, edición, clonación, publicación, cancelación, búsqueda, detalle y validaciones de solape. También se aplica la seguridad por organizador.

## Entregable demostrable

- Un organizador crea un evento, lo publica y ve su enlace público.
- El sistema bloquea un solape de organizador o de ubicación.
- El evento se puede clonar y buscar con filtros.
- Un organizador no puede abrir eventos de otro.

## Riesgos y dependencias

- El registro público se construye en el sprint 3; aquí solo se genera el enlace.
- La validación de ubicación usa texto, no una entidad Sala.
- La seguridad por organizador debe probarse con dos usuarios distintos.

## Retro

- Se validaron las pantallas de Eventos y Tareas en Mendix (capturas guardadas en `references/`).
- Al evaluar la velocidad de entrega para miembros, roles por evento y chat interno, el equipo acordó migrar la implementación a **HonoJS + HTMX + VanillaJS + CSS + Turso libSQL** en el Sprint 3 (`2026-S48`), conservando la misma estética y simplicidad.
