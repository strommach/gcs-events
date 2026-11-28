---
id: GCSEVE-44
title: Pruebas de aceptación de notificaciones
status: todo
type: chore
epic: EPIC-07
sprint: 2027-S04
points: 2
labels:
  - entrega
blocked_by:
  - GCSEVE-38
  - GCSEVE-39
  - GCSEVE-40
  - GCSEVE-41
  - GCSEVE-42
  - GCSEVE-43
created: 2026-10-27
updated: 2026-10-27
order: 440
---

## Contexto

Las notificaciones son difíciles de probar porque dependen de fechas, estados y un proveedor externo. Necesitamos una validación explícita antes del sprint de calendario.

## Criterios de aceptación

- [ ] Casos de confirmación, lista de espera, recordatorio de 7 días y 24 horas, cambio, cancelación, asignación y vencimiento ejecutados.
- [ ] Se verifica que no hay envíos duplicados al repetir el scheduled event.
- [ ] Correos revisados en Gmail y Outlook, incluida la carpeta de spam.
- [ ] Defectos críticos corregidos y PO acepta el incremento.
- [ ] Los límites del proveedor de correo quedan documentados.
