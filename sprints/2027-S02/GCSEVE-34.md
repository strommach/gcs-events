---
id: GCSEVE-34
title: Preparar datos demo y escenarios de demostración
status: todo
type: chore
epic: EPIC-07
sprint: 2027-S02
points: 2
labels:
  - entrega
blocked_by:
  - GCSEVE-26
  - GCSEVE-28
created: 2026-10-27
updated: 2026-10-27
order: 340
---

## Contexto

Las demos necesitan datos que representen la operación real: eventos llenos, listas de espera, tareas vencidas y eventos cancelados. Cargarlos a mano en cada demo es lento y propenso a error.

## Criterios de aceptación

- [ ] Datos demo con al menos 6 eventos en distintos estados, 20 asistentes y tareas variadas.
- [ ] Los escenarios cubren un evento presencial, uno virtual, uno lleno con lista de espera y uno cancelado.
- [ ] La carga se ejecuta con un microflow reproducible en local y test.
- [ ] El guion de demo de 10 minutos está escrito y revisado por la PO.
- [ ] Los datos demo se pueden eliminar sin afectar la configuración.

## Notas

Se actualizan en el sprint 6 si el alcance o los flujos cambian.
