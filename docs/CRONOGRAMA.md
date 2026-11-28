# Cronograma y Plan de Recursos — GCSEvents

- **Proyecto:** GCSEvents
- **Versión:** 1.0
- **Fecha de línea base:** 27 de octubre de 2026
- **Horizonte:** 3 de noviembre de 2026 – 19 de febrero de 2027
- **Relacionados:** [`docs/PLAN-MVP.md`](PLAN-MVP.md), [`docs/ARQUITECTURA.md`](ARQUITECTURA.md) y el tablero de `sprints/`.

> Este documento convierte las 52 tarjetas del tablero en un cronograma con horas, responsables, fechas, dependencias y avance esperado. Los bloques ` ```mermaid ` se pueden copiar en [Mermaid Live Editor](https://mermaid.live).

---

## 1. Respuesta directa: ¿ya tenemos el plan que se requiere?

**Sí, con este documento el plan queda completo para el requisito planteado.** Antes ya existían las tareas, los roles, las herramientas y las dependencias en el tablero, pero faltaba consolidar la estimación de tiempo por tarea, la capacidad por persona, la ruta crítica y la curva de avance. Eso es exactamente lo que agrega este cronograma.

| Requisito | Evidencia | Estado |
| --- | --- | --- |
| Tareas detalladas | 52 tarjetas con criterios de aceptación y 6 sprints | Completo |
| Tiempo estimado | 689 horas de esfuerzo, 57 días hábiles y ventanas por tarea | Completo |
| Personal | 4 personas, dedicación, responsables y apoyos por tarea | Completo |
| Herramientas | Mendix, Git, SMTP, QR, CSV, Mermaid y ambientes | Completo |
| Dependencias | `blocked_by` en el tablero, tabla por tarea y ruta crítica | Completo |
| Progreso esperado | Hitos, curva S, burndown y avance por sprint | Completo |
| Riesgos y contingencia | Matriz de riesgos y recortes permitidos | Completo |
| Aprobación formal | Pendiente de validar con el equipo y GCS | Pendiente |

**Conclusión:** el plan ya está elaborado. Lo que falta no es contenido, sino **validación con el equipo** y confirmación de recursos externos: licencia/ambiente de Mendix, cuenta SMTP y disponibilidad de usuarios para UAT. Sin esas confirmaciones, el cronograma es una línea base realista, no un compromiso definitivo.

---

## 2. Supuestos de planificación

- Jornada de **8 horas**, 5 días por semana.
- **2 desarrolladores al 100 %**: Diego Kaliz y Orlando Daniel.
- **Product Owner al 20 %** y **Scrum Master al 30 %**, además de las ceremonias.
- Se descuenta **10 % de capacidad** por planning, daily, review, retrospectiva y coordinación.
- Se respetan los feriados indicados en la sección 3.2; los sprints conservan su ventana, pero el trabajo efectivo inicia el siguiente día hábil.
- **No se planifica trabajo** durante el receso del 12 de diciembre de 2026 al 8 de enero de 2027.
- Las horas son **esfuerzo**, no duración calendario. Dos tareas pueden ejecutarse en paralelo por personas distintas.
- El avance se mide por **puntos aceptados** (`done`), no por horas consumidas. Las horas sirven para controlar capacidad y costo de esfuerzo.
- Se reserva un **colchón global de 204.8 horas (25 %)** para defectos, aprendizaje de Mendix, revisiones e imprevistos.
- La estimación se recalibra al cierre del sprint 1 con la velocidad real.

---

## 3. Calendario y capacidad

### 3.1 Ventanas de sprint

| Sprint | Ventana | Días hábiles | Puntos | Horas |
| --- | --- | ---: | ---: | ---: |
| 2026-S45 | 02/11/26 – 13/11/26 | 9 | 27 | 110 |
| 2026-S47 | 16/11/26 – 27/11/26 | 9 | 23 | 105 |
| 2026-S49 | 30/11/26 – 11/12/26 | 10 | 27 | 114 |
| 2027-S02 | 11/01/27 – 22/01/27 | 10 | 25 | 112 |
| 2027-S04 | 25/01/27 – 05/02/27 | 9 | 27 | 120 |
| 2027-S06 | 08/02/27 – 19/02/27 | 10 | 28 | 128 |
| **Total** | **03/11/26 – 19/02/27** | **57** | **157** | **689** |

La capacidad de desarrollo y el colchón por sprint se detallan en la sección 3.3. La lectura práctica es: **616 h de desarrollo planificadas contra 820.8 h disponibles**.

### 3.2 Feriados y ajustes

| Fecha | Efecto | Ajuste |
| --- | --- | --- |
| 2026-11-02 | Día de Muertos (asumido como feriado de empresa) | S1 inicia el 03/11; planning el martes 03/11 |
| 2026-11-16 | Día de la Revolución | S2 inicia el 17/11; planning el martes 17/11 |
| 2026-12-25 | Navidad | Dentro del receso |
| 2027-01-01 | Año Nuevo | Dentro del receso |
| 2027-02-01 | Día de la Constitución | S5 pierde un día; capacidad ajustada a 9 días |

Si GCS trabaja alguno de estos feriados, se agregan 8 horas por desarrollador y las tareas pueden adelantarse. Si se agrega otro feriado, se descuenta del colchón del sprint correspondiente.

### 3.3 Capacidad por sprint

| Sprint | Ventana efectiva | Días hábiles | Pts | Horas dev | Horas PO/SM | Capacidad dev | Colchón |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2026-S45 | 02/11/26 – 13/11/26 | 9 | 27 | 103 | 7 | 129.6 | 26.6 |
| 2026-S47 | 16/11/26 – 27/11/26 | 9 | 23 | 97 | 8 | 129.6 | 32.6 |
| 2026-S49 | 30/11/26 – 11/12/26 | 10 | 27 | 106 | 8 | 144.0 | 38.0 |
| 2027-S02 | 11/01/27 – 22/01/27 | 10 | 25 | 104 | 8 | 144.0 | 40.0 |
| 2027-S04 | 25/01/27 – 05/02/27 | 9 | 27 | 110 | 10 | 129.6 | 19.6 |
| 2027-S06 | 08/02/27 – 19/02/27 | 10 | 28 | 96 | 32 | 144.0 | 48.0 |
| **Total** | **03/11/26 – 19/02/27** | **57** | **157** | **616** | **73** | **820.8** | **204.8** |

**Lectura:** los sprints 1, 2 y 5 tienen 9 días hábiles por feriados. El sprint 5 es el de menor colchón (19.6 h) y depende de SMTP; por eso se marca como riesgo alto en la sección 9.

---

## 4. Recursos necesarios

### 4.1 Equipo y dedicación

| Persona | Rol | Dedicación | Capacidad neta | Horas asignadas | Uso |
| --- | --- | ---: | ---: | ---: | ---: |
| Mariana Danae | Product Owner | 20 % | 91 h | 44 h | 48 % |
| Mariana Angie | Scrum Master | 30 % | 137 h | 29 h | 21 % |
| Diego Kaliz | Development Team | 100 % | 410 h | 315 h | 77 % |
| Orlando Daniel | Development Team | 100 % | 410 h | 301 h | 73 % |

La capacidad neta de los desarrolladores ya descuenta el 10 % de ceremonias y coordinación. La PO y la SM conservan el resto de su tiempo para stakeholders, refinamiento, impedimentos y seguimiento.

La asignación de la columna **Responsable** es una **propuesta de capacidad** basada en especialización y balance de carga. Se confirma en el planning de cada sprint y se refleja en el tablero; no es una asignación irreversible.

### 4.2 Responsabilidades (RACI simplificado)

| Actividad | PO | SM | Diego | Orlando |
| --- | --- | --- | --- | --- |
| Alcance y priorización | A/R | C | C | C |
| Arquitectura y modelo de datos | A | C | R | C |
| Desarrollo de eventos y registro | A | C | R | R |
| Desarrollo de tareas y calendario | A | C | C | R |
| Notificaciones y SMTP | A | C | R | C |
| Pruebas y calidad | A | R | C | C |
| UAT y aceptación | A/R | C | C | C |
| Despliegue y soporte | A | C | R | R |

**A:** aprueba, **R:** responsable principal, **C:** consultado.

### 4.3 Herramientas y ambientes

| Recurso | Uso | Disponibilidad / costo |
| --- | --- | --- |
| Mendix Studio Pro + runtime | Construcción y ejecución de la app | Licencia provista por GCS; confirmar antes del 03/11 |
| Mendix Cloud / ambiente test | Demos, QA y UAT | Incluido en la licencia; confirmar |
| Git + scrumit | Versionado y tablero | Disponible en el repositorio |
| Cuenta SMTP | Confirmaciones, recordatorios y avisos | A confirmar con GCS; probar en S1/S5 |
| Widget QR | Generación y escaneo de códigos | Marketplace; validar en el spike de S1 |
| Exportación CSV/Excel | Listados de asistentes | Módulo estándar o microflow propio |
| Navegador y dispositivos | Pruebas en laptop y tableta | Equipo del team |
| Mermaid Live Editor | Generación de diagramas | Gratuito |
| Monitoreo y respaldos | Operación en producción | Incluido en Mendix Cloud; confirmar política |

**Costos:** este plan no incluye un presupuesto monetario. Las licencias y el SMTP los provee GCS; si se requiere un proveedor de correo transaccional, se cotiza aparte antes del sprint 5.

### 4.4 Criterio de estimación

- Las historias de 2 puntos se estiman entre **7 y 12 horas**.
- Las de 3 puntos, entre **12 y 16 horas**.
- Las de 5 puntos, entre **18 y 26 horas**.
- Las tareas de QA, UAT, manual y despliegue se estiman por esfuerzo real, no por la fórmula de puntos.
- El promedio resultante es **4.4 horas por punto** (689 h / 157 pts), coherente con un equipo de dos personas en Mendix.
- Las estimaciones incluyen análisis, implementación, prueba local y corrección menor; no incluyen espera por terceros.

---

## 5. Cronograma detallado por sprint

Las fechas son **ventanas de trabajo**; la asignación día a día se ajusta en el planning. La columna **Depende de** reproduce el `blocked_by` del tablero. Los totales por sprint incluyen horas de desarrollo, QA, PO y SM.

### 5.1 Sprint 1 — Fundamentos (2026-S45)

| ID | Tarea | Pts | Horas | Inicio | Fin | Responsable | Apoyo | Depende de |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- |
| GCSEVE-1 | Crear el proyecto Mendix y la estructura de módulos | 2 | 8 | 03/11/26 | 03/11/26 | Diego Kaliz | — | — |
| GCSEVE-2 | Configurar roles y seguridad base | 3 | 12 | 04/11/26 | 05/11/26 | Orlando Daniel | Diego Kaliz | GCSEVE-1 |
| GCSEVE-3 | Modelar las entidades de cliente, región, evento y usuario | 5 | 24 | 04/11/26 | 06/11/26 | Diego Kaliz | Orlando Daniel | GCSEVE-1 |
| GCSEVE-4 | Definir el manejo de fechas y zona horaria | 2 | 8 | 05/11/26 | 06/11/26 | Orlando Daniel | — | GCSEVE-1 |
| GCSEVE-5 | Construir el layout y la navegación principal | 3 | 14 | 06/11/26 | 09/11/26 | Orlando Daniel | — | GCSEVE-1, GCSEVE-2 |
| GCSEVE-6 | Administrar clientes | 2 | 7 | 10/11/26 | 10/11/26 | Orlando Daniel | — | GCSEVE-3, GCSEVE-5 |
| GCSEVE-7 | Administrar regiones | 2 | 7 | 10/11/26 | 11/11/26 | Orlando Daniel | — | GCSEVE-3, GCSEVE-5 |
| GCSEVE-8 | Cargar datos semilla y configuración regional | 2 | 7 | 11/11/26 | 11/11/26 | Orlando Daniel | — | GCSEVE-3, GCSEVE-5 |
| GCSEVE-9 | Configurar repositorio, ramas y despliegue en test | 2 | 9 | 09/11/26 | 10/11/26 | Diego Kaliz | — | GCSEVE-1 |
| GCSEVE-10 | Evaluar los módulos de correo y QR en Mendix | 2 | 7 | 12/11/26 | 12/11/26 | Orlando Daniel | Diego Kaliz | GCSEVE-1 |
| GCSEVE-11 | Pruebas de humo de fundamentos | 2 | 7 | 12/11/26 | 13/11/26 | Mariana Angie | Diego Kaliz, Orlando Daniel | GCSEVE-2, GCSEVE-5, GCSEVE-6, GCSEVE-7, GCSEVE-8, GCSEVE-9 |

**Total:** 11 tareas · 27 puntos · 110 horas · 103 h de desarrollo y 7 h de QA/PO.

### 5.2 Sprint 2 — Eventos (2026-S47)

| ID | Tarea | Pts | Horas | Inicio | Fin | Responsable | Apoyo | Depende de |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- |
| GCSEVE-12 | Crear y editar eventos | 5 | 26 | 17/11/26 | 20/11/26 | Diego Kaliz | Orlando Daniel | GCSEVE-3, GCSEVE-5 |
| GCSEVE-13 | Gestionar los estados del evento | 3 | 14 | 23/11/26 | 24/11/26 | Diego Kaliz | — | GCSEVE-12 |
| GCSEVE-14 | Clonar un evento | 2 | 8 | 23/11/26 | 24/11/26 | Orlando Daniel | — | GCSEVE-12 |
| GCSEVE-15 | Listar, buscar y filtrar eventos | 3 | 14 | 17/11/26 | 19/11/26 | Orlando Daniel | — | GCSEVE-5 |
| GCSEVE-16 | Validar solapes de organizador y ubicación | 3 | 14 | 24/11/26 | 25/11/26 | Orlando Daniel | Diego Kaliz | GCSEVE-12 |
| GCSEVE-17 | Ver el detalle del evento | 2 | 9 | 23/11/26 | 24/11/26 | Orlando Daniel | — | GCSEVE-12 |
| GCSEVE-18 | Restringir eventos por organizador | 3 | 12 | 25/11/26 | 26/11/26 | Diego Kaliz | — | GCSEVE-2, GCSEVE-12 |
| GCSEVE-19 | Pruebas de aceptación de eventos | 2 | 8 | 27/11/26 | 27/11/26 | Mariana Danae | Mariana Angie | GCSEVE-12, GCSEVE-13, GCSEVE-14, GCSEVE-15, GCSEVE-16, GCSEVE-17, GCSEVE-18 |

**Total:** 8 tareas · 23 puntos · 105 horas · 97 h de desarrollo y 8 h de QA/PO.

### 5.3 Sprint 3 — Registro y asistentes (2026-S49)

| ID | Tarea | Pts | Horas | Inicio | Fin | Responsable | Apoyo | Depende de |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- |
| GCSEVE-20 | Modelar asistentes y registros | 3 | 12 | 30/11/26 | 01/12/26 | Diego Kaliz | — | GCSEVE-3 |
| GCSEVE-21 | Gestionar asistentes y registros internos | 5 | 22 | 01/12/26 | 03/12/26 | Diego Kaliz | — | GCSEVE-20 |
| GCSEVE-22 | Publicar el formulario público de registro | 5 | 24 | 01/12/26 | 03/12/26 | Orlando Daniel | Diego Kaliz | GCSEVE-13, GCSEVE-20 |
| GCSEVE-23 | Controlar aforo y lista de espera | 5 | 22 | 04/12/26 | 08/12/26 | Diego Kaliz | — | GCSEVE-20, GCSEVE-21 |
| GCSEVE-24 | Generar código QR y registrar check-in | 5 | 18 | 09/12/26 | 11/12/26 | Orlando Daniel | Diego Kaliz | GCSEVE-23 |
| GCSEVE-25 | Exportar el listado de asistentes | 2 | 8 | 09/12/26 | 10/12/26 | Orlando Daniel | — | GCSEVE-20 |
| GCSEVE-26 | Pruebas de aceptación de registro | 2 | 8 | 11/12/26 | 11/12/26 | Mariana Angie | Mariana Danae | GCSEVE-21, GCSEVE-22, GCSEVE-23, GCSEVE-24, GCSEVE-25 |

**Total:** 7 tareas · 27 puntos · 114 horas · 106 h de desarrollo y 8 h de QA/PO.

### 5.4 Sprint 4 — Tareas (2027-S02)

| ID | Tarea | Pts | Horas | Inicio | Fin | Responsable | Apoyo | Depende de |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- |
| GCSEVE-27 | Modelar tareas y plantillas de tareas | 3 | 12 | 11/01/27 | 12/01/27 | Diego Kaliz | — | GCSEVE-3 |
| GCSEVE-28 | Gestionar tareas de un evento | 5 | 24 | 13/01/27 | 15/01/27 | Orlando Daniel | Diego Kaliz | GCSEVE-27 |
| GCSEVE-29 | Asignar responsables y prioridades | 2 | 8 | 18/01/27 | 19/01/27 | Orlando Daniel | — | GCSEVE-28 |
| GCSEVE-30 | Aplicar plantillas de tareas por tipo de evento | 3 | 14 | 13/01/27 | 15/01/27 | Diego Kaliz | — | GCSEVE-27 |
| GCSEVE-31 | Ver el tablero kanban de tareas | 3 | 16 | 18/01/27 | 20/01/27 | Diego Kaliz | — | GCSEVE-28 |
| GCSEVE-32 | Ver tareas vencidas y filtrar | 3 | 14 | 18/01/27 | 20/01/27 | Diego Kaliz | — | GCSEVE-28 |
| GCSEVE-33 | Comentar tareas | 2 | 8 | 20/01/27 | 21/01/27 | Orlando Daniel | — | GCSEVE-28 |
| GCSEVE-34 | Preparar datos demo y escenarios de demostración | 2 | 8 | 20/01/27 | 21/01/27 | Orlando Daniel | Mariana Danae | GCSEVE-26, GCSEVE-28 |
| GCSEVE-35 | Pruebas de aceptación de tareas | 2 | 8 | 21/01/27 | 22/01/27 | Mariana Danae | Mariana Angie | GCSEVE-28, GCSEVE-29, GCSEVE-30, GCSEVE-31, GCSEVE-32, GCSEVE-33 |

**Total:** 9 tareas · 25 puntos · 112 horas · 104 h de desarrollo y 8 h de QA/PO.

### 5.5 Sprint 5 — Comunicación (2027-S04)

| ID | Tarea | Pts | Horas | Inicio | Fin | Responsable | Apoyo | Depende de |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- |
| GCSEVE-36 | Modelar plantillas y notificaciones | 3 | 12 | 25/01/27 | 26/01/27 | Diego Kaliz | — | GCSEVE-20 |
| GCSEVE-37 | Configurar el envío de correo SMTP | 3 | 14 | 27/01/27 | 28/01/27 | Diego Kaliz | — | GCSEVE-10 |
| GCSEVE-38 | Administrar plantillas de correo | 3 | 14 | 27/01/27 | 28/01/27 | Orlando Daniel | — | GCSEVE-36 |
| GCSEVE-39 | Enviar confirmación al registrar un asistente | 3 | 12 | 29/01/27 | 02/02/27 | Orlando Daniel | — | GCSEVE-36, GCSEVE-37, GCSEVE-38 |
| GCSEVE-40 | Enviar recordatorios 7 días y 24 horas antes | 5 | 24 | 02/02/27 | 04/02/27 | Diego Kaliz | — | GCSEVE-39 |
| GCSEVE-41 | Notificar cambios y cancelaciones de eventos | 3 | 14 | 03/02/27 | 04/02/27 | Orlando Daniel | — | GCSEVE-39 |
| GCSEVE-42 | Notificar asignación y vencimiento de tareas | 3 | 12 | 04/02/27 | 05/02/27 | Orlando Daniel | — | GCSEVE-28, GCSEVE-39 |
| GCSEVE-43 | Consultar el historial de envíos y reenviar | 2 | 8 | 05/02/27 | 05/02/27 | Diego Kaliz | — | GCSEVE-39 |
| GCSEVE-44 | Pruebas de aceptación de notificaciones | 2 | 10 | 05/02/27 | 05/02/27 | Mariana Angie | Mariana Danae | GCSEVE-38, GCSEVE-39, GCSEVE-40, GCSEVE-41, GCSEVE-42, GCSEVE-43 |

**Total:** 9 tareas · 27 puntos · 120 horas · 110 h de desarrollo y 10 h de QA/PO.

### 5.6 Sprint 6 — Calendario y entrega (2027-S06)

| ID | Tarea | Pts | Horas | Inicio | Fin | Responsable | Apoyo | Depende de |
| --- | --- | ---: | ---: | --- | --- | --- | --- | --- |
| GCSEVE-45 | Construir el calendario mensual, semanal y de agenda | 5 | 24 | 08/02/27 | 10/02/27 | Orlando Daniel | — | GCSEVE-13, GCSEVE-17 |
| GCSEVE-46 | Filtrar el calendario y colorear por tipo | 3 | 14 | 11/02/27 | 12/02/27 | Orlando Daniel | — | GCSEVE-45 |
| GCSEVE-47 | Unificar el manejo de zonas horarias | 2 | 8 | 11/02/27 | 12/02/27 | Diego Kaliz | — | GCSEVE-4, GCSEVE-45 |
| GCSEVE-48 | Construir el tablero de indicadores | 5 | 24 | 08/02/27 | 10/02/27 | Diego Kaliz | — | GCSEVE-23, GCSEVE-32 |
| GCSEVE-49 | Pruebas de aceptación de calendario y tablero | 2 | 8 | 12/02/27 | 15/02/27 | Mariana Danae | Mariana Angie | GCSEVE-45, GCSEVE-46, GCSEVE-47, GCSEVE-48 |
| GCSEVE-50 | Ejecutar pruebas integrales y UAT con el negocio | 5 | 24 | 15/02/27 | 17/02/27 | Mariana Danae | Mariana Angie, Diego Kaliz, Orlando Daniel | GCSEVE-19, GCSEVE-26, GCSEVE-35, GCSEVE-44, GCSEVE-49 |
| GCSEVE-51 | Escribir el manual de usuario y la guía de administración | 3 | 12 | 15/02/27 | 17/02/27 | Mariana Danae | — | GCSEVE-35, GCSEVE-44 |
| GCSEVE-52 | Desplegar a producción y ejecutar el checklist de salida | 3 | 14 | 18/02/27 | 19/02/27 | Diego Kaliz | Orlando Daniel | GCSEVE-50, GCSEVE-51 |

**Total:** 8 tareas · 28 puntos · 128 horas · 96 h de desarrollo y 32 h de PO/SM (incluye 12 h de apoyo de desarrollo en UAT).

---

## 6. Dependencias y ruta crítica

### 6.1 Dependencias críticas entre sprints

| Dependencia | Por qué importa | Si falla |
| --- | --- | --- |
| GCSEVE-12 ← 3, 5 | El alta de eventos necesita el modelo y el layout | S2 no puede empezar |
| GCSEVE-22 ← 13, 20 | El formulario público necesita estados y modelo de registro | S3 se retrasa completo |
| GCSEVE-23 ← 20, 21 | El aforo depende del registro y de la gestión interna | No se puede hacer check-in |
| GCSEVE-24 ← 23 | El check-in consume la regla de aforo | S3 no cierra |
| GCSEVE-36 ← 20 | Las notificaciones necesitan el registro | S5 no puede empezar |
| GCSEVE-39 ← 36, 37, 38 | La confirmación necesita modelo, SMTP y plantillas | Se retrasan recordatorios |
| GCSEVE-40 ← 39 | Los recordatorios reutilizan el flujo de envío | S5 no cierra |
| GCSEVE-45 ← 13, 17 | El calendario necesita estados y detalle del evento | S6 no puede empezar |
| GCSEVE-50 ← 19, 26, 35, 44, 49 | La UAT necesita todas las puertas de calidad | No hay aceptación |
| GCSEVE-52 ← 50, 51 | Producción necesita UAT y manual | No hay salida |

La lista completa de dependencias está en la columna **Depende de** de cada tabla y en el `blocked_by` de cada tarjeta del tablero.

### 6.2 Ruta crítica

```mermaid
flowchart LR
    T1["GCSEVE-1<br/>Proyecto Mendix<br/>8 h"] --> T3["GCSEVE-3<br/>Modelo de datos<br/>24 h"]
    T3 --> T12["GCSEVE-12<br/>Crear evento<br/>26 h"]
    T12 --> T13["GCSEVE-13<br/>Estados del evento<br/>14 h"]
    T13 --> T22["GCSEVE-22<br/>Registro público<br/>24 h"]
    T22 --> T23["GCSEVE-23<br/>Aforo y lista de espera<br/>22 h"]
    T23 --> T24["GCSEVE-24<br/>Check-in<br/>18 h"]
    T24 --> T26["GCSEVE-26<br/>QA de registro<br/>8 h"]
    T26 --> T50["GCSEVE-50<br/>UAT<br/>24 h"]
    T50 --> T52["GCSEVE-52<br/>Producción<br/>14 h"]

    T3 -.-> T20["GCSEVE-20<br/>Modelo de registro<br/>12 h"]
    T20 -.-> T36["GCSEVE-36<br/>Modelo de notificaciones<br/>12 h"]
    T36 --> T39["GCSEVE-39<br/>Confirmación<br/>12 h"]
    T39 --> T40["GCSEVE-40<br/>Recordatorios<br/>24 h"]
    T40 --> T44["GCSEVE-44<br/>QA de notificaciones<br/>10 h"]
    T44 --> T50

    T13 -.-> T45["GCSEVE-45<br/>Calendario<br/>24 h"]
    T45 --> T49["GCSEVE-49<br/>QA de calendario<br/>8 h"]
    T49 --> T50

    classDef crit fill:#fee2e2,stroke:#b91c1c,color:#111
    classDef near fill:#fef3c7,stroke:#b45309,color:#111
    class T1,T3,T12,T13,T22,T23,T24,T26,T50,T52 crit
    class T20,T36,T39,T40,T44,T45,T49 near
```

**Ruta principal:** 1 → 3 → 12 → 13 → 22 → 23 → 24 → 26 → 50 → 52. Suma **182 horas de esfuerzo** y es la cadena más larga hacia producción. Las cadenas de notificaciones y calendario son **casi críticas**: no son la ruta más larga, pero alimentan la UAT y no tienen holgura si se retrasan.

### 6.3 Reglas de dependencia

- Ninguna tarea inicia antes de que sus bloqueos estén en `done`.
- Las tareas de QA de cada sprint son puerta de salida: si no se aceptan, el sprint no se cierra.
- Las dependencias entre sprints se revisan en el planning; un cambio de fecha se propaga a la ruta crítica.
- Si una tarea se bloquea, se registra con `scrumit block` y se libera al responsable.
- No se permite “adelantar” una tarea saltándose su dependencia; si hay urgencia, se reduce alcance, no se rompe la secuencia.

---

## 7. Progreso esperado

### 7.1 Hitos

| Hito | Fecha | Criterio de aceptación |
| --- | --- | --- |
| M0 Kickoff y planning S1 | 03/11/26 | Equipo, licencias y tablero listos |
| M1 Base en test | 13/11/26 | Roles, navegación, catálogos y modelo desplegados |
| M2 Eventos publicables | 27/11/26 | Alta, publicación, clonación y solapes funcionando |
| M3 Registro y check-in | 11/12/26 | Registro público, aforo, lista de espera y check-in |
| M4 Tareas operativas | 22/01/27 | Tareas, plantillas, kanban y vencidas |
| M5 Comunicación automática | 05/02/27 | Confirmaciones, recordatorios y avisos |
| M6 UAT firmada | 17/02/27 | Aceptación de usuarios de negocio |
| M7 Salida a producción | 19/02/27 | Checklist de salida y respaldo |

### 7.2 Avance planificado

| Sprint | Review | Puntos | Puntos acum. | % puntos | Horas | Horas acum. | % horas |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2026-S45 | 13/11/26 | 27 | 27 | 17.2 % | 110 | 110 | 16.0 % |
| 2026-S47 | 27/11/26 | 23 | 50 | 31.8 % | 105 | 215 | 31.2 % |
| 2026-S49 | 11/12/26 | 27 | 77 | 49.0 % | 114 | 329 | 47.8 % |
| 2027-S02 | 22/01/27 | 25 | 102 | 65.0 % | 112 | 441 | 64.0 % |
| 2027-S04 | 05/02/27 | 27 | 129 | 82.2 % | 120 | 561 | 81.4 % |
| 2027-S06 | 19/02/27 | 28 | 157 | 100.0 % | 128 | 689 | 100.0 % |
| **Total** | **19/02/27** | **157** | **157** | **100 %** | **689** | **689** | **100 %** |

**Lectura:** al cierre del sprint 5 se espera **82.2 % de los puntos** y **81.4 % de las horas**. El 100 % no se declara hasta la UAT y la salida a producción del sprint 6. Si al cierre de un sprint el avance real está más de 10 % por debajo del plan, se activa el plan de contingencia de la sección 9.

### 7.3 Puntos comprometidos por sprint

```mermaid
xychart-beta
    title "Puntos comprometidos por sprint"
    x-axis ["S1", "S2", "S3", "S4", "S5", "S6"]
    y-axis "Puntos" 0 --> 30
    bar [27, 23, 27, 25, 27, 28]
```

### 7.4 Curva S de avance acumulado

```mermaid
xychart-beta
    title "Avance planificado acumulado"
    x-axis ["S1", "S2", "S3", "S4", "S5", "S6"]
    y-axis "Puntos acumulados" 0 --> 180
    line [27, 50, 77, 102, 129, 157]
```

### 7.5 Burndown planificado

```mermaid
xychart-beta
    title "Burndown planificado"
    x-axis ["Inicio", "S1", "S2", "S3", "S4", "S5", "S6"]
    y-axis "Puntos restantes" 0 --> 180
    line [157, 130, 107, 80, 55, 28, 0]
```

### 7.6 Carga de desarrollo vs capacidad

```mermaid
xychart-beta
    title "Carga de desarrollo vs capacidad por sprint"
    x-axis ["S1", "S2", "S3", "S4", "S5", "S6"]
    y-axis "Horas" 0 --> 160
    bar [103, 97, 106, 104, 110, 96]
    line [130, 130, 144, 144, 130, 144]
```

La línea representa la capacidad neta de los dos desarrolladores después de ceremonias. Las barras son las horas de desarrollo planificadas. Todos los sprints quedan por debajo de la capacidad; el sprint 5 es el más ajustado.

### 7.7 Plantilla de seguimiento

| Sprint | Plan (pts) | Real (pts) | Desviación | SPI | Semáforo | Acción |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| 2026-S45 | 27 | | | | | |
| 2026-S47 | 23 | | | | | |
| 2026-S49 | 27 | | | | | |
| 2027-S02 | 25 | | | | | |
| 2027-S04 | 27 | | | | | |
| 2027-S06 | 28 | | | | | |

**Regla de semáforo:** verde si el avance real es igual o mayor al plan; amarillo si está entre 0 y 10 % por debajo; rojo si está más de 10 % por debajo. En rojo se replanifica el siguiente sprint y se aplica un recorte de alcance antes de agregar horas.

---

## 8. Diagramas Gantt

### 8.1 Gantt ejecutivo

```mermaid
gantt
    title Cronograma ejecutivo — GCSEvents
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    excludes weekends
    excludes 2026-11-02
    excludes 2026-11-16
    excludes 2027-02-01

    section Sprints
    S1 Fundamentos :s1, 2026-11-03, 2026-11-13
    S2 Eventos :s2, 2026-11-17, 2026-11-27
    S3 Registro y check-in :s3, 2026-11-30, 2026-12-11
    Receso de fin de año :receso, 2026-12-12, 2027-01-08
    S4 Tareas :s4, 2027-01-11, 2027-01-22
    S5 Comunicación :s5, 2027-01-25, 2027-02-05
    S6 Calendario y entrega :s6, 2027-02-08, 2027-02-19

    section Hitos
    Kickoff y planning S1 :milestone, m0, 2026-11-03, 0d
    Base en test :milestone, m1, 2026-11-13, 0d
    Eventos publicables :milestone, m2, 2026-11-27, 0d
    Registro y check-in :milestone, m3, 2026-12-11, 0d
    Tareas operativas :milestone, m4, 2027-01-22, 0d
    Comunicación automática :milestone, m5, 2027-02-05, 0d
    UAT firmada :milestone, m6, 2027-02-17, 0d
    Salida a producción :milestone, m7, 2027-02-19, 0d
```

### 8.2 Gantt detallado — S1 a S3

```mermaid
gantt
    title Detalle S1–S3
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    excludes weekends
    excludes 2026-11-02
    excludes 2026-11-16
    excludes 2027-02-01
    section Sprint 1 — Fundamentos
    GCSEVE-1 Crear el proyecto Mendix y la estructura de... :crit, t1, 2026-11-03, 1d
    GCSEVE-2 Configurar roles y seguridad base :t2, 2026-11-04, 2026-11-05
    GCSEVE-3 Modelar las entidades de cliente - región -... :crit, t3, 2026-11-04, 2026-11-06
    GCSEVE-4 Definir el manejo de fechas y zona horaria :t4, 2026-11-05, 2026-11-06
    GCSEVE-5 Construir el layout y la navegación principal :t5, 2026-11-06, 2026-11-09
    GCSEVE-6 Administrar clientes :t6, 2026-11-10, 1d
    GCSEVE-7 Administrar regiones :t7, 2026-11-10, 2026-11-11
    GCSEVE-8 Cargar datos semilla y configuración regional :t8, 2026-11-11, 1d
    GCSEVE-9 Configurar repositorio - ramas y despliegue... :t9, 2026-11-09, 2026-11-10
    GCSEVE-10 Evaluar los módulos de correo y QR en Mendix :t10, 2026-11-12, 1d
    GCSEVE-11 Pruebas de humo de fundamentos :t11, 2026-11-12, 2026-11-13
    section Sprint 2 — Eventos
    GCSEVE-12 Crear y editar eventos :crit, t12, 2026-11-17, 2026-11-20
    GCSEVE-13 Gestionar los estados del evento :crit, t13, 2026-11-23, 2026-11-24
    GCSEVE-14 Clonar un evento :t14, 2026-11-23, 2026-11-24
    GCSEVE-15 Listar - buscar y filtrar eventos :t15, 2026-11-17, 2026-11-19
    GCSEVE-16 Validar solapes de organizador y ubicación :t16, 2026-11-24, 2026-11-25
    GCSEVE-17 Ver el detalle del evento :t17, 2026-11-23, 2026-11-24
    GCSEVE-18 Restringir eventos por organizador :t18, 2026-11-25, 2026-11-26
    GCSEVE-19 Pruebas de aceptación de eventos :t19, 2026-11-27, 1d
    section Sprint 3 — Registro y asistentes
    GCSEVE-20 Modelar asistentes y registros :crit, t20, 2026-11-30, 2026-12-01
    GCSEVE-21 Gestionar asistentes y registros internos :t21, 2026-12-01, 2026-12-03
    GCSEVE-22 Publicar el formulario público de registro :crit, t22, 2026-12-01, 2026-12-03
    GCSEVE-23 Controlar aforo y lista de espera :crit, t23, 2026-12-04, 2026-12-08
    GCSEVE-24 Generar código QR y registrar check-in :crit, t24, 2026-12-09, 2026-12-11
    GCSEVE-25 Exportar el listado de asistentes :t25, 2026-12-09, 2026-12-10
    GCSEVE-26 Pruebas de aceptación de registro :t26, 2026-12-11, 1d
```

### 8.3 Gantt detallado — S4 a S6

```mermaid
gantt
    title Detalle S4–S6
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    excludes weekends
    excludes 2026-11-02
    excludes 2026-11-16
    excludes 2027-02-01
    section Sprint 4 — Tareas
    GCSEVE-27 Modelar tareas y plantillas de tareas :t27, 2027-01-11, 2027-01-12
    GCSEVE-28 Gestionar tareas de un evento :t28, 2027-01-13, 2027-01-15
    GCSEVE-29 Asignar responsables y prioridades :t29, 2027-01-18, 2027-01-19
    GCSEVE-30 Aplicar plantillas de tareas por tipo de ev... :t30, 2027-01-13, 2027-01-15
    GCSEVE-31 Ver el tablero kanban de tareas :t31, 2027-01-18, 2027-01-20
    GCSEVE-32 Ver tareas vencidas y filtrar :t32, 2027-01-18, 2027-01-20
    GCSEVE-33 Comentar tareas :t33, 2027-01-20, 2027-01-21
    GCSEVE-34 Preparar datos demo y escenarios de demostr... :t34, 2027-01-20, 2027-01-21
    GCSEVE-35 Pruebas de aceptación de tareas :t35, 2027-01-21, 2027-01-22
    section Sprint 5 — Comunicación
    GCSEVE-36 Modelar plantillas y notificaciones :t36, 2027-01-25, 2027-01-26
    GCSEVE-37 Configurar el envío de correo SMTP :t37, 2027-01-27, 2027-01-28
    GCSEVE-38 Administrar plantillas de correo :t38, 2027-01-27, 2027-01-28
    GCSEVE-39 Enviar confirmación al registrar un asistente :t39, 2027-01-29, 2027-02-02
    GCSEVE-40 Enviar recordatorios 7 días y 24 horas antes :t40, 2027-02-02, 2027-02-04
    GCSEVE-41 Notificar cambios y cancelaciones de eventos :t41, 2027-02-03, 2027-02-04
    GCSEVE-42 Notificar asignación y vencimiento de tareas :t42, 2027-02-04, 2027-02-05
    GCSEVE-43 Consultar el historial de envíos y reenviar :t43, 2027-02-05, 1d
    GCSEVE-44 Pruebas de aceptación de notificaciones :t44, 2027-02-05, 1d
    section Sprint 6 — Calendario y entrega
    GCSEVE-45 Construir el calendario mensual - semanal y... :t45, 2027-02-08, 2027-02-10
    GCSEVE-46 Filtrar el calendario y colorear por tipo :t46, 2027-02-11, 2027-02-12
    GCSEVE-47 Unificar el manejo de zonas horarias :t47, 2027-02-11, 2027-02-12
    GCSEVE-48 Construir el tablero de indicadores :t48, 2027-02-08, 2027-02-10
    GCSEVE-49 Pruebas de aceptación de calendario y tablero :t49, 2027-02-12, 2027-02-15
    GCSEVE-50 Ejecutar pruebas integrales y UAT con el ne... :crit, t50, 2027-02-15, 2027-02-17
    GCSEVE-51 Escribir el manual de usuario y la guía de... :t51, 2027-02-15, 2027-02-17
    GCSEVE-52 Desplegar a producción y ejecutar el checkl... :crit, t52, 2027-02-18, 2027-02-19
```

**Lectura:** las barras rojas (`crit`) son las tareas de la ruta crítica principal. Las barras muestran ventanas de trabajo, no asignación diaria; la nivelación fina se hace en cada planning.

---

## 9. Riesgos y contingencia

### 9.1 Matriz de riesgos

| Riesgo | Prob. | Impacto | Mitigación | Responsable |
| --- | --- | --- | --- | --- |
| Licencia o ambiente Mendix no disponible al inicio | Alta | Alto | Confirmar en la primera semana; tener plan B de ambiente local | Diego |
| Límites o entregabilidad de SMTP | Media | Alto | Probar Gmail y Outlook desde S1; outbox y reintentos | Diego |
| S3 (registro, aforo, QR) se retrasa | Media | Alto | Spike de QR en S1; código manual obligatorio; revisión en pareja | Orlando |
| S5 tiene el menor colchón (19.6 h) | Media | Alto | Iniciar configuración SMTP en S4 si hay capacidad; posponer historial/reenvío | Diego |
| Feriados reducen S1, S2 y S5 | Alta | Bajo | Capacidad ya ajustada; planning en martes cuando aplica | SM |
| Usuarios de negocio no disponibles para UAT | Media | Alto | Agendar UAT desde S5 y confirmar fechas en S4 | PO |
| Crecimiento del alcance | Alta | Medio | Congelar MVP; cambio entra solo si sale algo de igual tamaño | PO |
| Calendario/tablero al final del proyecto | Media | Medio | Usar colchón de S6; recortar filtros o gráficas si es necesario | Orlando |
| Cambio tardío del modelo de datos | Media | Alto | Revisión al cierre de S1 y S3; migración controlada | Diego |
| Ausencia de un desarrollador | Baja | Alto | Revisión cruzada y documentación; no concentrar conocimiento | SM |
| Abuso del enlace público | Baja | Medio | Token, monitoreo y rate limiting post-MVP | Orlando |

### 9.2 Política de colchón

- El colchón **no es tiempo libre**: se consume primero en defectos, dudas de Mendix y revisiones.
- No se usa para agregar alcance nuevo.
- Si un sprint termina con colchón, se adelanta la tarea de mayor riesgo del siguiente sprint, no se agrega una historia nueva.
- Si el colchón de un sprint se agota antes de la mitad, se aplica el recorte de alcance de la sección 9.3.

### 9.3 Recortes permitidos si hay desviación

| Si se retrasa | Recorte permitido | No se recorta |
| --- | --- | --- |
| S3 | Escaneo QR por cámara; se mantiene el código manual | Registro, aforo, lista de espera, check-in manual |
| S4 | Comentarios de tareas | Tareas, plantillas, kanban, vencidas |
| S5 | Historial/reenvío y aviso de vencimiento de tareas | Confirmación, recordatorios, cambios y cancelaciones |
| S6 | Gráficas del tablero; se mantienen las tarjetas de KPI | Calendario, UAT, manual, despliegue |

Los recortes se documentan como deuda post-MVP y no se presentan como entregados.

---

## 10. Seguimiento y control

- **Semanal:** comparar puntos aceptados contra el plan; revisar bloqueos y colchón.
- **Cierre de sprint:** calcular avance acumulado, SPI y desviación; actualizar la tabla 7.7.
- **Review:** la PO acepta solo historias que cumplen criterios y están en test.
- **Cambio de alcance:** entra por el backlog, se estima y solo reemplaza otra historia de igual tamaño.
- **Ruta crítica:** si una tarea crítica se retrasa más de un día, se avisa en la daily y se replanifica el sprint.
- **Reporte:** un resumen de una página por sprint con puntos, horas, riesgos y próximos hitos.

**Fórmulas:**

- Avance de puntos = puntos `done` / 157.
- SPI = valor ganado / valor planificado (puntos).
- Desviación = avance real − avance planificado.
- Consumo de colchón = horas reales − horas planificadas.

---

## 11. Checklist de aprobación

- [ ] La PO valida alcance, prioridades y fechas de UAT.
- [ ] La SM valida capacidad, feriados y ceremonias.
- [ ] Diego y Orlando validan las estimaciones por tarea.
- [ ] GCS confirma licencia/ambiente de Mendix.
- [ ] GCS confirma cuenta SMTP y remitente.
- [ ] Se confirman usuarios de negocio para la UAT de febrero.
- [ ] Se aprueba la línea base y se comunica al equipo.
- [ ] Se activa `2026-S45` en el tablero el 03/11/2026.

**Estado:** pendiente de aprobación. Hasta que se completen estos puntos, el cronograma es una línea base propuesta.

---

## 12. Conclusión

El plan **sí está elaborado** para el requisito: tiene tareas detalladas, tiempo estimado, personal, herramientas, dependencias, hitos, avance esperado, riesgos y contingencia. La pieza que faltaba era consolidar la estimación horaria y la capacidad por persona; este documento lo hace.

El cronograma es realista porque:

- Usa **57 días hábiles** reales, con feriados y receso de fin de año.
- Planifica **616 horas de desarrollo** contra **820.8 horas disponibles**, con **204.8 horas de colchón**.
- Reconoce que **S3 y S5 son los sprints de mayor riesgo** y les asigna mitigaciones concretas.
- Mantiene una ruta crítica explícita y puertas de calidad antes de la UAT.
- No promete el 100 % antes de la salida a producción.

**Siguiente paso:** revisar este cronograma con el equipo, confirmar licencias, SMTP y disponibilidad de UAT, y congelar la línea base en el planning del 3 de noviembre de 2026.
