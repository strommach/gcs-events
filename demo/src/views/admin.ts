import { currentUser, state } from '../store';
import type { Note, Role } from '../types';
import {
  avatar,
  esc,
  fmtDate,
  icon,
  openModal,
  pageHead,
  toast,
} from '../ui';

const MODULES = [
  {
    name: 'GCS_Common',
    role: 'Shared kernel',
    description: 'Layout, snippets, navegación, formato de fechas y utilidades compartidas.',
    entities: ['Sin entidades'],
    depends: 'Ninguno',
    tone: 'common',
  },
  {
    name: 'GCS_Events',
    role: 'Core domain',
    description: 'Ciclo de vida del evento, registro público, asistentes, aforo y check-in.',
    entities: ['Cliente', 'Region', 'Evento', 'Asistente', 'Registro'],
    depends: 'GCS_Common',
    tone: 'events',
  },
  {
    name: 'GCS_Tasks',
    role: 'Task domain',
    description: 'Tareas por evento, plantillas, comentarios, kanban y vencidas.',
    entities: ['Tarea', 'PlantillaTarea', 'ComentarioTarea'],
    depends: 'GCS_Common · GCS_Events',
    tone: 'tasks',
  },
  {
    name: 'GCS_Comms',
    role: 'Notification outbox',
    description: 'Plantillas, cola de notificaciones, envío SMTP, reintentos e historial.',
    entities: ['PlantillaNotificacion', 'Notificacion'],
    depends: 'GCS_Common',
    tone: 'comms',
  },
  {
    name: 'GCS_Dashboard',
    role: 'Read-only views',
    description: 'Calendario y tablero de indicadores. Sin entidades propias.',
    entities: ['Sin entidades'],
    depends: 'Common · Events · Tasks · Comms',
    tone: 'dash',
  },
];

const PERMISSIONS: Array<{ module: string; admin: string; org: string; member: string; guest: string }> = [
  { module: 'Eventos', admin: 'Todo', org: 'Propios', member: 'Publicados', guest: 'Ninguno' },
  { module: 'Registros y asistentes', admin: 'Todo', org: 'Propios', member: 'Ninguno', guest: 'Crear en enlace' },
  { module: 'Check-in', admin: 'Todo', org: 'Propios', member: 'Ninguno', guest: 'Ninguno' },
  { module: 'Tareas', admin: 'Todo', org: 'Propias de sus eventos', member: 'Asignadas', guest: 'Ninguno' },
  { module: 'Notificaciones', admin: 'Todo', org: 'Propias', member: 'Ninguno', guest: 'Ninguno' },
  { module: 'Clientes y regiones', admin: 'Administrar', org: 'Leer', member: 'Leer', guest: 'Ninguno' },
  { module: 'Tablero', admin: 'Todo', org: 'Propios', member: 'Ninguno', guest: 'Ninguno' },
];

function permClass(value: string): string {
  if (value === 'Ninguno') return 'perm-none';
  if (value === 'Todo' || value === 'Administrar') return 'perm-full';
  if (value === 'Crear en enlace') return 'perm-create';
  return 'perm-partial';
}

function roleChip(role: Role): string {
  const map: Record<Role, string> = {
    Administrador: 'role-admin',
    Organizador: 'role-org',
    'Miembro de equipo': 'role-member',
    Invitado: 'role-guest',
  };
  return `<span class="role-chip ${map[role]}">${role}</span>`;
}

function inviteModal(): void {
  openModal({
    title: 'Invitar usuario',
    kicker: 'Administración de acceso',
    body: `<p class="modal-lead">La invitación real la gestiona Mendix. Aquí solo se muestra el flujo de alta y asignación de rol.</p>
      <form id="invite-form" class="form-grid">
        <label class="field span-2"><span class="field-label">Correo corporativo <em>*</em></span><input class="input" name="email" type="email" placeholder="nombre@gcs.mx" required /></label>
        <label class="field"><span class="field-label">Rol</span><select class="select" name="rol"><option>Organizador</option><option>Miembro de equipo</option><option>Administrador</option></select></label>
        <label class="field"><span class="field-label">Región</span><select class="select" name="region">${state.regiones.map((region) => `<option>${region.nombre}</option>`).join('')}</select></label>
        <div class="callout callout-info span-2">${icon('info', 15)}<div><p>El rol se asigna con UserRole y las reglas XPath. Un organizador solo verá sus eventos; un miembro solo sus tareas.</p></div></div>
        <p class="field-error span-2" id="invite-error"></p>
      </form>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" data-send-invite>${icon('send', 14)} Enviar invitación</button>`,
  });
  const root = document.getElementById('overlay-root');
  root?.querySelector<HTMLElement>('[data-send-invite]')?.addEventListener('click', () => {
    const form = root.querySelector<HTMLFormElement>('#invite-form');
    if (!form) return;
    const data = new FormData(form);
    const email = String(data.get('email') ?? '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const error = root.querySelector<HTMLElement>('#invite-error');
      if (error) error.textContent = 'Escribe un correo corporativo válido.';
      return;
    }
    root.innerHTML = '';
    toast(`Invitación simulada para ${email}`);
  });
}

export function renderAdmin(): string {
  const user = currentUser();
  return `
    ${pageHead(
      'Administración',
      'Usuarios, permisos y mapa técnico del MVP. Una referencia para construir en Mendix.',
      `<button class="btn btn-primary" data-invite>${icon('plus', 16)} Invitar usuario</button>`,
    )}

    <div class="admin-grid">
      <section class="panel admin-span-2">
        <div class="section-head">
          <div><h2>Usuarios y roles</h2><p>${state.usuarios.length} cuentas internas en el prototipo</p></div>
          <span class="readonly-flag">${icon('shield', 13)} Roles Mendix</span>
        </div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Usuario</th><th>Rol</th><th>Región</th><th>Último acceso</th></tr></thead>
          <tbody>${state.usuarios
            .map(
              (usuario) => `<tr>
                <td><div class="person-block">${avatar(usuario.nombre, 'sm', usuario.color)}<div><strong>${esc(usuario.nombre)}${usuario.id === user?.id ? ' <span class="you-tag">Tú</span>' : ''}</strong><span>${esc(usuario.email)}</span></div></div></td>
                <td>${roleChip(usuario.rol)}</td>
                <td><span class="cell-sub">${esc(usuario.region)}</span></td>
                <td><span class="cell-sub">${fmtDate(usuario.ultimoAcceso, 'short')}</span></td>
              </tr>`,
            )
            .join('')}</tbody>
        </table></div>
        <div class="admin-note">${icon('lock', 14)} Los roles Invitado y anónimo solo ejecutan el flujo público. El menú oculta módulos, pero el backend siempre valida permisos.</div>
      </section>

      <section class="panel">
        <div class="section-head"><div><h2>Cómo probar el prototipo</h2><p>Guía rápida para la revisión</p></div></div>
        <ol class="guide-list">
          <li><span>1</span><div><strong>Cambia el rol</strong><p>Usa “Vista” en la barra superior. Observa el menú, las acciones y el alcance de los datos.</p></div></li>
          <li><span>2</span><div><strong>Activa Notas Mendix</strong><p>Cada pantalla muestra entidades, microflows y reglas que debes construir.</p></div></li>
          <li><span>3</span><div><strong>Recorre el flujo público</strong><p>Abre el enlace de un evento y prueba los escenarios de la barra inferior.</p></div></li>
          <li><span>4</span><div><strong>Opera el día del evento</strong><p>En la convención en curso, acredita asistentes por búsqueda o QR simulado.</p></div></li>
        </ol>
        <div class="guide-actions">
          <a class="btn btn-secondary btn-sm" href="#/publico/EVT-1042" target="_blank" rel="noopener">${icon('external', 14)} Abrir formulario público</a>
          <a class="btn btn-ghost btn-sm" href="#/checkin/EVT-1041">${icon('qr', 14)} Ir al check-in</a>
        </div>
      </section>

      <section class="panel">
        <div class="section-head"><div><h2>Estado del prototipo</h2><p>Qué contiene esta referencia y qué no implementa</p></div></div>
        <dl class="proto-stats">
          <div><dt>Eventos</dt><dd>${state.eventos.length}</dd></div>
          <div><dt>Registros</dt><dd>${state.registros.length}</dd></div>
          <div><dt>Tareas</dt><dd>${state.tareas.length}</dd></div>
          <div><dt>Plantillas</dt><dd>${state.plantillas.length}</dd></div>
        </dl>
        <ul class="proto-list">
          <li>${icon('check-circle', 14)} Pantallas, estados, permisos y validaciones del MVP.</li>
          <li>${icon('check-circle', 14)} Datos ficticios coherentes entre módulos.</li>
          <li>${icon('x', 14)} Sin persistencia: al recargar se restablece.</li>
          <li>${icon('x', 14)} Sin SMTP real ni autenticación Mendix.</li>
        </ul>
        <div class="guide-actions">
          <a class="btn btn-ghost btn-sm" href="../docs/PLAN-MVP.md" target="_blank" rel="noopener">${icon('external', 14)} Plan del MVP</a>
        </div>
      </section>
    </div>

    <section class="panel">
      <div class="section-head">
        <div><h2>Matriz de permisos</h2><p>Regla de acceso por entidad y por rol; complementa la visibilidad del menú</p></div>
        <span class="chip chip-neutral">XPath + UserRole</span>
      </div>
      <div class="table-wrap"><table class="table permission-table">
        <thead><tr><th>Módulo / dato</th><th>Administrador</th><th>Organizador</th><th>Miembro de equipo</th><th>Invitado</th></tr></thead>
        <tbody>${PERMISSIONS.map(
          (row) => `<tr>
            <td><strong class="cell-strong">${row.module}</strong></td>
            <td><span class="perm ${permClass(row.admin)}">${row.admin}</span></td>
            <td><span class="perm ${permClass(row.org)}">${row.org}</span></td>
            <td><span class="perm ${permClass(row.member)}">${row.member}</span></td>
            <td><span class="perm ${permClass(row.guest)}">${row.guest}</span></td>
          </tr>`,
        ).join('')}</tbody>
      </table></div>
    </section>

    <section class="panel">
      <div class="section-head">
        <div><h2>Mapa técnico del MVP</h2><p>Cinco módulos, dependencias en una dirección y un solo despliegue</p></div>
        <a class="link-btn" href="../docs/ARQUITECTURA.md" target="_blank" rel="noopener">Ver arquitectura ${icon('external', 13)}</a>
      </div>
      <div class="module-map">
        ${MODULES.map(
          (module) => `<article class="module-card module-${module.tone}">
            <div class="module-head"><span class="module-badge">${icon(module.tone === 'dash' ? 'chart' : module.tone === 'comms' ? 'mail' : module.tone === 'tasks' ? 'tasks' : module.tone === 'events' ? 'events' : 'settings', 16)}</span><div><strong>${module.name}</strong><span>${module.role}</span></div></div>
            <p>${module.description}</p>
            <div class="module-entities">${module.entities.map((entity) => `<span class="${entity.startsWith('Sin') ? 'is-empty' : ''}">${entity}</span>`).join('')}</div>
            <div class="module-dep">${icon('arrowRight', 12)} Depende de: ${module.depends}</div>
          </article>`,
        ).join('')}
      </div>
      <div class="arch-flow">
        <span class="arch-node">Presentación</span>${icon('arrowRight', 14)}<span class="arch-node">Microflows</span>${icon('arrowRight', 14)}<span class="arch-node">Dominio</span>${icon('arrowRight', 14)}<span class="arch-node">PostgreSQL</span>
        <span class="arch-divider"></span>
        <span class="arch-node arch-accent">GCS_Comms</span>${icon('arrowRight', 14)}<span class="arch-node">Outbox</span>${icon('arrowRight', 14)}<span class="arch-node">SMTP</span>
      </div>
    </section>

    <div class="admin-grid">
      <section class="panel">
        <div class="section-head"><div><h2>Automatizaciones</h2><p>Procesos programados y reglas que no dependen de la pantalla</p></div></div>
        <ul class="automation-list">
          <li><span class="auto-icon">${icon('clock', 15)}</span><div><strong>SE_RecordatoriosEventos</strong><p>Diario: recordatorios de 7 días y 24 horas antes.</p></div><code>Diario</code></li>
          <li><span class="auto-icon">${icon('alert', 15)}</span><div><strong>SE_TareasVencidas</strong><p>Diario: aviso al responsable y al organizador.</p></div><code>Diario</code></li>
          <li><span class="auto-icon">${icon('send', 15)}</span><div><strong>MF_Notificacion_Enviar</strong><p>Procesa la cola, reintenta y actualiza el estado.</p></div><code>Microflow</code></li>
          <li><span class="auto-icon">${icon('refresh', 15)}</span><div><strong>Clave de idempotencia</strong><p>Tipo + evento + destinatario + fecha evita duplicados.</p></div><code>Regla</code></li>
        </ul>
      </section>

      <section class="panel">
        <div class="section-head"><div><h2>Controles de seguridad</h2><p>Lo que no se ve en la interfaz pero debe existir</p></div></div>
        <ul class="security-list">
          <li>${icon('check-circle', 15)}<span>Roles de Mendix con XPath por entidad y por organizador.</span></li>
          <li>${icon('check-circle', 15)}<span>Token público no secuencial, ligado a un evento publicado.</span></li>
          <li>${icon('check-circle', 15)}<span>HTTPS en todos los ambientes y credenciales SMTP fuera del repositorio.</span></li>
          <li>${icon('check-circle', 15)}<span>Validación de email, longitudes, fechas y enumeraciones en backend.</span></li>
          <li>${icon('check-circle', 15)}<span>Logs sin datos personales completos ni tokens.</span></li>
          <li>${icon('check-circle', 15)}<span>Respaldos diarios y simulacro de restauración trimestral.</span></li>
        </ul>
        <div class="admin-note">${icon('info', 14)} Rate limiting y captcha son evolución post-MVP, no parte del alcance inicial.</div>
      </section>
    </div>

    <div class="callout callout-info page-callout">${icon('spark', 15)}<div><p><strong>Este prototipo no es producción.</strong> Los datos son ficticios, no hay SMTP real y el estado vive en memoria: al recargar se restablece. Úsalo como referencia de pantallas, estados, permisos y validaciones para la construcción en Mendix.</p></div></div>
  `;
}

export function mountAdmin(root: HTMLElement): void {
  root.querySelector<HTMLElement>('[data-invite]')?.addEventListener('click', inviteModal);
}

export const adminNotes: Note[] = [
  {
    title: 'Roles y reglas de acceso',
    body: 'Mendix resuelve la seguridad con UserRole + reglas XPath por entidad. El menú oculta módulos, pero cada microflow vuelve a validar el rol y la propiedad del dato.',
    refs: ['UserRole', 'XPath', 'MF_ValidarPermiso'],
  },
  {
    title: 'Matriz de permisos',
    body: 'Administrador: todo. Organizador: sus eventos y datos relacionados. Miembro: eventos publicados y tareas asignadas. Invitado: solo el formulario público con token válido.',
    refs: ['PLAN-MVP §4', 'ARQUITECTURA §4.5'],
  },
  {
    title: 'Límites de módulos',
    body: 'GCS_Common no depende de nadie. GCS_Comms recibe IDs lógicos y no navega a Evento ni a Tarea. GCS_Dashboard es de solo lectura. No se permiten ciclos entre módulos.',
    refs: ['ADR-02', 'Reglas de dependencia'],
  },
  {
    title: 'Automatizaciones y outbox',
    body: 'Los recordatorios y vencimientos corren en scheduled events. El registro solo encola; el SMTP se procesa después con reintentos e idempotencia.',
    refs: ['SE_RecordatoriosEventos', 'SE_TareasVencidas', 'ADR-03'],
  },
];
