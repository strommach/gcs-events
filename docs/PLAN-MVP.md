# Plan del MVP — Aplicación de Gestión de Eventos GCS

- **Proyecto:** GCSEvents
- **Versión del plan:** 1.0
- **Fecha:** 27 de octubre de 2026
- **Product Owner:** Mariana Danae
- **Scrum Master:** Mariana Angie
- **Development Team:** Diego Kaliz, Orlando Daniel
- **Duración:** 6 sprints de 2 semanas, del 2 de noviembre de 2026 al 19 de febrero de 2027, con receso del 12 de diciembre al 8 de enero
- **Alcance:** MVP operativo construido en Mendix

---

## 1. Resumen ejecutivo

GCS gestiona hoy sus eventos corporativos con hojas de cálculo y correos manuales. Eso produce duplicidades, solapes, registros incompletos y poca visibilidad de la agenda. Este plan parte de `AvanceProyecto.MA.md` y entrega un **MVP en Mendix** que centraliza el ciclo operativo de un evento: creación y publicación, registro de asistentes, control de aforo, tareas internas, comunicación automática, check-in, calendario y tablero de indicadores.

El MVP se construye en **6 sprints de 2 semanas**, con **7 epics y 52 elementos de trabajo** que suman **157 puntos**. El alcance está recortado a propósito: primero se completa el flujo operativo de punta a punta y después se agregan comodidades. Las integraciones con Outlook, Google Calendar, Teams o Zoom, el SSO, las encuestas y los pagos quedan fuera del MVP.

**Definición corta de MVP:** un organizador puede crear y publicar un evento, un asistente puede registrarse desde un enlace público, el equipo controla aforo y lista de espera, hace check-in, gestiona tareas y el sistema envía los correos esenciales. Todo lo demás es mejora posterior.

---

## 2. Problema y objetivos

### 2.1 Problema

- Los eventos se planifican en hojas de cálculo sin validación de fechas, salas u organizadores.
- El registro de asistentes se hace a mano y genera errores, duplicados y listas desactualizadas.
- Las tareas internas se pierden en correos y mensajes; no hay responsable ni fecha visible.
- Los cambios y recordatorios se comunican de forma manual y desigual.
- No existe una vista única de la agenda por región, tipo, cliente o estado.

### 2.2 Objetivos y KPI

| # | Objetivo | Indicador de éxito | Cómo se valida en el MVP |
| --- | --- | --- | --- |
| O1 | Reducir errores de planificación | 0 solapes publicados en UAT | Validación de organizador y ubicación en el sprint 2 |
| O2 | Agilizar el registro de asistentes | Registro en menos de 2 minutos y sin captura manual | Formulario público y check-in en el sprint 3 |
| O3 | Mejorar el seguimiento de tareas | 90 % de tareas cerradas antes de la fecha límite | Kanban, vencidas y tablero en los sprints 4 y 6 |
| O4 | Automatizar la comunicación | 100 % de los eventos de prueba notificados | Confirmaciones, recordatorios y avisos en el sprint 5 |
| O5 | Dar visibilidad global de la agenda | Calendario único con filtros por región, tipo y estado | Calendario en el sprint 6 |
| O6 | Entregar valor de forma incremental | Una demo funcional al cierre de cada sprint | Review y aceptación de la PO en cada sprint |

---

## 3. Alcance del MVP

### 3.1 Incluido

- **Eventos:** alta, edición, clonación, publicación, cancelación, búsqueda, filtros y detalle.
- **Estados del evento:** Borrador, Publicado, En curso, Finalizado y Cancelado.
- **Validaciones:** fechas coherentes, aforo, presupuesto, campos obligatorios, solape de organizador y de ubicación.
- **Registro:** formulario público por enlace y alta interna por el organizador.
- **Asistentes:** estados de registro, control de aforo, lista de espera automática y promoción manual.
- **Check-in:** código QR por registro y pantalla de check-in manual por nombre, email o código.
- **Exportación:** listado de asistentes en CSV o Excel.
- **Tareas:** tareas por evento, responsable, prioridad, fecha límite, plantillas, kanban, vencidas y comentarios.
- **Comunicación:** plantillas de correo, confirmación, recordatorios de 7 días y 24 horas, cambios, cancelaciones, asignación y vencimiento de tareas, historial y reenvío.
- **Calendario:** vistas mensual, semanal y de agenda, filtros y color por tipo de evento.
- **Tablero:** eventos por estado, inscritos, asistentes, tasa de asistencia y tareas pendientes o vencidas.
- **Seguridad:** roles Administrador, Organizador, Miembro de equipo e Invitado.
- **Catálogos:** clientes y regiones administrados por el Administrador.
- **Idioma y formato:** interfaz en español, fechas `dd/MM/yyyy` y moneda MXN.

### 3.2 Fuera del MVP

- Integración con Outlook, Google Calendar, Teams o Zoom.
- SSO corporativo.
- Encuestas posteriores al evento.
- Envío masivo segmentado por criterios avanzados.
- Dependencias entre tareas.
- Entidad Sala y gestión de inventario de espacios.
- Auditoría con pantalla propia; se usan los atributos de sistema de Mendix y el historial de notificaciones.
- Interfaz multiidioma.
- Aplicación móvil nativa.
- Pagos o facturación.
- Conversión automática de horarios a la zona del asistente.
- Recurrencia de eventos, plantillas completas de evento y exportación a PDF.
- Protección anti-spam avanzada en el enlace público.

Estos puntos se mantienen como **backlog post-MVP** y no se aceptan dentro de un sprint activo.

---

## 4. Usuarios y permisos

| Rol | Quién es | Puede hacer en el MVP | No puede hacer |
| --- | --- | --- | --- |
| Administrador | Equipo GCS | Ver y administrar todos los eventos, clientes, regiones, plantillas y usuarios | Nada dentro del alcance |
| Organizador | Dueño operativo del evento | Crear y editar sus eventos, gestionar sus registros, tareas y notificaciones | Ver eventos de otro organizador |
| Miembro de equipo | Apoyo operativo | Consultar eventos publicados y gestionar las tareas asignadas; comentar | Editar eventos ajenos ni ver presupuestos |
| Invitado | Asistente sin cuenta | Registrarse desde el enlace público de un evento | Acceder a listas, datos de otros o al panel interno |

La seguridad se implementa con **UserRoles de Mendix** y reglas XPath por entidad. El rol Invitado usa el usuario anónimo y solo ejecuta el flujo de registro público.

---

## 5. Flujo operativo del MVP

1. El Administrador mantiene clientes y regiones.
2. El Organizador crea un evento en **Borrador** y completa fechas, modalidad, aforo, cliente, región y presupuesto.
3. El sistema valida fechas, campos obligatorios y solapes. Si todo está correcto, el Organizador **publica** y se genera un enlace público único.
4. El asistente abre el enlace, se registra y recibe un código. Si el aforo está lleno, entra en **Lista de espera**.
5. El Organizador asigna tareas y responsables; el equipo las sigue en el tablero.
6. El sistema envía confirmaciones, recordatorios y avisos de cambio o cancelación.
7. El día del evento, el equipo hace **check-in** manual o por QR; el registro pasa a **Asistió**.
8. El Organizador consulta el calendario y el tablero, exporta asistentes y cierra el evento como **Finalizado**.

---

## 6. Modelo de datos del MVP

### 6.1 Entidades

| Entidad | Campos principales | Notas |
| --- | --- | --- |
| Cliente | ClienteId, Nombre, Sector, Pais, ContactoPrincipal | Catálogo administrado por el Administrador |
| Region | RegionId, Nombre, ZonaHorariaPorDefecto | Se usa para filtrar y para la zona horaria del evento |
| Evento | EventoId, Nombre, Descripcion, Tipo, Modalidad, FechaInicio, FechaFin, ZonaHoraria, Ubicacion, EnlaceVirtual, AforoMaximo, Estado, Presupuesto, EnlacePublico, MotivoCancelacion, FechaPublicacion | Entidad central del producto |
| Asistente | AsistenteId, Nombre, Apellidos, Email, Telefono, Empresa, Cargo, Pais, Idioma | El email es único por evento, no global |
| Registro | RegistroId, FechaRegistro, Estado, CodigoQR, CheckIn, FechaCheckIn, Observaciones | Resuelve la relación N:M entre Evento y Asistente |
| Tarea | TareaId, Titulo, Descripcion, Prioridad, Estado, FechaLimite, FechaCompletada, AsignadoPor, FechaAsignacion | Sin dependencias entre tareas en el MVP |
| PlantillaTarea | PlantillaId, Titulo, Descripcion, Prioridad, DiasAntes, TipoEvento, Activa | Genera tareas al crear o aplicar a un evento |
| ComentarioTarea | ComentarioId, Texto, Fecha | Autor tomado del usuario actual |
| PlantillaNotificacion | PlantillaId, Nombre, Tipo, Asunto, Cuerpo, Activa | Variables de evento, asistente, tarea y fecha |
| Notificacion | NotificacionId, Asunto, Mensaje, Tipo, Canal, DestinatarioEmail, DestinatarioNombre, FechaProgramada, FechaEnvio, EstadoEnvio, Error, ClaveIdempotencia, Intentos | Un destinatario por notificación; sirve de historial |
| Usuario | NombreCompleto, Region, Email | Extiende `System.User`; el rol se asigna con UserRole |

### 6.2 Relaciones

| Relación | Cardinalidad | Uso |
| --- | --- | --- |
| Cliente → Evento | 1 : N | Un cliente contrata varios eventos |
| Region → Evento | 1 : N | Cada evento pertenece a una región |
| Usuario organizador → Evento | 1 : N | Un organizador es responsable de varios eventos |
| Evento → Registro | 1 : N | Un evento tiene muchos registros |
| Asistente → Registro | 1 : N | Un asistente puede participar en varios eventos |
| Evento → Tarea | 1 : N | Un evento tiene muchas tareas |
| Usuario responsable → Tarea | 1 : N | Una tarea tiene un responsable |
| Tarea → ComentarioTarea | 1 : N | Una tarea tiene comentarios |
| Usuario autor → ComentarioTarea | 1 : N | Autor del comentario |
| Evento → Notificacion | 1 : N | Notificaciones asociadas al evento |
| Registro → Notificacion | 1 : N (opcional) | Envíos a un asistente |
| Tarea → Notificacion | 1 : N (opcional) | Avisos de asignación o vencimiento a responsables |
| PlantillaNotificacion → Notificacion | 1 : N | Origen del contenido del correo |

No se usan relaciones N:M directas. La relación Evento–Asistente se resuelve con **Registro** y la de notificación–destinatario con una notificación por registro. Para avisos de tareas, la notificación guarda el correo del responsable y se relaciona con la tarea, no con un registro de asistente.

### 6.3 Enumeraciones

| Enumeración | Valores |
| --- | --- |
| TipoEvento | Conferencia, Capacitación, Webinar, Reunión ejecutiva |
| ModalidadEvento | Presencial, Virtual, Híbrido |
| EstadoEvento | Borrador, Publicado, En curso, Finalizado, Cancelado |
| EstadoRegistro | Invitado, Registrado, Confirmado, Lista de espera, Asistió, No asistió, Cancelado |
| PrioridadTarea | Alta, Media, Baja |
| EstadoTarea | Pendiente, En progreso, Bloqueada, Completada |
| TipoNotificacion | Confirmación, Lista de espera, Recordatorio, Cambio, Cancelación, Asignación de tarea, Tarea vencida |
| CanalNotificacion | Correo |
| EstadoEnvio | Pendiente, Enviado, Fallido |

### 6.4 Decisiones de simplificación

- **Sin entidad Sala:** el solape se valida por organizador y por ubicación escrita. La gestión de salas físicas queda para después.
- **Sin dependencias entre tareas:** el MVP prioriza fecha límite y responsable; las dependencias agregan complejidad de planificación.
- **Una notificación por destinatario:** no se modela una relación N:M con asistentes; cada envío es auditable.
- **Auditoría mínima:** se usan `changedDate`, `changedBy`, `createdDate` y `createdBy` de Mendix, más el historial de notificaciones. No hay pantalla de auditoría.
- **Zona horaria única por evento:** se muestra la zona de la región; no se convierte al huso del asistente.
- **Español únicamente:** la interfaz se construye en español; la estructura de Mendix permite agregar idiomas después.
- **Presupuesto informativo:** no hay pagos ni contabilidad; solo se captura y se muestra.

---

## 7. Reglas de negocio

### 7.1 Evento

- `FechaFin` debe ser posterior a `FechaInicio`.
- `AforoMaximo` debe ser mayor que cero; `Presupuesto` no puede ser negativo.
- Modalidad Virtual exige `EnlaceVirtual`; modalidad Presencial o Híbrida exige `Ubicacion`.
- Un evento solo se publica si tiene fechas, aforo, cliente, región y organizador.
- Transiciones permitidas:
  - Borrador → Publicado
  - Publicado → En curso
  - En curso → Finalizado
  - Borrador o Publicado → Cancelado
- Cancelar exige motivo y conserva registros, tareas y notificaciones.
- No se publica un evento con solape de organizador o de ubicación.
- Un evento finalizado o cancelado no se vuelve a publicar.

### 7.2 Registro y aforo

- Un email no puede tener dos registros en el mismo evento.
- Plazas disponibles = `AforoMaximo` − registros en estado Registrado, Confirmado o Asistió.
- Si no hay plazas, el registro entra en **Lista de espera**.
- Al cancelar un registro en estado Registrado o Confirmado, se promueve al primero de la lista de espera por fecha de registro.
- El organizador puede promover manualmente solo si hay plaza.
- El check-in se permite desde Registrado o Confirmado y deja el registro en Asistió.
- Un registro cancelado no puede hacer check-in.
- Los estados Invitado, No asistió y Cancelado no ocupan plaza.
- Un organizador puede crear un registro en estado Invitado para una lista de invitados; no ocupa plaza hasta que se registre o confirme.
- Confirmado se usa cuando el organizador valida manualmente la participación; no es obligatorio para operar el evento.
- Después del evento, el organizador puede marcar como No asistió a los registros activos que no hicieron check-in.

### 7.3 Tareas

- Título y fecha límite son obligatorios.
- Completar una tarea guarda `FechaCompletada`; reabrirla la limpia.
- Una tarea está vencida si `FechaLimite` es anterior a hoy y su estado no es Completada.
- Las plantillas generan tareas con fecha `FechaInicio del evento − DiasAntes`.
- Aplicar una plantilla a un evento existente no duplica tareas ya generadas.

### 7.4 Notificaciones

- Solo se usan plantillas activas.
- No se duplica un recordatorio si el proceso programado corre dos veces el mismo día.
- Los envíos fallidos quedan en estado Fallido con el mensaje de error y se pueden reenviar.
- Un evento cancelado no genera recordatorios pendientes.
- Los cambios en Borrador no notifican; los cambios en Publicado o En curso sí.

---

## 8. Arquitectura de la solución

La arquitectura detallada, el modelo físico, las decisiones de escalabilidad y los diagramas Mermaid están en [`docs/ARQUITECTURA.md`](ARQUITECTURA.md). Esta sección resume las decisiones que afectan al plan.

### 8.1 Módulos Mendix

| Módulo | Contenido |
| --- | --- |
| GCS_Common | Layout, snippets, navegación, utilidades de fecha y formato |
| GCS_Events | Cliente, Región, Evento, Asistente y Registro; páginas de eventos, registro y check-in |
| GCS_Tasks | Tarea, PlantillaTarea y ComentarioTarea; tablero y vistas de tareas |
| GCS_Comms | PlantillaNotificacion y Notificacion; envío, historial y scheduled events |
| GCS_Dashboard | Calendario y tablero de indicadores; sin entidades propias |

### 8.2 Páginas principales

| Página | Propósito |
| --- | --- |
| Inicio | Accesos rápidos y resumen personal |
| Lista de eventos | Búsqueda, filtros y acceso al detalle |
| Detalle del evento | Datos, estado, enlace público, asistentes, tareas y notificaciones |
| Editar evento | Alta y edición con validaciones |
| Registro público | Formulario anónimo por enlace único |
| Check-in | Búsqueda por nombre, email o código y escaneo de QR |
| Tablero de tareas | Kanban por estado |
| Mis tareas / Vencidas | Trabajo personal y alertas |
| Plantillas de correo | Alta, edición y vista previa |
| Historial de envíos | Consulta y reenvío |
| Calendario | Vistas mensual, semanal y agenda con filtros |
| Tablero de indicadores | KPIs y gráficas |
| Clientes y regiones | Catálogos administrativos |

### 8.3 Automatizaciones

- `SE_RecordatoriosEventos`: scheduled event diario que envía recordatorios de 7 días y 24 horas.
- `SE_TareasVencidas`: scheduled event diario que avisa de tareas vencidas.
- Microflows de validación y transición para evento, registro, aforo y check-in.
- Microflow reutilizable de envío de correo con manejo de errores.
- Microflow de exportación de asistentes a CSV.
- Microflow de carga de datos semilla y datos demo.
- No se usa código Java personalizado en el MVP.

### 8.4 Ambientes y despliegue

- **Local:** desarrollo y pruebas unitarias manuales.
- **Test:** demos de sprint, pruebas de aceptación y UAT.
- **Producción:** salida controlada al final del sprint 6.
- Ramas: `main`, `sprint/<id>` y `task/<id>-<slug>`.
- Ninguna credencial de correo se guarda en el repositorio; se usan variables de entorno.

### 8.5 Requisitos no funcionales

- **Usabilidad:** flujo de registro público en menos de 2 minutos; check-in en menos de 10 segundos por asistente.
- **Rendimiento:** páginas principales en menos de 3 segundos con los datos demo; exportación en menos de 10 segundos.
- **Seguridad:** HTTPS, roles por entidad, enlace público con token y sin datos personales en logs.
- **Disponibilidad:** ambiente cloud de Mendix con respaldo estándar.
- **Compatibilidad:** navegadores modernos y uso en laptop y tableta.
- **Mantenibilidad:** módulos separados, microflows reutilizables y documentación en español.

---

## 9. Plan de sprints

El detalle de horas por tarea, responsables, capacidad, dependencias, Gantt y avance esperado está en [`docs/CRONOGRAMA.md`](CRONOGRAMA.md).

| Sprint | Fechas | Puntos | Epic principal | Entregable demostrable |
| --- | --- | --- | --- | --- |
| 2026-S45 | 2 – 13 nov 2026 | 27 | EPIC-01 Fundamentos y seguridad | Base en test: roles, navegación, catálogos y modelo de datos |
| 2026-S47 | 16 – 27 nov 2026 | 23 | EPIC-02 Gestión de eventos | Alta, publicación, clonación, búsqueda y validación de solapes |
| 2026-S49 | 30 nov – 11 dic 2026 | 27 | EPIC-03 Registro y asistentes | Registro público, aforo, lista de espera, check-in y exportación |
| 2027-S02 | 11 – 22 ene 2027 | 25 | EPIC-04 Tareas | Tareas, plantillas, kanban, vencidas y comentarios |
| 2027-S04 | 25 ene – 5 feb 2027 | 27 | EPIC-05 Comunicación | Confirmaciones, recordatorios, cambios, tareas y historial |
| 2027-S06 | 8 – 19 feb 2027 | 28 | EPIC-06 Calendario y tablero | Calendario, KPIs, UAT y salida a producción |

**Receso de fin de año:** no se planifican sprints entre el 12 de diciembre de 2026 y el 8 de enero de 2027. El sprint 2027-S02 inicia el 11 de enero.

**Totales:** 6 sprints, 52 elementos de trabajo, 157 puntos. La capacidad es una previsión de 23 a 28 puntos por sprint y se recalibra después del primer sprint con la velocidad real.

Las tarjetas se crearon sin responsable asignado para que la asignación se haga en el planning de cada sprint; el tablero muestra el trabajo disponible, las dependencias y los bloqueos.

### 9.1 Distribución por epic

| Epic | Elementos | Puntos | Sprint(s) |
| --- | --- | --- | --- |
| EPIC-01 Fundamentos y seguridad | 10 | 25 | S45 |
| EPIC-02 Gestión de eventos | 7 | 21 | S47 |
| EPIC-03 Registro y control de asistentes | 6 | 25 | S49 |
| EPIC-04 Tareas y seguimiento operativo | 7 | 21 | S02 |
| EPIC-05 Comunicación y notificaciones | 8 | 25 | S04 |
| EPIC-06 Calendario y tablero de indicadores | 4 | 15 | S06 |
| EPIC-07 Calidad, documentación y entrega | 10 | 25 | S45 a S06 |

---

## 10. Ceremonias y forma de trabajo

- **Planning:** lunes de inicio de sprint, 90 minutos. Se confirma el objetivo, se revisan criterios de aceptación y se asignan responsables.
- **Daily:** 15 minutos a las 9:00. Se habla de avance, siguiente paso y bloqueos; no se resuelven problemas en la daily.
- **Refinamiento:** miércoles de la primera semana, 60 minutos. Se preparan los elementos del siguiente sprint.
- **Review:** viernes de cierre, 60 minutos. Se demuestra el incremento en test con datos demo.
- **Retrospectiva:** después de la review, 45 minutos. Se registra en el `sprint.md` al cerrar.
- **Disponibilidad de la PO:** para dudas de alcance y aceptación durante todo el sprint.

### 10.1 Reglas del tablero

- Los estados son los cinco de scrumit: `backlog`, `todo`, `doing`, `review`, `done`.
- Un bloqueo se expresa con `blocked_by`, nunca inventando un estado `blocked`.
- Una historia no pasa a `doing` sin responsable.
- Los puntos usan la escala 1, 2, 3 y 5. Si una historia supera 5, se divide.
- No se agrega alcance a un sprint activo; la idea va al backlog y se prioriza en el siguiente planning.
- El tablero es la fuente de verdad; las conversaciones fuera del tablero se resumen en la historia.

---

## 11. Definition of Done

Una historia se considera terminada cuando:

- [ ] Cumple todos sus criterios de aceptación.
- [ ] Está probada en el ambiente de test con datos demo.
- [ ] No tiene defectos críticos ni altos abiertos.
- [ ] Fue revisada por el otro desarrollador.
- [ ] La documentación o el manual se actualizó si el comportamiento cambió.
- [ ] La PO la aceptó en la review.
- [ ] Si envía correo, se verificó la recepción en Gmail y Outlook.
- [ ] Si aplica permisos, se probó con al menos dos roles.

---

## 12. Métricas y validación

| Objetivo | Métrica | Meta | Evidencia |
| --- | --- | --- | --- |
| O1 | Solapes publicados en UAT | 0 | Casos de prueba del sprint 2 y UAT |
| O2 | Tiempo de registro público | Menos de 2 minutos | Prueba cronometrada en el sprint 3 |
| O3 | Tareas cerradas antes de la fecha límite | 90 % o más | Datos demo y tablero |
| O4 | Notificaciones disparadas en pruebas | 100 % | Historial de envíos del sprint 5 |
| O5 | Filtros de calendario disponibles | Región, tipo, cliente, estado y organizador | Demo del sprint 6 |
| O6 | Demos funcionales por sprint | 6 de 6 | Actas de review |

La medición formal se hace en la UAT del sprint 6 y se registra en el acta de aceptación.

---

## 13. Riesgos y supuestos

### 13.1 Riesgos

| Riesgo | Impacto | Mitigación | Responsable |
| --- | --- | --- | --- |
| Licencia o ambiente Mendix no disponible al inicio | Alto | Validar acceso en la primera semana del sprint 1 | Diego Kaliz |
| Límites o entregabilidad del correo | Medio | Probar Gmail y Outlook en el sprint 5; documentar límites y plan de contingencia | Diego Kaliz |
| El escaneo de QR desde cámara no es viable | Medio | Spike en el sprint 1; el check-in manual por código es obligatorio | Orlando Daniel |
| Crecimiento del alcance | Alto | Congelar el MVP; las ideas nuevas van al backlog post-MVP | Mariana Danae |
| Conflictos entre dos desarrolladores en Mendix | Medio | Módulos separados, ramas por tarea y merge diario | Mariana Angie |
| Cambios tardíos al modelo de datos | Medio | Revisión del modelo al cierre de los sprints 1 y 3 | Diego Kaliz |
| Disponibilidad de usuarios para UAT | Medio | Agendar la UAT desde el sprint 5 | Mariana Danae |
| Abuso del enlace público | Bajo | Token único, evento publicado y monitoreo; rate limiting post-MVP | Orlando Daniel |
| Complejidad de zonas horarias | Medio | Una zona por evento, sin conversión al huso del asistente | Orlando Daniel |
| Receso de fin de año | Bajo | Planificar el sprint 4 desde el 11 de enero | Mariana Angie |

### 13.2 Supuestos

- La Fase 1 de conceptualización está aprobada y el alcance de este plan es la base del MVP.
- GCS proporciona licencia y ambiente de Mendix antes del 2 de noviembre de 2026.
- GCS proporciona una cuenta SMTP antes del sprint 5.
- No se migran eventos ni asistentes históricos; el MVP inicia con datos nuevos.
- El idioma del MVP es español y la moneda es MXN.
- El equipo mantiene una capacidad media de 23 a 28 puntos por sprint.
- Los usuarios de negocio están disponibles para la UAT de febrero de 2027.
- El enlace público se comparte por correo o mensajería; no se indexa en buscadores.

---

## 14. Trazabilidad

| Objetivo | Epic | Sprint | Evidencia |
| --- | --- | --- | --- |
| O1 Reducir errores | EPIC-02, EPIC-03 | S47, S49 | Validación de solapes, aforo y lista de espera |
| O2 Agilizar registro | EPIC-03 | S49 | Formulario público, check-in y exportación |
| O3 Seguimiento de tareas | EPIC-04, EPIC-06 | S02, S06 | Kanban, vencidas y tablero |
| O4 Automatizar comunicación | EPIC-05 | S04 | Plantillas, envíos e historial |
| O5 Visibilidad de agenda | EPIC-06 | S06 | Calendario y filtros |
| O6 Entrega incremental | EPIC-07 y todos | S45 a S06 | Reviews, UAT y salida a producción |

---

## 15. Backlog post-MVP

- Integración con Outlook, Google Calendar, Teams y Zoom.
- SSO corporativo.
- Encuestas posteriores al evento.
- Envío masivo segmentado.
- Dependencias entre tareas.
- Entidad Sala y gestión de espacios.
- Auditoría con pantalla propia.
- Interfaz multiidioma.
- Aplicación móvil y check-in nativo.
- Pagos y facturación.
- Rate limiting y anti-spam del enlace público.
- Notificaciones push o por WhatsApp.
- Reportes avanzados y exportación a PDF.
- Gestión de proveedores.
- Expiración automática de la lista de espera.
- Archivo ICS y recurrencia de eventos.
- Plantillas completas de evento.

---

## 16. Operación del tablero

El tablero se guarda en este repositorio como archivos Markdown y se administra con scrumit.

```sh
scrumit board            # ver el tablero
scrumit board --ready    # ver tareas listas para tomar
scrumit validate         # validar el formato de los artefactos
```

- Los seis sprints están en estado `planned`. El **2 de noviembre de 2026** se activa `2026-S45` cambiando `state: planned` por `state: active` en `sprints/2026-S45/sprint.md`.
- Para tomar una tarea: `scrumit claim GCSEVE-1 --agent agent-<handle>`.
- Para enviar a revisión: `scrumit finish GCSEVE-1 --to review --summary "..." --checks "..."`.
- Para completar: `scrumit finish GCSEVE-1 --to done --summary "..." --checks "..."`.
- Las tareas nuevas se crean en `backlog/`; no se agregan directamente a un sprint activo.
- El formato canónico está en `.scrumit/AGENTS.md`.

**Nota de idioma:** los nombres de los campos del tablero (`id`, `status`, `type`, `points`, etc.) se mantienen en inglés porque son el formato de scrumit. Todo el contenido, los títulos, las metas y los criterios están en español.

---

## 17. Control de cambios

| Versión | Fecha | Cambio | Autor |
| --- | --- | --- | --- |
| 1.0 | 2026-10-27 | Plan inicial del MVP y creación del tablero | Mariana Danae |
