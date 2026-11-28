# Metodologias Agiles: Avance de Proyecto

# **Aplicación de Gestión de Eventos GCS**

### Equipos:

* Mariana Danae \- Product Owner  
* Mariana Angie \- Scrum Master  
* Diego Kaliz \- Development Team  
* Orlando Daniel \- Development Team

## **FASE 1 – Conceptualización y planificación**

### **1\. Objetivos y funcionalidades clave**

**Objetivo general**  
 Centralizar y automatizar la gestión del ciclo de vida de los eventos corporativos de GCS, sustituyendo las hojas de cálculo y los correos manuales por una aplicación low-code en Mendix.

**Objetivos específicos**

| \# | Objetivo | Indicador de éxito (KPI) |
| ----- | ----- | ----- |
| O1 | Reducir errores de planificación (duplicidades, solapes, datos inconsistentes) | \-80 % de incidencias de planificación |
| O2 | Agilizar el registro de asistentes | Registro en \< 2 min; 0 captura manual |
| O3 | Mejorar el seguimiento de tareas internas | ≥ 90 % de tareas cerradas antes de la fecha límite |
| O4 | Automatizar la comunicación | 100 % de cambios/recordatorios notificados automáticamente |
| O5 | Dar visibilidad global de la agenda | Calendario único por región, tipo y estado |
| O6 | Entregar valor de forma incremental (Agile) | Sprints de 2 semanas con entregables demostrables |

### **2\. Funcionalidades principales**

**2.1 Creación y gestión de eventos**

* Alta, edición, clonación y cancelación de eventos.  
* Atributos: nombre, tipo (conferencia, capacitación, webinar, reunión ejecutiva), fecha/hora, zona horaria, modalidad (presencial/virtual/híbrido), ubicación o enlace, aforo, cliente, presupuesto.  
* Estados del evento: *Borrador → Publicado → En curso → Finalizado → Cancelado*.  
* Validaciones: aforo, fechas coherentes, evitar solape de sala/organizador.

**2.2 Registro y seguimiento de asistentes**

* Formulario de registro (interno y público mediante enlace).  
* Estados: *Invitado, Registrado, Confirmado, Lista de espera, Asistió, No asistió, Cancelado*.  
* Control de aforo y lista de espera automática.  
* Check-in (manual o con código QR) y exportación de listados.

**2.3 Asignación y seguimiento de tareas**

* Tareas por evento con responsable, prioridad, fecha límite y estado (*Pendiente, En progreso, Bloqueada, Completada*).  
* Plantillas de tareas por tipo de evento.  
* Tablero Kanban y panel de tareas vencidas.  
* Comentarios y notificaciones al asignar o vencer una tarea.

**2.4 Comunicación y notificaciones**

* Plantillas de correo (confirmación, recordatorio, cambio, cancelación, encuesta posterior).  
* Disparadores automáticos: registro, cambio de fecha/lugar, recordatorio (7 días / 24 h antes).  
* Envío masivo segmentado y registro histórico de envíos.

**2.5 Calendario**

* Vistas mensual, semanal y de agenda.  
* Filtros por región, tipo, cliente, estado y organizador.  
* Soporte de zonas horarias y código de color por tipo.

**Funcionalidades transversales**

* Roles y seguridad: *Administrador, Organizador, Miembro de equipo, Asistente/Invitado*.  
* Dashboard con KPIs (inscritos, asistencia, tareas pendientes).  
* Auditoría de cambios, multi-región e idioma (i18n).  
* Integraciones futuras: Outlook/Google Calendar, Teams/Zoom, SSO.

## **2\. Diseño del modelo de datos**

### **2.1 Entidades y atributos**

**Evento**  
 EventoId (autonumber), Nombre, Descripcion, Tipo (enum), Modalidad (enum), FechaInicio, FechaFin, ZonaHoraria, Ubicacion, EnlaceVirtual, AforoMaximo, Estado (enum), Presupuesto, FechaCreacion, FechaCambio  
**Asistente**  
 AsistenteId, Nombre, Apellidos, Email, Telefono, Empresa, Cargo, Pais, Idioma  
**Registro** (entidad de asociación Evento–Asistente)  
 RegistroId, FechaRegistro, Estado (enum), CodigoQR, CheckIn (bool), FechaCheckIn, Observaciones  
**Tarea**  
 TareaId, Titulo, Descripcion, Prioridad (enum), Estado (enum), FechaLimite, FechaCompletada  
**Notificacion**  
 NotificacionId, Asunto, Mensaje, Tipo (enum), Canal (enum), FechaProgramada, FechaEnvio, EstadoEnvio (enum)  
**PlantillaNotificacion**  
 PlantillaId, Nombre, Tipo, Asunto, Cuerpo  
**Cliente**  
 ClienteId, Nombre, Sector, Pais, ContactoPrincipal  
**Region**  
 RegionId, Nombre, ZonaHorariaPorDefecto  
**Usuario / Miembro de equipo** (se extiende de System.User de Mendix)  
 NombreCompleto, Email, Rol (via UserRole)

### **2.2 Relaciones**

| Relación | Cardinalidad | Descripción |
| ----- | ----- | ----- |
| Cliente → Evento | 1 : N | Un cliente contrata muchos eventos |
| Region → Evento | 1 : N | Cada evento pertenece a una región |
| Usuario (organizador) → Evento | 1 : N | Un organizador responsable por evento |
| Evento ↔ Asistente | N : M | Resuelta mediante **Registro** |
| Evento → Registro | 1 : N | Un evento tiene muchos registros |
| Asistente → Registro | 1 : N | Un asistente participa en varios eventos |
| Evento → Tarea | 1 : N | Un evento tiene muchas tareas |
| Usuario → Tarea (responsable) | 1 : N | Una tarea tiene un responsable |
| Tarea → Tarea (dependencia) | N : M (opcional) | Tareas predecesoras |
| Evento → Notificacion | 1 : N | Notificaciones asociadas al evento |
| Notificacion ↔ Registro/Asistente | N : M | Destinatarios de cada envío |
| PlantillaNotificacion → Notificacion | 1 : N | Origen del contenido |

### **2.3 Consideraciones de implementación en Mendix**

* **Enumeraciones**: Tipo y Estado del evento, Estado del registro, Prioridad y Estado de tarea, Canal y Tipo de notificación.  
* **Asociaciones**: *Reference* (1:N) y *Reference Set* (N:M) para Notificación–Registro; la N:M Evento–Asistente se modela con la entidad **Registro** para guardar atributos propios.  
* Atributos calculados (microflows): PlazasDisponibles \= AforoMaximo – count(Registros confirmados).  
* **Validaciones**: regla de que FechaFin \> FechaInicio y control de aforo en *before commit*.  
* **Seguridad**: reglas de acceso por entidad (XPath), p. ej. un Organizador solo ve sus eventos.  
* **Automatización**: *Scheduled events* para recordatorios y *Business events/microflows after commit* para notificar cambios.  
* Auditoría: entidad de log o los atributos changedDate/changedBy del sistema.