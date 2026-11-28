---
id: GCSEVE-52
title: Desplegar a producción y ejecutar el checklist de salida
status: todo
type: chore
epic: EPIC-07
sprint: 2027-S06
points: 3
labels:
  - entrega
blocked_by:
  - GCSEVE-50
  - GCSEVE-51
created: 2026-10-27
updated: 2026-10-27
order: 520
---

## Contexto

El último paso es poner el MVP en un ambiente real sin datos de prueba y con respaldo. Un despliegue sin checklist puede dejar correos sin configurar o roles abiertos.

## Criterios de aceptación

- [ ] Ambiente de producción creado con la configuración de correo y seguridad.
- [ ] Checklist de salida ejecutado: login, evento, registro público, correo, check-in, tareas, calendario y tablero.
- [ ] Datos semilla de producción limitados a clientes, regiones y usuarios reales; sin datos demo.
- [ ] Respaldo y plan de reversión documentados.
- [ ] Usuarios piloto reciben acceso y una capacitación de 30 minutos.
- [ ] La PO aprueba la salida a producción.
