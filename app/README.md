# GCS Events — Aplicación Web (HonoJS + HTMX + Turso)

Aplicación web simplificada para la gestión operativa de eventos de Global Consultancy Services:
- **Autenticación**: Login, Sign Up y sesiones seguras con cookies `HttpOnly`.
- **Eventos**: CRUD completo con búsqueda y filtro por estado vía HTMX.
- **Explorar Eventos Publicados**: Directorio de eventos `Published` donde cualquier usuario puede unirse como `Miembro`.
- **Miembros por Evento**: Control de roles (`Organizador`, `Staff`, `Miembro`) con promoción a `Staff`.
- **Tareas**: Asignación por evento a staff o miembros, cambio rápido de estado HTMX y tablero global `/tasks`.
- **Chat por Evento**: Canal grupal del evento y mensajes directos privados al Organizador o Staff.

## Requisitos

- Node.js 20+
- `pnpm`

## Configuración de Base de Datos (Turso / SQLite)

La aplicación resuelve la conexión en este orden:
1. Si `USE_LOCAL_DB=1`, usa SQLite local (`file:local.db`).
2. Si existen `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` (en `.env` o variables de entorno), conecta a Turso cloud.
3. Si existe `../secrets/turso.token` (ignorado en `.gitignore`), lee automáticamente la URL y el token de Turso.
4. En caso contrario, usa `file:local.db`.

Puedes copiar `.env.example` a `.env` si deseas sobreescribir la configuración.

## Ejecución

```bash
cd app
pnpm install
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000). Al iniciar por primera vez, la app crea el esquema SQL y carga datos semilla de demostración.

### Cuentas demo (contraseña: `gcs2026`)

| Usuario | Correo | Rol de ejemplo |
| --- | --- | --- |
| Mariana Danae | `mariana.danae@gcs.com` | Organizadora |
| Diego Kaliz | `diego.kaliz@gcs.com` | Staff / Organizador |
| Orlando Daniel | `orlando.daniel@gcs.com` | Staff / Miembro |
| Mariana Angie | `mariana.angie@gcs.com` | Miembro |

## Scripts útiles

```bash
pnpm build   # Compila TypeScript en modo strict
pnpm start   # Ejecuta dist/index.js
pnpm seed    # Ejecuta el seed idempotente manualmente
```
