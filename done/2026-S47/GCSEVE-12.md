---
id: GCSEVE-12
title: Crear y editar eventos
status: done
type: story
epic: EPIC-02
sprint: 2026-S47
points: 5
labels:
  - eventos
blocked_by:
  - GCSEVE-3
  - GCSEVE-5
order: 90
created: 2026-10-27
updated: 2026-11-28
assignee: diego-kaliz
---

## Contexto

Crear un evento es la primera acción real del producto. El formulario debe capturar todo lo necesario para publicar y operar el evento, sin obligar a completar datos que se usan después.

## Criterios de aceptación

- [ ] Formulario con nombre, descripción, tipo, modalidad, fecha de inicio, fecha de fin, zona horaria, ubicación, enlace virtual, aforo, cliente, región, organizador y presupuesto.
- [ ] Nombre, tipo, fechas, modalidad, región y organizador son obligatorios.
- [ ] Si la modalidad es virtual, el enlace es obligatorio; si es presencial o híbrida, la ubicación es obligatoria.
- [ ] La zona horaria se propone desde la región seleccionada y es editable.
- [ ] La fecha de fin debe ser posterior a la fecha de inicio.
- [ ] El aforo debe ser mayor que cero y el presupuesto no puede ser negativo.
- [ ] El evento se guarda en estado Borrador y se puede editar después.

## Notas

Las validaciones de solape se agregan en GCSEVE-16. La publicación se controla en GCSEVE-13.
