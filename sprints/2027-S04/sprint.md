---
id: 2027-S04
name: Sprint 5 — Comunicación
state: planned
goal: Automatizar la comunicación con asistentes y responsables mediante correos y recordatorios.
start: 2027-01-25
end: 2027-02-05
capacity: 27
wip_soft: 4
wip_hard: 6
---

## Foco

Comunicación automática: plantillas, configuración SMTP, confirmaciones, recordatorios de 7 días y 24 horas, cambios, cancelaciones, asignación y vencimiento de tareas, historial y reenvío.

## Entregable demostrable

- Un registro recibe confirmación o aviso de lista de espera.
- Un evento de prueba recibe recordatorios en las ventanas definidas.
- Un cambio de fecha o una cancelación notifica a los registros activos.
- Una tarea asignada o vencida genera correo al responsable.
- El organizador consulta el historial y reenvía un fallo.

## Riesgos y dependencias

- La entregabilidad del correo depende del proveedor; se prueba Gmail y Outlook.
- Los scheduled events deben ser idempotentes para no duplicar envíos.
- Las plantillas deben existir antes de activar los disparadores.
