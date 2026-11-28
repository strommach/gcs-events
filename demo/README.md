# Prototipo de referencia — GCSEvents

Wireframe navegable de alta fidelidad para la aplicación de gestión de eventos de GCS. Sirve como **referencia visual y funcional** para construir el MVP en Mendix: muestra pantallas, estados, permisos, validaciones y escenarios con datos ficticios.

> Este prototipo no es producción. No tiene backend, autenticación, SMTP ni persistencia. Al recargar la página, los datos vuelven a su estado inicial.

---

## Cómo ejecutarlo

```sh
cd demo
pnpm install
pnpm dev
```

Abre la URL que imprime Vite (por defecto `http://localhost:5173`). Para una compilación estática:

```sh
pnpm build
pnpm preview
```

---

## Cómo recorrerlo

1. **Cambia el rol** con el selector `Vista` de la barra superior:
   - `Administrador`: todos los módulos y datos.
   - `Organizador`: solo sus eventos, tareas y envíos.
   - `Miembro de equipo`: eventos publicados y tareas asignadas; sin catálogos ni comunicación.
   - `Invitado`: solo el formulario público.
2. **Activa `Notas Mendix`** en la barra superior. Cada pantalla muestra las entidades, microflows, reglas y decisiones que deben existir en la implementación real.
3. **Recorre el flujo público** desde `Eventos → Encuentro de Líderes GCS 2027 → Abrir formulario`, o directamente en `#/publico/EVT-1042`. Usa la barra inferior **Demo** para probar:
   - registro con plazas,
   - aforo lleno y lista de espera,
   - correo duplicado,
   - enlace inválido.
4. **Opera el día del evento** en `Check-in` con la Convención anual de ventas (`#/checkin/EVT-1041`): busca por nombre, correo o código y acredita asistentes.
5. **Prueba el resto de interacciones**: arrastra tarjetas en el kanban, abre una tarea y comenta, promueve la lista de espera, copia el enlace público, exporta asistentes a CSV, alterna las vistas del calendario y pulsa `⌘K` / `Ctrl+K` para buscar.

---

## Mapa de pantallas

| Ruta | Pantalla | Rol | Referencia en la documentación |
| --- | --- | --- | --- |
| `#/inicio` | Inicio personal | Todos los internos | PLAN-MVP §8.2 |
| `#/eventos` | Lista, búsqueda y filtros de eventos | Todos los internos | EPIC-02 / GCSEVE-15 |
| `#/eventos/EVT-1042` | Detalle del evento con pestañas | Todos los internos | GCSEVE-17 |
| `#/eventos/EVT-1042/editar` | Alta y edición de evento | Administrador / Organizador | GCSEVE-12 |
| `#/checkin/EVT-1041` | Check-in manual y QR simulado | Administrador / Organizador | GCSEVE-24 |
| `#/tareas` | Kanban y lista de tareas | Todos los internos | EPIC-04 / GCSEVE-31 |
| `#/calendario` | Vistas mensual, semanal y agenda | Todos los internos | EPIC-06 / GCSEVE-45 |
| `#/tablero` | KPIs y gráficas | Administrador / Organizador | GCSEVE-48 |
| `#/plantillas` | Plantillas de correo y vista previa | Administrador / Organizador | GCSEVE-38 |
| `#/envios` | Historial de notificaciones y reenvío | Administrador / Organizador | GCSEVE-43 |
| `#/catalogos` | Clientes y regiones | Administrador | GCSEVE-6 / GCSEVE-7 |
| `#/admin` | Usuarios, permisos y mapa técnico | Administrador | EPIC-01 |
| `#/publico/EVT-1042` | Registro público por enlace | Invitado | GCSEVE-22 |

Los enlaces y acciones visibles se ajustan al rol activo. El backend simulado también bloquea rutas no permitidas, para que se pueda revisar el comportamiento esperado.

---

## Qué está representado

- Ciclo de vida del evento: Borrador → Publicado → En curso → Finalizado, con cancelación y motivo.
- Validaciones de alta: fechas, aforo, presupuesto, cliente, región, organizador, ubicación/enlace y solapes al publicar.
- Enlace público único generado al publicar y copia al portapapeles.
- Registro público con aforo, lista de espera, duplicados, confirmación con código y QR.
- Asistentes: estados, ocupación, promoción FIFO de lista de espera, check-in y exportación CSV.
- Tareas: kanban con arrastrar y soltar, prioridades, vencidas, comentarios y creación.
- Calendario: mes, semana y agenda, filtros y color por tipo.
- Comunicación: plantillas activas/inactivas, variables, vista previa, historial, errores y reenvío.
- Tablero: eventos por estado y tipo, ocupación, asistencia, carga por responsable y alertas.
- Catálogos administrables y matriz de permisos por rol.
- Notas de construcción Mendix en cada pantalla.

---

## Datos y alcance

- Los nombres de clientes, personas, eventos y correos son ficticios.
- Los eventos cubren todos los estados, tipos y modalidades del MVP; las fechas se distribuyen entre octubre de 2026 y febrero de 2027.
- Los totales de asistentes se generan a partir de registros de ejemplo coherentes con el aforo.
- No se implementan integraciones de Outlook, Google, Teams o Zoom, ni SSO, pagos o encuestas: quedan fuera del MVP según `docs/PLAN-MVP.md`.

---

## Estructura del prototipo

```text
demo/
├── index.html
├── src/
│   ├── main.ts                 # arranque y ruteo
│   ├── shell.ts                # layout, navegación, búsqueda y notas
│   ├── router.ts               # rutas por hash
│   ├── store.ts                # estado y acciones simuladas
│   ├── data.ts                 # datos ficticios
│   ├── types.ts                # modelo de dominio del MVP
│   ├── ui.ts                   # iconos, formato, componentes y overlays
│   ├── task-drawer.ts          # detalle de tarea y comentarios
│   ├── notification-drawer.ts  # detalle de envío y reenvío
│   ├── views/                  # una vista por pantalla
│   └── styles/                 # tokens, base, shell, vistas y público
└── README.md
```

Tecnología: Vite + TypeScript + CSS, sin framework de UI. El estado vive en memoria para mantener el prototipo simple y fácil de leer.

---

## Notas para la construcción en Mendix

- Los módulos, entidades, enumeraciones y reglas siguen los nombres de `docs/ARQUITECTURA.md` y `docs/PLAN-MVP.md`.
- Las notas de cada pantalla indican qué data sources, microflows, validaciones y reglas XPath se necesitan.
- La seguridad real debe implementarse con `UserRole` + XPath; ocultar un botón no es una defensa suficiente.
- El envío de correo debe salir por `GCS_Comms` como outbox asíncrono; el registro nunca espera al SMTP.
- Las fechas se guardan en UTC y se muestran con la zona del evento.
- El prototipo usa una sola página con rutas por hash; en Mendix cada pantalla será una página con layout y snippets compartidos.
