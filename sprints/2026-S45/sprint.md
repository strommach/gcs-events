---
id: 2026-S45
name: Sprint 1 — Fundamentos
state: closed
goal: Dejar lista la base Mendix con el modelo de datos, la seguridad y la navegación para construir el resto del MVP.
start: 2026-11-02
end: 2026-11-13
capacity: 27
wip_soft: 4
wip_hard: 6
---

## Foco

Proyecto Mendix, modelo de datos inicial, roles, layout, catálogos de clientes y regiones, y despliegue en test. Es la base que desbloquea todos los demás sprints.

## Entregable demostrable

- Aplicación desplegada en test con login por rol y navegación principal en español.
- CRUD de clientes y regiones con datos semilla.
- Modelo de cliente, región, evento y usuario validado.
- Decisión documentada sobre el módulo de correo y el widget de QR.

## Riesgos y dependencias

- La licencia y el ambiente de Mendix deben estar disponibles al inicio.
- Un cambio tardío al modelo de datos impacta los sprints 2 y 3; se revisa al cierre.
- El despliegue a test es requisito para las demos de los sprints siguientes.

## Retro

- Se completó el proyecto base en Mendix, el modelo de dominio simplificado (`User`, `Event`, `EventMember`, `EventRegistration`, `Task`, `Message`), login/signup y layout principal.
- Se decidió retirar del alcance inmediato catálogos secundarios (clientes, regiones), QR y correo SMTP para priorizar el flujo operativo esencial.
