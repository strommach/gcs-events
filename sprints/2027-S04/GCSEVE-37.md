---
id: GCSEVE-37
title: Configurar el envío de correo SMTP
status: todo
type: chore
epic: EPIC-05
sprint: 2027-S04
points: 3
labels:
  - comunicacion
blocked_by:
  - GCSEVE-10
created: 2026-10-27
updated: 2026-10-27
order: 370
---

## Contexto

El correo es la única comunicación automática del MVP. Si el envío falla en silencio, los asistentes no reciben confirmaciones y el equipo pierde confianza en la app.

## Criterios de aceptación

- [ ] Cuenta SMTP configurada en local y test mediante variables de entorno.
- [ ] Microflow reutilizable de envío con manejo de errores y un reintento simple.
- [ ] Correo de prueba enviado y recibido en Gmail y Outlook.
- [ ] Los errores se guardan en estado Fallido con el mensaje técnico.
- [ ] El remitente visible es GCS Eventos y la dirección es la acordada.
- [ ] Ninguna credencial queda en el repositorio.

## Notas

La decisión de módulo viene de GCSEVE-10. Si el proveedor limita el envío, se documenta el límite y el plan de contingencia.
