---
id: GCSEVE-20
title: Modelar asistentes y registros
status: todo
type: story
epic: EPIC-03
sprint: 2026-S49
points: 3
labels:
  - registro
blocked_by:
  - GCSEVE-3
created: 2026-10-27
updated: 2026-10-27
order: 200
---

## Contexto

El registro es la entidad que une evento y asistente y guarda el estado de la participación. Sin un modelo claro, el aforo, la lista de espera y el check-in se vuelven difíciles de mantener.

## Criterios de aceptación

- [ ] Entidad Asistente con nombre, apellidos, email, teléfono, empresa, cargo, país e idioma.
- [ ] Entidad Registro con fecha de registro, estado, código QR, check-in, fecha de check-in y observaciones.
- [ ] Relaciones Evento 1:N Registro y Asistente 1:N Registro.
- [ ] Un asistente no puede tener dos registros en el mismo evento; el email es único por evento.
- [ ] Enumeración EstadoRegistro con Invitado, Registrado, Confirmado, Lista de espera, Asistió, No asistió y Cancelado.
- [ ] Índices por email y por evento para búsquedas y validaciones.

## Notas

La entidad Registro es la asociación N:M entre Evento y Asistente. No se crea una relación N:M directa.
