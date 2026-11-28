# Arquitectura de la Aplicación — GCSEvents

- **Proyecto:** GCSEvents
- **Versión:** 1.0
- **Fecha:** 27 de octubre de 2026
- **Complementa:** [`docs/PLAN-MVP.md`](PLAN-MVP.md)
- **Alcance:** arquitectura del MVP en Mendix, organización de componentes, estructura de la base de datos y diagramas de flujo en Mermaid.

> **Cómo leer este documento:** los bloques ` ```mermaid ` se pueden copiar directamente en [Mermaid Live Editor](https://mermaid.live) para generar los diagramas. Al final se incluyen instrucciones de uso.

---

## 1. Resumen de decisiones

La aplicación se implementa como un **monolito modular** sobre Mendix. No se usan microservicios en el MVP: el tamaño del equipo, el volumen esperado y la naturaleza low-code del proyecto hacen que un monolito bien separado por dominios sea más simple, más barato y más fácil de evolucionar.

| Decisión | Elección | Motivo |
| --- | --- | --- |
| Estilo arquitectónico | Monolito modular | Simplicidad operativa y despliegues pequeños |
| Organización | 5 módulos por dominio | Separación de responsabilidades y trabajo paralelo |
| Persistencia | PostgreSQL gestionado por Mendix | Menos operación y respaldo incluido |
| Comunicación | Outbox + scheduled events | El registro no espera al SMTP y los envíos se pueden reintentar |
| Seguridad | Roles + XPath + token público | Aislamiento por organizador y acceso anónimo controlado |
| Fechas | UTC en base de datos, zona de la región al mostrar | Evita errores de horario |
| Escalabilidad | Runtime horizontal, índices, paginación y asincronía | Crecer sin reescribir el dominio |
| Integraciones futuras | Adaptadores y API REST | Aislar Outlook, Google, Teams, Zoom y SSO |

**Lo que no se hace en el MVP:** microservicios, event sourcing, CQRS completo, colas externas, SSO, integraciones de calendario y aplicación móvil nativa. Todo eso queda como evolución, no como requisito inicial.

---

## 2. Principios y restricciones

### 2.1 Principios de diseño

1. **Simplicidad primero.** Cada componente debe resolver una necesidad del MVP; no se agrega infraestructura que el equipo no pueda operar.
2. **Separación de responsabilidades.** La presentación no contiene reglas de negocio; el dominio no conoce detalles de la interfaz.
3. **Módulos por dominio.** Eventos, tareas, comunicación y tablero tienen límites explícitos y dependencias en una sola dirección.
4. **Seguridad por diseño.** El acceso se concede por rol y por entidad; el enlace público no reutiliza sesiones internas.
5. **Asincronía para comunicación.** El registro de un asistente no depende de que el correo se envíe en ese instante.
6. **Observabilidad por defecto.** Cada cambio importante deja usuario, fecha y, cuando aplica, historial de notificación.
7. **Evolución incremental.** Primero se estabiliza el flujo operativo; después se optimiza y se integra.
8. **Bajo acoplamiento, alta cohesión.** Un módulo no escribe directamente entidades de otro; usa microflows publicados o eventos de dominio.

### 2.2 Restricciones del MVP

- Equipo de dos desarrolladores y un Product Owner.
- Mendix como plataforma low-code; sin código Java personalizado salvo justificación aprobada.
- Un solo ambiente de producción y un ambiente de test.
- Español como único idioma de interfaz.
- Sin migración de datos históricos.
- Volumen esperado: 50 clientes, 20 regiones, 500 eventos al año, 20 000 registros al año y 100 000 notificaciones al año.
- Pico esperado: 200 registros concurrentes en un evento popular.

### 2.3 Atributos de calidad

| Atributo | Estrategia | Evidencia |
| --- | --- | --- |
| Escalabilidad | Runtime horizontal, índices, paginación y proceso asíncrono de correos | Prueba de carga y revisión de planes de consulta |
| Rendimiento | Consultas por rango, filtros en servidor y caché de catálogos | Páginas principales en menos de 3 segundos con datos demo |
| Disponibilidad | Mendix Cloud, health checks y respaldos | Checklist de salida y simulacro de restauración |
| Seguridad | Roles, XPath, token público, HTTPS y secretos fuera del repositorio | Pruebas con dos organizadores y un administrador |
| Mantenibilidad | Módulos, convenciones, microflows reutilizables y ADRs | Revisión de código y documentación |
| Observabilidad | Logs, historial de notificaciones, KPIs y auditoría de sistema | Panel de operación y consultas de seguimiento |
| Evolución | Adaptadores para integraciones y API REST | Backlog post-MVP y ADRs |

---

## 3. Arquitectura general

### 3.1 Vista de componentes

```mermaid
flowchart TB
    subgraph CAN["Canales"]
        C1["Navegador web<br/>roles internos"]
        C2["Enlace público<br/>Asistente / Invitado"]
    end

    subgraph PRE["Presentación"]
        P1["Páginas internas<br/>eventos, tareas, calendario, tablero"]
        P2["Formulario público<br/>token por evento"]
    end

    subgraph APP["Aplicación"]
        A1["Nanoflows<br/>estado de página"]
        A2["Microflows<br/>casos de uso"]
        A3["Validaciones y<br/>máquinas de estado"]
        A4["Scheduled events<br/>recordatorios y vencimientos"]
        A5["Exportación CSV<br/>y generación de QR"]
    end

    subgraph DOM["Dominio"]
        D1["GCS_Common<br/>shared kernel"]
        D2["GCS_Events<br/>eventos y registros"]
        D3["GCS_Tasks<br/>tareas y plantillas"]
        D4["GCS_Comms<br/>outbox y envío"]
        D5["GCS_Dashboard<br/>calendario y KPIs"]
    end

    subgraph DAT["Datos"]
        DB[("PostgreSQL<br/>gestionado por Mendix")]
    end

    subgraph EXT["Servicios e integraciones"]
        E1["SMTP"]
        E2["Widget QR"]
        E3["Exportación CSV"]
        E4["Futuro: Outlook, Google,<br/>Teams, Zoom, SSO"]
    end

    subgraph OPS["Operación"]
        O1["Git y CI/CD"]
        O2["Ambientes<br/>local, test, producción"]
        O3["Logs, monitoreo<br/>y respaldos"]
    end

    C1 --> P1
    C2 --> P2
    P1 --> A1
    P2 --> A1
    A1 --> A2
    A2 --> A3
    A2 --> A5
    A3 --> DOM
    A4 --> D4
    DOM --> DB
    A5 --> E2
    A5 --> E3
    D4 --> E1
    D2 -.-> E4
    O1 --> O2
    O2 -.-> DB
    O3 -.-> DB
```

**Lectura del diagrama:** el navegador solo habla con la capa de presentación. Las páginas invocan nanoflows y microflows; estos aplican validaciones y máquinas de estado antes de tocar el dominio. Los módulos de dominio persisten en PostgreSQL. La comunicación con SMTP sale por `GCS_Comms`, nunca directamente desde una página. El tablero es de solo lectura.

### 3.2 Capas

| Capa | Responsabilidad | Artefactos Mendix |
| --- | --- | --- |
| Canales | Punto de entrada del usuario | Navegador, enlace público, teléfono para check-in |
| Presentación | Mostrar datos y capturar acciones | Páginas, layouts, snippets, nanoflows de UI |
| Aplicación | Orquestar casos de uso | Microflows, validaciones, máquinas de estado, scheduled events |
| Dominio | Reglas y entidades del negocio | Entidades, enumeraciones, microflows de dominio |
| Datos | Persistencia y consultas | Entidades persistentes, asociaciones, índices |
| Integraciones | Servicios externos | SMTP, QR, exportación, futuros adaptadores |
| Operación | Construir, desplegar y observar | Git, CI/CD, ambientes, logs, respaldos |

### 3.3 Organización de módulos

| Módulo | Responsabilidad | Entidades propias | Depende de |
| --- | --- | --- | --- |
| `GCS_Common` | Layout, navegación, formato de fechas, utilidades compartidas | Ninguna | Ninguno |
| `GCS_Events` | Ciclo de vida de eventos, asistentes y registros | `Cliente`, `Region`, `Evento`, `Asistente`, `Registro` | `GCS_Common` |
| `GCS_Tasks` | Tareas, plantillas y comentarios | `Tarea`, `PlantillaTarea`, `ComentarioTarea` | `GCS_Common`, `GCS_Events` |
| `GCS_Comms` | Plantillas, outbox, envío e historial de notificaciones | `PlantillaNotificacion`, `Notificacion` | `GCS_Common` |
| `GCS_Dashboard` | Calendario y tablero de indicadores, solo lectura | Ninguna | `GCS_Common`, `GCS_Events`, `GCS_Tasks`, `GCS_Comms` |

### 3.4 Reglas de dependencia

```mermaid
flowchart LR
    Common["GCS_Common<br/>shared kernel"]
    Events["GCS_Events<br/>core domain"]
    Tasks["GCS_Tasks<br/>task domain"]
    Comms["GCS_Comms<br/>notification outbox"]
    Dashboard["GCS_Dashboard<br/>read-only views"]

    Events -->|usa| Common
    Tasks -->|usa| Common
    Comms -->|usa| Common
    Dashboard -->|usa| Common

    Tasks -->|Evento| Events
    Events -->|encola| Comms
    Tasks -->|encola| Comms

    Dashboard -.->|lee| Events
    Dashboard -.->|lee| Tasks
    Dashboard -.->|lee| Comms
```

Reglas que se deben respetar en el código:

- Las dependencias apuntan hacia módulos más estables; `GCS_Common` no depende de nadie.
- `GCS_Comms` no navega a entidades de `GCS_Events` ni de `GCS_Tasks`. Recibe un **payload con IDs y datos** y guarda esos IDs como claves lógicas para trazabilidad.
- `GCS_Events` y `GCS_Tasks` **encolan** notificaciones; no envían correo directamente.
- `GCS_Dashboard` es de solo lectura. No modifica entidades de otros módulos.
- Un módulo no escribe directamente entidades de otro; usa un microflow publicado.
- No se permiten ciclos entre módulos. Si aparece uno, se extrae un contrato o se mueve la entidad compartida a `GCS_Common`.

### 3.5 Patrones aplicados

| Patrón | Uso en GCSEvents |
| --- | --- |
| Arquitectura por capas | Presentación, aplicación, dominio y datos separados |
| Monolito modular | Cinco módulos con límites explícitos y un solo despliegue |
| Máquina de estados | Estados de evento, registro y tarea |
| Outbox | `Notificacion` pendiente que luego procesa `GCS_Comms` |
| Proyección de lectura | `GCS_Dashboard` calcula KPIs sin escribir en el dominio |
| Adaptador | Integraciones futuras aisladas detrás de microflows/API |
| Idempotencia | Clave única por notificación para evitar envíos duplicados |

No se aplican patrones que no aporten al MVP, como event sourcing o microservicios. La arquitectura debe poder crecer, pero no debe cobrar complejidad por adelantado.

### 3.6 Ciclo de una petición

1. El usuario abre una página o el asistente abre el enlace público.
2. La página ejecuta un **nanoflow** para validaciones de interfaz y navegación.
3. El nanoflow invoca un **microflow de caso de uso**.
4. El microflow valida reglas de negocio, aplica la máquina de estados y persiste en una transacción.
5. Si corresponde notificar, escribe una `Notificacion` pendiente y devuelve el control sin esperar al SMTP.
6. Un **scheduled event** procesa la cola y actualiza el estado del envío.
7. El tablero y el calendario leen los datos con consultas de solo lectura.

### 3.7 Arquitectura de despliegue

```mermaid
flowchart LR
    subgraph CLIENTE["Cliente"]
        B1["Navegador web<br/>Chrome, Edge, Safari"]
        B2["Teléfono o tableta<br/>check-in"]
    end

    subgraph MENDIX["Mendix Cloud"]
        R1["Runtime web<br/>páginas y microflows"]
        R2["Scheduler<br/>scheduled events"]
        R3[("Base de datos<br/>PostgreSQL")]
        R4["Almacenamiento<br/>archivos y logs"]
    end

    subgraph EXTERNO["Servicios externos"]
        E1["SMTP"]
        E2["Widget QR"]
    end

    subgraph DEVOPS["CI/CD"]
        G1["Git"]
        G2["Pipeline de despliegue"]
        G3["Ambiente test"]
        G4["Ambiente producción"]
    end

    B1 -->|HTTPS| R1
    B2 -->|HTTPS| R1
    R1 --> R3
    R2 --> R3
    R1 --> R4
    R1 --> E1
    R2 --> E1
    B1 --> E2
    G1 --> G2
    G2 --> G3
    G2 --> G4
    G3 -->|pruebas| R1
    G4 -->|release| R1
```

**Notas de despliegue:**

- El runtime no guarda estado de negocio en memoria; los datos persistentes viven en PostgreSQL y las sesiones las gestiona la plataforma.
- El scheduler se ejecuta dentro del runtime, pero se trata como un componente lógico separado porque tiene su propio ciclo y sus propios reintentos.
- Test y producción usan la misma versión del modelo; solo cambian constantes, credenciales y datos.
- Las credenciales de SMTP se configuran por ambiente y nunca se versionan.

---

## 4. Organización de componentes

### 4.1 Presentación

| Página / componente | Rol | Módulo |
| --- | --- | --- |
| Inicio | Accesos rápidos y resumen personal | `GCS_Common` |
| Lista de eventos | Búsqueda, filtros y acceso al detalle | `GCS_Events` |
| Detalle del evento | Datos, estado, enlace público, asistentes, tareas y notificaciones | `GCS_Events` |
| Editar evento | Alta y edición con validaciones | `GCS_Events` |
| Registro público | Formulario anónimo por token | `GCS_Events` |
| Check-in | Búsqueda por nombre, email o código y escaneo de QR | `GCS_Events` |
| Tablero de tareas | Kanban por estado | `GCS_Tasks` |
| Mis tareas / Vencidas | Trabajo personal y alertas | `GCS_Tasks` |
| Plantillas de correo | Alta, edición y vista previa | `GCS_Comms` |
| Historial de envíos | Consulta y reenvío | `GCS_Comms` |
| Calendario | Vistas mensual, semanal y agenda | `GCS_Dashboard` |
| Tablero de indicadores | KPIs y gráficas | `GCS_Dashboard` |
| Clientes y regiones | Catálogos administrativos | `GCS_Events` |

La presentación usa **layouts y snippets** para evitar duplicación. Las páginas no contienen reglas de negocio; solo muestran datos y delegan acciones a microflows.

### 4.2 Aplicación

| Microflow / proceso | Disparador | Responsabilidad |
| --- | --- | --- |
| `MF_Evento_Guardar` | Alta o edición | Validar fechas, aforo, presupuesto y campos obligatorios |
| `MF_Evento_Publicar` | Acción del organizador | Validar solapes, generar token y cambiar a Publicado |
| `MF_Evento_Cancelar` | Acción del organizador | Exigir motivo, conservar registros y encolar avisos |
| `MF_Evento_Clonar` | Acción del organizador | Copiar datos y configuración sin registros ni notificaciones |
| `MF_Registro_Crear` | Registro público o interno | Validar duplicado, aforo y estado del evento |
| `MF_Registro_CambiarEstado` | Acción del organizador | Aplicar transiciones y promover lista de espera |
| `MF_Registro_CheckIn` | Pantalla de check-in | Marcar Asistió y guardar fecha |
| `MF_Tarea_CrearDesdePlantilla` | Crear o aplicar plantilla | Generar tareas con fechas relativas al evento |
| `MF_Tarea_Asignar` | Acción del organizador | Guardar responsable, prioridad y encolar aviso |
| `MF_Notificacion_Encolar` | Dominio | Crear una notificación pendiente e idempotente |
| `MF_Notificacion_Enviar` | Scheduled event | Enviar lote, reintentar y actualizar estado |
| `MF_ExportarAsistentes` | Acción del organizador | Generar CSV con filtros aplicados |
| `SE_RecordatoriosEventos` | Diario | Enviar recordatorios de 7 días y 24 horas |
| `SE_TareasVencidas` | Diario | Avisar de tareas vencidas |

Convención de nombres: `P_` páginas, `SN_` snippets, `MF_` microflows, `DS_` data sources, `ACT_` acciones, `SE_` scheduled events, `ENUM_` enumeraciones y `VAL_` validaciones.

### 4.3 Dominio

| Módulo | Entidades | Reglas principales |
| --- | --- | --- |
| `GCS_Events` | `Cliente`, `Region`, `Evento`, `Asistente`, `Registro` | Fechas coherentes, aforo, solapes, estados, token público |
| `GCS_Tasks` | `Tarea`, `PlantillaTarea`, `ComentarioTarea` | Fecha límite, prioridad, vencimiento, plantillas |
| `GCS_Comms` | `PlantillaNotificacion`, `Notificacion` | Plantillas activas, idempotencia, reintentos, historial |
| `GCS_Dashboard` | Sin entidades | Consultas de solo lectura y agregaciones |

### 4.4 Integraciones

| Integración | Tipo | Uso en el MVP | Evolución |
| --- | --- | --- | --- |
| SMTP | Salida | Confirmaciones, recordatorios, cambios y tareas | Proveedor transaccional con dominio autenticado |
| Widget QR | Cliente | Mostrar y escanear el código de registro | Check-in móvil nativo |
| CSV | Salida | Exportar asistentes | Excel/PDF y reportes programados |
| Outlook / Google Calendar | Futuro | Sincronización de agenda | Adaptador REST y webhooks |
| Teams / Zoom | Futuro | Crear reuniones y enlaces | Adaptador por proveedor |
| SSO | Futuro | Autenticación corporativa | SAML/OIDC |

Las integraciones futuras se aíslan en un módulo de adaptadores. El dominio no debe conocer los detalles de cada proveedor.

### 4.5 Seguridad

| Rol | Acceso | Regla clave |
| --- | --- | --- |
| Administrador | Todos los módulos y datos | Sin restricción dentro del MVP |
| Organizador | Sus eventos y datos relacionados | XPath por `Organizador` |
| Miembro de equipo | Eventos publicados y tareas asignadas | Solo lectura de eventos; escritura en sus tareas |
| Invitado | Formulario público de un evento | Usuario anónimo + token válido |

Controles adicionales:

- **Entidad:** reglas de acceso XPath por evento, registro, tarea y notificación.
- **Página:** menú y acciones visibles según rol; el backend también rechaza acciones no permitidas.
- **Token público:** no secuencial, asociado a un evento publicado y no cancelado.
- **Entrada:** validación de email, longitudes, fechas y enumeraciones.
- **Secretos:** variables de entorno; nunca en Git.
- **Transporte:** HTTPS en todos los ambientes.
- **Privacidad:** no se registran datos personales completos en logs; el historial de notificaciones guarda solo lo necesario.

### 4.6 Operación

- **Git:** ramas `main`, `sprint/<id>` y `task/<id>-<slug>`.
- **Ambientes:** local, test y producción.
- **CI/CD:** build, pruebas, despliegue a test, smoke test y promoción a producción.
- **Versionado:** cada release tiene notas y un punto de reversión.
- **Respaldos:** diarios, con simulacro de restauración al menos una vez por trimestre.
- **Monitoreo:** logs del runtime, errores de microflows, cola de notificaciones y salud de scheduled events.

---

## 5. Estructura de la base de datos

### 5.1 Convenciones

- Mendix genera las tablas físicas a partir de las entidades; los nombres de este documento son **nombres lógicos**.
- Claves primarias autonuméricas (`long`).
- Fechas y horas en **UTC**; la zona de la región se usa solo para mostrar.
- Dinero en `decimal(12,2)`; moneda MXN.
- Enumeraciones como valores controlados, no como texto libre.
- Campos de auditoría de Mendix en todas las entidades: `createdDate`, `changedDate`, `createdBy`, `changedBy`.
- Los eventos no se eliminan: se cancelan o finalizan. Las tareas con comentarios no se eliminan; se archivan o bloquean.
- Los catálogos (`Cliente`, `Region`) se administran solo por el rol Administrador.

### 5.2 Modelo entidad-relación

```mermaid
erDiagram
    SYSTEM_USER ||--|| USUARIO : extiende
    REGION ||--o{ USUARIO : ubica
    CLIENTE ||--o{ EVENTO : contrata
    REGION ||--o{ EVENTO : agrupa
    USUARIO ||--o{ EVENTO : organiza
    EVENTO ||--o{ REGISTRO : tiene
    ASISTENTE ||--o{ REGISTRO : participa
    EVENTO ||--o{ TAREA : requiere
    USUARIO ||--o{ TAREA : responsable
    USUARIO ||--o{ TAREA : asigna
    PLANTILLA_TAREA |o--o{ TAREA : genera
    TAREA ||--o{ COMENTARIO_TAREA : contiene
    USUARIO ||--o{ COMENTARIO_TAREA : escribe
    EVENTO |o--o{ NOTIFICACION : genera
    REGISTRO |o--o{ NOTIFICACION : recibe
    TAREA |o--o{ NOTIFICACION : origina
    PLANTILLA_NOTIFICACION ||--o{ NOTIFICACION : define

    SYSTEM_USER {
        string Email
        boolean Active
    }
    USUARIO {
        long UsuarioId PK
        string NombreCompleto
        string Email
        long RegionId FK
    }
    CLIENTE {
        long ClienteId PK
        string Nombre
        string Sector
        string Pais
        string ContactoPrincipal
    }
    REGION {
        long RegionId PK
        string Nombre
        string ZonaHorariaPorDefecto
    }
    EVENTO {
        long EventoId PK
        string Nombre
        string Descripcion
        string TipoEvento "enum TipoEvento"
        string ModalidadEvento "enum ModalidadEvento"
        datetime FechaInicio
        datetime FechaFin
        string ZonaHoraria
        string Ubicacion
        string EnlaceVirtual
        int AforoMaximo
        string EstadoEvento "enum EstadoEvento"
        decimal Presupuesto
        string EnlacePublico
        string MotivoCancelacion
        datetime FechaPublicacion
        long ClienteId FK
        long RegionId FK
        long OrganizadorId FK
    }
    ASISTENTE {
        long AsistenteId PK
        string Nombre
        string Apellidos
        string Email
        string Telefono
        string Empresa
        string Cargo
        string Pais
        string Idioma
    }
    REGISTRO {
        long RegistroId PK
        datetime FechaRegistro
        string EstadoRegistro "enum EstadoRegistro"
        string CodigoQR
        boolean CheckIn
        datetime FechaCheckIn
        string Observaciones
        long EventoId FK
        long AsistenteId FK
    }
    TAREA {
        long TareaId PK
        string Titulo
        string Descripcion
        string PrioridadTarea "enum PrioridadTarea"
        string EstadoTarea "enum EstadoTarea"
        datetime FechaLimite
        datetime FechaCompletada
        datetime FechaAsignacion
        long EventoId FK
        long ResponsableId FK
        long AsignadoPorId FK
        long PlantillaId FK
    }
    PLANTILLA_TAREA {
        long PlantillaId PK
        string Titulo
        string Descripcion
        string PrioridadTarea "enum PrioridadTarea"
        int DiasAntes
        string TipoEvento "enum TipoEvento"
        boolean Activa
    }
    COMENTARIO_TAREA {
        long ComentarioId PK
        string Texto
        datetime Fecha
        long TareaId FK
        long AutorId FK
    }
    PLANTILLA_NOTIFICACION {
        long PlantillaId PK
        string Nombre
        string TipoNotificacion "enum TipoNotificacion"
        string Asunto
        string Cuerpo
        boolean Activa
    }
    NOTIFICACION {
        long NotificacionId PK
        string Asunto
        string Mensaje
        string TipoNotificacion "enum TipoNotificacion"
        string CanalNotificacion "enum CanalNotificacion"
        string DestinatarioEmail
        string DestinatarioNombre
        datetime FechaProgramada
        datetime FechaEnvio
        string EstadoEnvio "enum EstadoEnvio"
        string Error
        string ClaveIdempotencia
        int Intentos
        long EventoId FK
        long RegistroId FK
        long TareaId FK
        long PlantillaId FK
    }
```

**Nota sobre `NOTIFICACION`:** las relaciones con `EVENTO`, `REGISTRO` y `TAREA` son **lógicas**. `GCS_Comms` guarda los IDs para trazabilidad, pero no navega a esas entidades; así se evita un ciclo de dependencias entre módulos. El historial y las pantallas resuelven los datos por ID.

### 5.3 Diccionario de tablas

| Tabla | PK | Claves foráneas | Campos de negocio | Reglas e índices |
| --- | --- | --- | --- | --- |
| `CLIENTE` | `ClienteId` | — | Nombre, Sector, Pais, ContactoPrincipal | `Nombre` obligatorio y único; índice por nombre |
| `REGION` | `RegionId` | — | Nombre, ZonaHorariaPorDefecto | `Nombre` obligatorio y único |
| `USUARIO` | `UsuarioId` | `RegionId` | NombreCompleto, Email | Email único de `System.User`; índice por región |
| `EVENTO` | `EventoId` | `ClienteId`, `RegionId`, `OrganizadorId` | Nombre, Descripción, Tipo, Modalidad, Fechas, ZonaHoraria, Ubicación, EnlaceVirtual, Aforo, Estado, Presupuesto, EnlacePublico, MotivoCancelacion, FechaPublicacion | `EnlacePublico` único; índices por `(Estado, FechaInicio)`, `(OrganizadorId, FechaInicio)`, `(RegionId, FechaInicio)` y `(ClienteId)` |
| `ASISTENTE` | `AsistenteId` | — | Nombre, Apellidos, Email, Teléfono, Empresa, Cargo, Pais, Idioma | Índice por `Email`; la unicidad por evento se valida en microflow |
| `REGISTRO` | `RegistroId` | `EventoId`, `AsistenteId` | FechaRegistro, Estado, CodigoQR, CheckIn, FechaCheckIn, Observaciones | `CodigoQR` único; índice por `(EventoId, Estado)` y `(EventoId, FechaRegistro)`; regla de negocio: un registro activo por evento y asistente |
| `TAREA` | `TareaId` | `EventoId`, `ResponsableId`, `AsignadoPorId`, `PlantillaId` | Título, Descripción, Prioridad, Estado, Fecha límite, Fecha completada, Fecha asignación | Índices por `(ResponsableId, Estado, FechaLimite)` y `(EventoId, Estado)` |
| `PLANTILLA_TAREA` | `PlantillaId` | — | Título, Descripción, Prioridad, DiasAntes, TipoEvento, Activa | Índice por `(TipoEvento, Activa)` |
| `COMENTARIO_TAREA` | `ComentarioId` | `TareaId`, `AutorId` | Texto, Fecha | Índice por `(TareaId, Fecha)`; no se elimina una tarea con comentarios |
| `PLANTILLA_NOTIFICACION` | `PlantillaId` | — | Nombre, Tipo, Asunto, Cuerpo, Activa | Índice por `(TipoNotificacion, Activa)` |
| `NOTIFICACION` | `NotificacionId` | `PlantillaId`; IDs lógicos `EventoId`, `RegistroId`, `TareaId` | Asunto, Mensaje, Tipo, Canal, Destinatario, FechaProgramada, FechaEnvio, EstadoEnvio, Error, ClaveIdempotencia, Intentos | `ClaveIdempotencia` única; índice por `(EstadoEnvio, FechaProgramada)` y por cada ID lógico |

### 5.4 Enumeraciones

| Enumeración | Valores |
| --- | --- |
| `TipoEvento` | Conferencia, Capacitación, Webinar, Reunión ejecutiva |
| `ModalidadEvento` | Presencial, Virtual, Híbrido |
| `EstadoEvento` | Borrador, Publicado, En curso, Finalizado, Cancelado |
| `EstadoRegistro` | Invitado, Registrado, Confirmado, Lista de espera, Asistió, No asistió, Cancelado |
| `PrioridadTarea` | Alta, Media, Baja |
| `EstadoTarea` | Pendiente, En progreso, Bloqueada, Completada |
| `TipoNotificacion` | Confirmación, Lista de espera, Recordatorio, Cambio, Cancelación, Asignación de tarea, Tarea vencida |
| `CanalNotificacion` | Correo |
| `EstadoEnvio` | Pendiente, Enviado, Fallido |

### 5.5 Índices y restricciones

| Tabla | Índice / restricción | Propósito |
| --- | --- | --- |
| `EVENTO` | Único `EnlacePublico` | Evitar enlaces ambiguos |
| `EVENTO` | `(Estado, FechaInicio)` | Lista y calendario por estado y fecha |
| `EVENTO` | `(OrganizadorId, FechaInicio)` | Agenda del organizador |
| `EVENTO` | `(RegionId, FechaInicio)` | Filtro por región |
| `REGISTRO` | Único `CodigoQR` | Check-in sin colisiones |
| `REGISTRO` | `(EventoId, Estado)` | Aforo y lista de espera |
| `REGISTRO` | `(EventoId, FechaRegistro)` | Orden FIFO de promoción |
| `ASISTENTE` | `Email` | Búsqueda y detección de duplicados |
| `TAREA` | `(ResponsableId, Estado, FechaLimite)` | Mis tareas y vencidas |
| `TAREA` | `(EventoId, Estado)` | Tareas por evento |
| `NOTIFICACION` | Único `ClaveIdempotencia` | Evitar envíos duplicados |
| `NOTIFICACION` | `(EstadoEnvio, FechaProgramada)` | Procesamiento por lote |
| `COMENTARIO_TAREA` | `(TareaId, Fecha)` | Hilo cronológico |
| `PLANTILLA_TAREA` | `(TipoEvento, Activa)` | Plantillas disponibles |
| `PLANTILLA_NOTIFICACION` | `(TipoNotificacion, Activa)` | Plantilla vigente por tipo |

### 5.6 Integridad y concurrencia

- **Validaciones:** se ejecutan en microflows y en reglas `before commit`; la interfaz no es la única defensa.
- **Aforo:** el microflow de registro vuelve a contar los registros activos dentro de la transacción antes de confirmar. Para el MVP se usa conteo con bloqueo optimista; si el volumen crece, se mantiene un contador `PlazasOcupadas` reconciliable.
- **Lista de espera:** se promueve por `FechaRegistro` ascendente, dentro de la misma transacción de la cancelación.
- **Duplicados:** se busca al asistente por email y se valida que no tenga un registro activo en el evento.
- **Idempotencia:** `ClaveIdempotencia` se calcula como combinación de tipo, evento, destinatario y fecha programada; si ya existe, no se vuelve a encolar.
- **Reintentos:** `Notificacion.Intentos` limita los reintentos y `Error` guarda el último fallo.
- **Borrado:** los eventos se cancelan; las tareas con comentarios no se eliminan. Esto preserva el historial y los KPIs.
- **Auditoría:** los campos de sistema de Mendix y el historial de notificaciones son la fuente de verdad.

### 5.7 Ciclo de vida y retención

| Dato | Retención recomendada | Tratamiento |
| --- | --- | --- |
| Eventos y registros | 5 años | Archivar o anonimizar datos personales al finalizar |
| Notificaciones | 12 meses | Purgar las enviadas; conservar agregados |
| Tareas y comentarios | Con el evento | Archivar junto con el evento |
| Logs técnicos | 90 días | Rotación automática |
| Respaldos | 30 días | Restauración probada |

La retención exacta debe validarse con las políticas de GCS y la normativa aplicable de protección de datos.

### 5.8 Escalabilidad de datos

- Índices para las consultas de lista, calendario, aforo y tareas vencidas.
- Paginación y filtros en servidor; nunca cargar todos los registros en una página.
- Exportaciones por lotes para no agotar memoria.
- Agregaciones del tablero calculadas en consultas de solo lectura; si crecen, se materializan en una tabla de resumen.
- Partición lógica por región y año cuando el volumen lo justifique; no es necesaria en el MVP.
- Archivo de eventos cerrados y notificaciones antiguas para mantener las tablas operativas pequeñas.

---

## 6. Escalabilidad y rendimiento

### 6.1 Supuestos de carga

| Dimensión | Supuesto |
| --- | --- |
| Clientes | 50 |
| Regiones | 20 |
| Eventos por año | 500 |
| Registros por año | 20 000 |
| Notificaciones por año | 100 000 |
| Usuarios internos | 100 |
| Pico de registros concurrentes | 200 |

Con estos números, el MVP no necesita microservicios ni una base distribuida. La prioridad es evitar consultas sin índice y envíos síncronos.

### 6.2 Estrategia de escalabilidad

1. **Escalar el runtime horizontalmente** en Mendix Cloud; la aplicación no guarda estado en memoria.
2. **Optimizar consultas** con índices, paginación y filtros en servidor.
3. **Sacar el correo del camino crítico** con outbox y scheduled events.
4. **Cachear catálogos** de regiones, clientes y plantillas; invalidar al cambiar.
5. **Separar lectura de escritura** en el tablero mediante consultas de solo lectura.
6. **Archivar datos** históricos para mantener tablas operativas pequeñas.
7. **Medir antes de optimizar:** logs, tiempos de microflows y planes de consulta.

### 6.3 Límites y evolución

| Síntoma | Primera acción | Evolución |
| --- | --- | --- |
| Listas lentas | Índices y paginación | Réplica de lectura |
| Registro con picos | Cola de registros y contador de aforo | Servicio dedicado de registro |
| Correos lentos o fallidos | Outbox y reintentos | Proveedor transaccional y cola externa |
| Tablero pesado | Consultas agregadas y caché | Tabla de resumen o almacén analítico |
| Muchos eventos históricos | Archivo por año | Partición por región/año |
| Varias regiones con requisitos de datos | Separación lógica por región | Instancias o bases regionales |

La regla es **no introducir microservicios hasta que un límite de dominio estable y medido lo justifique**. El monolito modular permite extraer un módulo sin reescribir todo.

---

## 7. Mejores prácticas de diseño

### 7.1 Código y modelado

- Reglas de negocio en microflows de dominio, no en páginas ni nanoflows.
- Validaciones repetibles en `before commit` y en microflows de caso de uso.
- Enumeraciones en lugar de cadenas mágicas.
- Nombres claros y consistentes: `MF_`, `DS_`, `ACT_`, `SE_`, `P_`, `SN_`.
- Snippets y sub-microflows para evitar duplicación.
- Entidades no persistentes para modelos de vista complejos.
- Transacciones cortas; no llamar al SMTP dentro de una transacción de registro.
- Manejo de errores con mensajes para el usuario y detalle técnico en logs.

### 7.2 Seguridad

- Aplicar el principio de menor privilegio en roles y reglas XPath.
- Validar y normalizar toda entrada del formulario público.
- No confiar en el token como única defensa: validar también el estado del evento.
- No registrar contraseñas, tokens completos ni datos personales innecesarios.
- Gestionar secretos por ambiente.
- Revisar permisos en cada historia que agregue una página o entidad.
- Considerar rate limiting y captcha como evolución del enlace público.

### 7.3 Pruebas

- Pruebas de microflows para validaciones, estados, aforo y lista de espera.
- Pruebas de integración con SMTP en test.
- Pruebas de concurrencia para el último lugar disponible.
- Pruebas de permisos con dos organizadores y un administrador.
- Pruebas de UI en laptop y tableta.
- UAT con usuarios de negocio antes de producción.

### 7.4 DevOps

- Ramas por tarea y sprint; merges pequeños y revisados.
- Pipeline: build, pruebas, despliegue a test, smoke test y promoción.
- Versionado y notas de release.
- Respaldo antes de cada despliegue a producción.
- Plan de reversión documentado.

### 7.5 Documentación

- ADRs para decisiones que cambian la arquitectura.
- Diccionario de datos y reglas de negocio actualizados.
- Runbook de operación y soporte.
- Diagramas Mermaid versionados junto con el código.

### 7.6 Observabilidad

- Logs con identificador de correlación para envíos.
- Historial de notificaciones consultable por evento y destinatario.
- Alertas por fallos repetidos de SMTP y por scheduled events detenidos.
- KPIs de inscritos, asistencia, tareas vencidas y cola de envíos.
- Auditoría de cambios de estado con usuario y fecha.

### 7.7 Privacidad

- Minimizar datos personales: solo los necesarios para operar el evento.
- Controlar acceso a asistentes por evento.
- Definir retención y anonimización.
- No usar datos reales en ambientes de desarrollo.
- Documentar el tratamiento de datos con GCS.

---

## 8. Decisiones de arquitectura (ADR)

| ID | Decisión | Contexto | Consecuencia |
| --- | --- | --- | --- |
| ADR-01 | Monolito modular en Mendix | Equipo pequeño, MVP y low-code | Menos complejidad operativa; se puede extraer un módulo después |
| ADR-02 | Cinco módulos por dominio | Necesidad de trabajo paralelo y límites claros | Requiere disciplina de dependencias y revisiones |
| ADR-03 | Outbox + scheduled events para notificaciones | El correo no debe bloquear el registro | Envío asíncrono, reintentos e idempotencia |
| ADR-04 | Registro público con rol anónimo y token | Asistentes sin cuenta corporativa | Superficie de ataque acotada; requiere validar token y estado |
| ADR-05 | Fechas en UTC y zona de región al mostrar | Operación multi-región | Menos errores; sin conversión al huso del asistente en el MVP |
| ADR-06 | PostgreSQL gestionado por Mendix | Menos operación y respaldo incluido | Dependencia de la plataforma; índices y consultas siguen siendo responsabilidad del equipo |
| ADR-07 | Sin Java personalizado en el MVP | Mantener el bajo código y la mantenibilidad | Si un requisito no se cubre, se evalúa una extensión justificada |
| ADR-08 | Cancelar eventos, no eliminarlos | Auditoría, KPIs e historial | Crecimiento de datos; se mitiga con archivo y retención |
| ADR-09 | Tablero de solo lectura | Evitar acoplamiento y escrituras accidentales | Consultas agregadas y posible caché |
| ADR-10 | Adaptadores para integraciones futuras | No acoplar el dominio a Outlook, Google, Teams o Zoom | Más trabajo inicial en el adaptador, menos deuda después |

---

## 9. Diagramas de flujo

> Mermaid no implementa BPMN 2.0 de forma nativa. Los siguientes diagramas usan **carriles (subgrafos) y compuertas** con estilo BPMN para describir la interacción. Cada bloque se puede copiar en Mermaid Live Editor.

### 9.1 Flujo de creación de un evento

**Actores:** Organizador y aplicación.
**Disparador:** el organizador decide crear un evento nuevo o clonar uno existente.
**Resultado:** evento en Borrador o Publicado, con enlace público si se publica.

```mermaid
flowchart TD
    subgraph ORG["Organizador"]
        O1(["Inicio"])
        O2{"¿Crear desde cero<br/>o clonar?"}
        O3["Capturar o ajustar<br/>datos del evento"]
        O4["Corregir datos"]
        O5["Seleccionar evento origen"]
        O6["Revisar eventos<br/>en conflicto"]
        O7{"¿Publicar ahora?"}
        O8["Cerrar y continuar<br/>en Borrador"]
        O9(["Fin"])
    end

    subgraph APP["Aplicación"]
        A1["Validar campos obligatorios,<br/>fechas, aforo y presupuesto"]
        A2{"¿Datos válidos?"}
        A3["Guardar Borrador"]
        A4["Validar solape de organizador<br/>y ubicación"]
        A5{"¿Hay conflicto?"}
        A6["Generar enlace público<br/>con token único"]
        A7["Cambiar a Publicado<br/>y registrar usuario y fecha"]
        A8["Copiar datos generales<br/>y configuración"]
    end

    O1 --> O2
    O2 -->|Nuevo| O3
    O2 -->|Clonar| O5 --> A8 --> O3
    O3 --> A1 --> A2
    A2 -->|No| O4 --> O3
    A2 -->|Sí| A3 --> O7
    O7 -->|No| O8 --> O9
    O7 -->|Sí| A4 --> A5
    A5 -->|Sí| O6 --> O3
    A5 -->|No| A6 --> A7 --> O9
```

**Reglas representadas:**

- El borrador se guarda antes de validar el solape; un conflicto bloquea la publicación, no la edición.
- No se publica sin fechas, aforo, cliente, región y organizador.
- El enlace público se genera solo al publicar y usa un token no secuencial.
- El evento no se elimina; se cancela en otro flujo.

### 9.2 Flujo de registro y seguimiento de asistentes

#### 9.2.1 Registro público, aforo y lista de espera

**Actores:** Asistente/Invitado, aplicación y organizador.
**Disparador:** el asistente abre el enlace público de un evento publicado.
**Resultado:** registro confirmado, registro en lista de espera o aviso de duplicado.

```mermaid
flowchart TD
    subgraph ASIS["Asistente / Invitado"]
        A1(["Inicio"])
        A2["Abrir enlace público"]
        A3["Completar formulario"]
        A4["Corregir datos"]
        A5["Ver confirmación<br/>y código"]
        A6(["Fin"])
    end

    subgraph APP["Aplicación"]
        B1["Validar enlace, evento<br/>publicado y campos"]
        B2{"¿Datos válidos?"}
        B3{"¿Email con registro<br/>activo en el evento?"}
        B4["Mostrar código existente"]
        B5{"¿Hay plazas?"}
        B6["Crear Registro<br/>Estado = Registrado"]
        B7["Crear Registro<br/>Estado = Lista de espera"]
        B8["Encolar correo de<br/>confirmación o espera"]
    end

    subgraph ORG["Organizador"]
        C1["Monitorear ocupación<br/>y lista de espera"]
        C2["Registrar cancelación"]
        C3["Cambiar registro<br/>a Cancelado"]
        C4{"¿Se libera plaza?"}
        C5["Promover primero<br/>de lista de espera"]
        C6["Encolar correo<br/>de promoción"]
    end

    A1 --> A2 --> B1 --> B2
    B2 -->|No| A4 --> A3
    B2 -->|Sí| B3
    B3 -->|Sí| B4 --> A5
    B3 -->|No| B5
    B5 -->|Sí| B6 --> B8 --> A5 --> A6
    B5 -->|No| B7 --> B8
    C1 --> C2 --> C3 --> C4
    C4 -->|Sí| C5 --> C6
    C4 -->|No| C1
    B6 -.->|ocupa plaza| C1
    B7 -.->|en espera| C1
```

**Reglas representadas:**

- Un email no puede tener dos registros activos en el mismo evento.
- Si hay plazas, el registro nace en Registrado; si no, en Lista de espera.
- La cancelación de un registro que ocupa plaza promueve al primero de la lista por fecha.
- El correo se encola; no bloquea la respuesta al asistente.

#### 9.2.2 Check-in

**Actores:** Organizador y aplicación.
**Disparador:** llega el día del evento.
**Resultado:** asistencia registrada para un asistente.

```mermaid
flowchart TD
    subgraph ORG["Organizador"]
        A1(["Día del evento"])
        A2["Abrir pantalla<br/>de check-in"]
        A3["Buscar por nombre,<br/>email o código"]
        A4["Escanear QR"]
        A5["Ver datos del asistente"]
        A6["Confirmar check-in"]
        A9(["Fin de la iteración"])
    end

    subgraph APP["Aplicación"]
        B1{"¿Registro encontrado?"}
        B2{"¿Estado activo?"}
        B3{"¿Ya tiene check-in?"}
        B4["Mostrar hora existente"]
        B5["Cambiar a Asistió<br/>y guardar fecha"]
        B6["Actualizar KPIs<br/>y auditoría"]
        B8["Mostrar mensaje<br/>de estado no válido"]
        B9["Mostrar mensaje<br/>de registro no encontrado"]
    end

    A1 --> A2 --> A3 --> B1
    A3 --> A4 --> B1
    B1 -->|No| B9 --> A3
    B1 -->|Sí| A5 --> B2
    B2 -->|No| B8 --> A3
    B2 -->|Sí| B3
    B3 -->|Sí| B4 --> A9
    B3 -->|No| A6 --> B5 --> B6 --> A9
```

**Reglas representadas:**

- Solo se hace check-in de registros activos (Registrado o Confirmado).
- Un registro ya marcado muestra la hora y no se duplica.
- El diagrama muestra una iteración; el organizador repite la búsqueda o el escaneo por cada asistente.
- Si el registro no existe o no está activo, se muestra un mensaje y se vuelve a la búsqueda.

#### 9.2.3 Cierre y exportación

**Actores:** Organizador y aplicación.
**Disparador:** el evento termina.
**Resultado:** no asistidos marcados y listado exportado.

```mermaid
flowchart TD
    subgraph ORG["Organizador"]
        A1(["Fin del evento"])
        A2["Marcar No asistió<br/>a registros activos"]
        A3["Exportar listado"]
        A4(["Fin"])
    end

    subgraph APP["Aplicación"]
        B1["Registrar No asistió"]
        B2["Actualizar KPIs<br/>y auditoría"]
        B3["Generar CSV<br/>con filtros"]
    end

    A1 --> A2 --> B1 --> B2 --> A3 --> B3 --> A4
```

**Reglas representadas:**

- Solo se marcan como No asistió los registros activos que no hicieron check-in.
- La exportación usa los filtros aplicados en la lista.
- El archivo no incluye datos de otros eventos y respeta los permisos del rol.

### 9.3 Flujo de asignación y gestión de tareas

**Actores:** Organizador, responsable de la tarea, aplicación y proceso programado.
**Disparador:** el evento requiere preparación o se aplica una plantilla.
**Resultado:** tareas asignadas, seguidas y completadas; vencidas notificadas.

```mermaid
flowchart TD
    subgraph ORG["Organizador"]
        A1(["Inicio"])
        A2["Abrir evento"]
        A3{"¿Aplicar plantilla?"}
        A4["Seleccionar plantilla"]
        A5["Crear tarea manual"]
        A6["Asignar responsable,<br/>prioridad y fecha límite"]
        A7["Revisar tablero<br/>y tareas vencidas"]
        A8["Reasignar o desbloquear"]
        A9["Cerrar evento"]
        A10(["Fin"])
    end

    subgraph APP["Aplicación"]
        B1["Generar tareas con<br/>fecha = evento - días"]
        B2["Validar título,<br/>fecha y responsable"]
        B3["Guardar tarea<br/>Estado = Pendiente"]
        B4["Encolar correo<br/>de asignación"]
        B5["Guardar estado<br/>y fecha"]
        B6["Guardar Bloqueada<br/>y notificar"]
    end

    subgraph RES["Responsable"]
        C1["Ver Mis tareas o kanban"]
        C2{"¿Puede avanzar?"}
        C3["Mover a En progreso"]
        C4["Comentar y marcar<br/>Bloqueada"]
        C5["Completar tarea"]
        C6["Reabrir tarea"]
    end

    subgraph SCH["Proceso programado"]
        S1(["Scheduled event diario"])
        S2{"¿Fecha límite vencida<br/>y estado distinto de Completada?"}
        S3["Encolar aviso al responsable<br/>y al organizador"]
        S4(["Fin del proceso"])
    end

    A1 --> A2 --> A3
    A3 -->|Sí| A4 --> B1 --> A6
    A3 -->|No| A5 --> A6
    A6 --> B2 --> B3 --> B4 --> C1
    C1 --> C2
    C2 -->|Sí| C3 --> C5 --> B5 --> A7
    C2 -->|No| C4 --> B6 --> A7
    A7 -->|Reasignar| A8 --> A6
    A7 -->|Cerrar| A9 --> A10
    C6 --> C3
    S1 --> S2
    S2 -->|Sí| S3 --> A7
    S2 -->|No| S4
```

**Reglas representadas:**

- La plantilla genera tareas con fecha calculada desde la fecha del evento.
- La tarea nace Pendiente y sin responsable hasta que el organizador la asigna.
- El responsable puede avanzar, bloquear, completar o reabrir según sus permisos.
- Los comentarios se pueden agregar en cualquier estado; el diagrama los muestra al bloquear.
- El proceso diario detecta vencidas y avisa al responsable y al organizador.
- El organizador puede reasignar o desbloquear desde el tablero.

### 9.4 Flujo asíncrono de notificaciones

**Actores:** microflow de dominio, `GCS_Comms`, base de datos, scheduled event y SMTP.
**Objetivo:** desacoplar el registro y las tareas del envío de correo, con reintentos e idempotencia.

```mermaid
sequenceDiagram
    autonumber
    participant UI as Página o microflow
    participant COM as GCS_Comms
    participant DB as Base de datos
    participant SE as Scheduled event
    participant SMTP as Servidor SMTP

    UI->>COM: Encolar notificación (tipo, destinatario, variables)
    COM->>COM: Renderizar plantilla y calcular clave de idempotencia
    COM->>DB: Guardar Notificacion (Pendiente)
    SE->>DB: Buscar pendientes y recordatorios
    SE->>COM: Procesar lote
    COM->>SMTP: Enviar correo
    SMTP-->>COM: Resultado
    COM->>DB: Actualizar Enviado o Fallido
    Note over COM,DB: Si falla, se reintenta con la misma clave y no se duplica
```

**Reglas representadas:**

- El registro y la asignación de tareas solo encolan; no esperan al SMTP.
- La clave de idempotencia evita duplicados si el proceso corre dos veces.
- Los fallos quedan en estado Fallido con el error y se pueden reintentar.
- El historial permite saber qué se envió, a quién y cuándo.

---

## 10. Trazabilidad con el plan

| Módulo / componente | Epic | Sprint |
| --- | --- | --- |
| `GCS_Common`, seguridad base, ambientes | EPIC-01 | 2026-S45 |
| `GCS_Events`, eventos | EPIC-02 | 2026-S47 |
| `GCS_Events`, registro y asistentes | EPIC-03 | 2026-S49 |
| `GCS_Tasks` | EPIC-04 | 2027-S02 |
| `GCS_Comms` | EPIC-05 | 2027-S04 |
| `GCS_Dashboard`, calendario y KPIs | EPIC-06 | 2027-S06 |
| Pruebas, UAT, manual y despliegue | EPIC-07 | 2026-S45 a 2027-S06 |

---

## 11. Glosario

| Término | Significado |
| --- | --- |
| Aforo | Número máximo de asistentes que ocupan plaza en un evento |
| Lista de espera | Registros que esperan una plaza liberada |
| Outbox | Cola de notificaciones pendientes que se procesa después |
| Token público | Identificador no adivinable del enlace de registro |
| Scheduled event | Proceso programado de Mendix para recordatorios y vencimientos |
| XPath | Lenguaje de reglas de acceso por entidad en Mendix |
| Runtime | Proceso de Mendix que ejecuta páginas y microflows |
| Proyección de lectura | Vista de solo lectura para calendario y KPIs |
| Idempotencia | Propiedad que evita repetir un envío o una operación |
| ADR | Architecture Decision Record |

---

## 12. Cómo usar los diagramas en Mermaid

1. Abre [Mermaid Live Editor](https://mermaid.live).
2. Copia el contenido de un bloque ` ```mermaid ` de este documento.
3. Pégalo en el panel de código.
4. Exporta el diagrama como SVG o PNG.
5. Si cambias el diagrama, actualiza el bloque en este documento; el código es la fuente de verdad.

**Recomendación para la entrega:** exporta los diagramas a SVG para conservar la calidad y adjunta también el enlace o el código Mermaid. Así el documento se puede revisar y el diagrama se puede regenerar.
