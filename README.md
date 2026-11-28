# GCSEvents

MVP para centralizar la gestión de eventos corporativos de GCS. La aplicación se construye en Mendix y el trabajo se planifica en este repositorio con scrumit.

## Documentación

- [Plan del MVP](docs/PLAN-MVP.md): alcance, modelo de datos, reglas de negocio, sprints, riesgos y criterios de aceptación.
- [Arquitectura de la aplicación](docs/ARQUITECTURA.md): componentes, estructura de la base de datos, escalabilidad, mejores prácticas y diagramas Mermaid.
- [Cronograma y plan de recursos](docs/CRONOGRAMA.md): horas por tarea, responsables, herramientas, dependencias, Gantt y avance esperado.
- [Avance del proyecto](AvanceProyecto.MA.md): documento de conceptualización y diseño de la Fase 1.

## Prototipo de referencia

- [demo/](demo/README.md): wireframe navegable de alta fidelidad con datos ficticios. Sirve como referencia visual y funcional para construir el MVP en Mendix.
- Incluye consola interna, formulario público, check-in, tareas, calendario, tablero, comunicación y administración.
- Para ejecutarlo: `cd demo && pnpm install && pnpm dev`.

## Tablero

- `epics/`: 7 epics del MVP.
- `sprints/`: 6 sprints con 52 elementos de trabajo.
- Formato y reglas: `.scrumit/AGENTS.md`.

**Estado:** 157 puntos planificados. Los seis sprints están en `planned`; `2026-S45` se activa el 2 de noviembre de 2026.

## Comandos útiles

```sh
scrumit board            # ver el tablero
scrumit board --ready    # ver tareas listas para tomar
scrumit validate         # validar los artefactos
```
