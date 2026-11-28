---
id: GCSEVE-14
title: Clonar un evento
status: backlog
type: story
epic: EPIC-02
points: 2
labels:
  - eventos
blocked_by:
  - GCSEVE-12
order: 110
created: 2026-10-27
updated: 2026-11-28
---

## Contexto

GCS repite eventos similares cada año o por cliente. Clonar evita volver a capturar datos y reduce errores de duplicidad.

## Criterios de aceptación

- [ ] Acción Clonar copia datos generales y configuración, pero no registros, asistentes ni notificaciones.
- [ ] El clon nace en Borrador con el nombre `Copia de <nombre original>`.
- [ ] Las fechas del clon se proponen 7 días después del original y son editables antes de guardar.
- [ ] El clon conserva cliente, región, organizador y tipo de evento.
- [ ] El evento original no se modifica.

## Notas

Si el tipo de evento tiene plantilla de tareas, se aplica al guardar el clon. La generación de tareas se implementa en GCSEVE-30.
