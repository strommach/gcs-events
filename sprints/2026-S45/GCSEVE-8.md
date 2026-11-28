---
id: GCSEVE-8
title: Cargar datos semilla y configuración regional
status: todo
type: chore
epic: EPIC-01
sprint: 2026-S45
points: 2
labels:
  - fundamentos
blocked_by:
  - GCSEVE-3
  - GCSEVE-5
created: 2026-10-27
updated: 2026-10-27
order: 80
---

## Contexto

El equipo necesita datos reproducibles para desarrollar y demostrar sin depender de información real. Los datos semilla también permiten probar roles y filtros.

## Criterios de aceptación

- [ ] Datos semilla con 3 regiones, 3 clientes y 3 usuarios de prueba, uno por rol operativo.
- [ ] La carga se ejecuta con un microflow o script reproducible en local y test.
- [ ] El formato de fecha es dd/MM/yyyy y la moneda es MXN.
- [ ] Los datos semilla se pueden eliminar sin afectar la configuración ni los usuarios.
- [ ] No se usan nombres, correos ni datos de clientes reales.

## Notas

Los datos de eventos y asistentes se agregan en GCSEVE-34, cuando el flujo ya existe.
