---
id: GCSEVE-45
title: Construir el calendario mensual, semanal y de agenda
status: todo
type: story
epic: EPIC-06
sprint: 2027-S06
points: 5
labels:
  - calendario
blocked_by:
  - GCSEVE-13
  - GCSEVE-17
created: 2026-10-27
updated: 2026-10-27
order: 450
---

## Contexto

El calendario es la vista que reemplaza la hoja de cálculo compartida. Debe mostrar la agenda real sin obligar a recordar filtros ni códigos de color.

## Criterios de aceptación

- [ ] Vistas mensual, semanal y de agenda con navegación anterior, siguiente y hoy.
- [ ] Cada evento muestra nombre, hora, tipo y estado con color.
- [ ] Al hacer clic en un evento se abre el detalle permitido por el rol.
- [ ] Solo muestra eventos publicados, en curso o finalizados; no muestra borradores de otros.
- [ ] Funciona en laptop y tableta sin desbordes.
- [ ] La vista por defecto es mensual.

## Notas

El calendario no sincroniza con Outlook ni Google en el MVP; solo lee los eventos de la app.
