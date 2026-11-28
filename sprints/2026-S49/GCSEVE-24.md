---
id: GCSEVE-24
title: Generar código QR y registrar check-in
status: todo
type: story
epic: EPIC-03
sprint: 2026-S49
points: 5
labels:
  - registro
blocked_by:
  - GCSEVE-23
created: 2026-10-27
updated: 2026-10-27
order: 240
---

## Contexto

El check-in debe ser rápido el día del evento. El código QR evita buscar nombres en una lista, y el ingreso manual es el respaldo cuando la cámara o el escaneo no funcionan.

## Criterios de aceptación

- [ ] Cada registro activo (Registrado o Confirmado) tiene un código QR único y muestra el QR con el código.
- [ ] Pantalla de check-in por evento con búsqueda por nombre, email o código.
- [ ] El check-in manual cambia el estado a Asistió, marca check-in y guarda la fecha.
- [ ] Si el widget de escaneo está disponible, se puede escanear el QR; si no, se ingresa el código.
- [ ] Un registro ya marcado muestra la hora y no se duplica.
- [ ] Solo el Organizador y el Administrador acceden a la pantalla de check-in.

## Notas

La decisión del widget viene de GCSEVE-10. El escaneo desde cámara es deseable; el código manual es obligatorio para el MVP.
