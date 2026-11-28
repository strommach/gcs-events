---
id: GCSEVE-22
title: Publicar el formulario público de registro
status: todo
type: story
epic: EPIC-03
sprint: 2026-S49
points: 5
labels:
  - registro
blocked_by:
  - GCSEVE-13
  - GCSEVE-20
created: 2026-10-27
updated: 2026-10-27
order: 220
---

## Contexto

El enlace público es la forma principal de captar asistentes sin correos manuales. Debe funcionar sin cuenta, ser seguro y no exponer datos de otros registros.

## Criterios de aceptación

- [ ] Enlace público único por evento, accesible sin iniciar sesión.
- [ ] Formulario con nombre, apellidos, email, teléfono, empresa, cargo y país.
- [ ] Valida email, campos obligatorios y que el evento esté publicado y no cancelado.
- [ ] Al enviar, crea o reutiliza el asistente y crea el registro en estado Registrado.
- [ ] Si el email ya tiene un registro activo en el evento, muestra el código existente y no crea un duplicado.
- [ ] Muestra una confirmación con el código de registro.
- [ ] El rol Invitado solo puede ejecutar este flujo; no accede a listas ni datos de otros.
- [ ] Un enlace inválido o un evento cerrado muestra un mensaje claro y no un error técnico.

## Notas

El correo de confirmación llega en el sprint 5; en este sprint la confirmación es en pantalla. El control de aforo se aplica en GCSEVE-23.
