import {
  agregarRegistro,
  cambiarEstadoRegistro,
  clonarEvento,
  getCliente,
  getEvento,
  getNotificaciones,
  getRegion,
  getRegistros,
  getTareas,
  getUser,
  marcarAsistio,
  promoverRegistro,
  puedeEditar,
  puedeVerPresupuesto,
  state,
  updateEvento,
  visibleEventos,
} from '../store';
import type { Evento, Note, Registro, RegistrationStatus } from '../types';
import {
  avatar,
  closeModal,
  copyText,
  downloadCSV,
  emptyState,
  esc,
  eventChip,
  fmtDate,
  fmtDateTime,
  fmtDay,
  fmtMonth,
  fmtRange,
  fmtTime,
  icon,
  money,
  normalize,
  ocupacion,
  openModal,
  pageHead,
  pct,
  plazas,
  priorityChip,
  progress,
  qrMarkup,
  regChip,
  sendChip,
  taskChip,
  toast,
  typePill,
} from '../ui';
import { openNotificationDrawer } from '../notification-drawer';
import { openTaskDrawer } from '../task-drawer';
import { HOY } from '../data';

type Tab = 'resumen' | 'asistentes' | 'tareas' | 'notificaciones';
let activeTab: Tab = 'resumen';
let lastId = '';

const attState = {
  query: '',
  estado: 'Todos' as RegistrationStatus | 'Todos',
  limit: 12,
};

const REG_ESTADOS: Array<RegistrationStatus | 'Todos'> = [
  'Todos',
  'Registrado',
  'Confirmado',
  'Lista de espera',
  'Asistió',
  'Invitado',
  'No asistió',
  'Cancelado',
];

function ensureState(id: string): void {
  if (lastId !== id) {
    lastId = id;
    activeTab = 'resumen';
    attState.query = '';
    attState.estado = 'Todos';
    attState.limit = 12;
  }
}

function overlaps(evento: Evento): Evento[] {
  return state.eventos.filter((other) => {
    if (other.id === evento.id) return false;
    if (other.organizadorId !== evento.organizadorId) return false;
    if (!['Publicado', 'En curso'].includes(other.estado)) return false;
    return other.inicio < evento.fin && other.fin > evento.inicio;
  });
}

function tabs(evento: Evento): string {
  const registros = getRegistros(evento.id).length;
  const tareas = getTareas(evento.id).length;
  const notificaciones = getNotificaciones(evento.id).length;
  const items: Array<{ id: Tab; label: string; count?: number }> = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'asistentes', label: 'Asistentes', count: registros },
    { id: 'tareas', label: 'Tareas', count: tareas },
    { id: 'notificaciones', label: 'Notificaciones', count: notificaciones },
  ];
  return `<div class="tabs" role="tablist" aria-label="Secciones del evento">
    ${items
      .map(
        (item) => `<button class="tab ${activeTab === item.id ? 'is-active' : ''}" data-detail-tab="${item.id}" role="tab" aria-selected="${activeTab === item.id}">
          ${item.label}${item.count !== undefined ? `<span>${item.count}</span>` : ''}
        </button>`,
      )
      .join('')}
  </div>`;
}

function lifecycle(evento: Evento): string {
  const steps = ['Borrador', 'Publicado', 'En curso', 'Finalizado'] as const;
  const dates: Record<string, string> = {
    Borrador: evento.creado,
    Publicado: evento.fechaPublicacion ?? '',
    'En curso': evento.inicio,
    Finalizado: evento.fin,
  };
  const order = ['Borrador', 'Publicado', 'En curso', 'Finalizado'];
  const currentIndex = order.indexOf(evento.estado === 'Cancelado' ? 'Borrador' : evento.estado);
  return `<ol class="lifecycle">
    ${steps
      .map((step, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex && evento.estado !== 'Cancelado';
        return `<li class="${done ? 'is-done' : ''} ${current ? 'is-current' : ''}">
          <span class="life-mark">${done ? icon('check', 12) : index + 1}</span>
          <div><strong>${step}</strong><span>${dates[step] ? fmtDate(dates[step], 'short') : 'Sin fecha'}</span></div>
        </li>`;
      })
      .join('')}
    ${
      evento.estado === 'Cancelado'
        ? `<li class="is-cancelled"><span class="life-mark">${icon('x', 12)}</span><div><strong>Cancelado</strong><span>${evento.motivoCancelacion ? esc(evento.motivoCancelacion) : 'Sin motivo registrado'}</span></div></li>`
        : ''
    }
  </ol>`;
}

function resumen(evento: Evento, canManage: boolean): string {
  const cliente = getCliente(evento.clienteId);
  const region = getRegion(evento.regionId);
  const organizador = getUser(evento.organizadorId);
  const usado = ocupacion(evento);
  const disponibles = plazas(evento);
  const porcentaje = pct(usado, evento.aforo);
  return `<div class="detail-grid">
    <div class="stack">
      <section class="panel">
        <div class="section-head"><div><h2>Datos del evento</h2><p>Información base que comparten todos los módulos</p></div>${eventChip(evento.estado)}</div>
        <dl class="detail-dl">
          <div><dt>Tipo</dt><dd>${typePill(evento.tipo)}</dd></div>
          <div><dt>Modalidad</dt><dd>${evento.modalidad}</dd></div>
          <div><dt>Cliente</dt><dd>${cliente?.nombre ?? '—'}</dd></div>
          <div><dt>Región</dt><dd>${region?.nombre ?? '—'} <span class="muted">· ${region?.zona ?? ''}</span></dd></div>
          <div><dt>Organiza</dt><dd class="with-avatar">${organizador ? avatar(organizador.nombre, 'sm', organizador.color) : ''} ${organizador?.nombre ?? '—'}</dd></div>
          <div><dt>Zona horaria</dt><dd>${evento.zona}</dd></div>
          <div class="span-2"><dt>Inicio</dt><dd>${fmtRange(evento.inicio, evento.fin)}</dd></div>
          <div class="span-2"><dt>Ubicación</dt><dd>${evento.ubicacion ? esc(evento.ubicacion) : '<span class="muted">Evento virtual</span>'}</dd></div>
          ${
            evento.enlaceVirtual
              ? `<div class="span-2"><dt>Enlace virtual</dt><dd><a class="link" href="${esc(evento.enlaceVirtual)}" target="_blank" rel="noopener">${esc(evento.enlaceVirtual)} ${icon('external', 12)}</a></dd></div>`
              : ''
          }
          ${
            puedeVerPresupuesto(evento)
              ? `<div><dt>Presupuesto</dt><dd>${money(evento.presupuesto)}</dd></div>`
              : `<div><dt>Presupuesto</dt><dd class="muted">${icon('lock', 12)} Restringido por rol</dd></div>`
          }
          <div><dt>Última actualización</dt><dd>${fmtDateTime(evento.actualizado)}</dd></div>
        </dl>
      </section>

      ${
        evento.estado === 'Cancelado'
          ? `<section class="panel panel-danger-soft">
              <div class="section-head"><div><h2>Motivo de cancelación</h2><p>Los registros, tareas y notificaciones se conservan</p></div></div>
              <p>${esc(evento.motivoCancelacion ?? 'Sin motivo registrado.')}</p>
            </section>`
          : ''
      }

      <section class="panel">
        <div class="section-head">
          <div><h2>Enlace público</h2><p>Formulario anónimo para asistentes</p></div>
          ${evento.enlacePublico ? `<button class="btn btn-secondary btn-sm" data-copy="${evento.enlacePublico}">${icon('copy', 14)} Copiar</button>` : ''}
        </div>
        ${
          evento.enlacePublico
            ? `<div class="link-row">
                <div class="link-field">${icon('link', 15)}<input readonly value="${evento.enlacePublico}" aria-label="Enlace público" /></div>
                <a class="btn btn-primary btn-sm" href="#/publico/${evento.id}" target="_blank" rel="noopener">${icon('external', 14)} Abrir formulario</a>
              </div>
              <div class="public-link-grid">
                <div class="mini-qr">${qrMarkup(evento.enlacePublico, 112)}</div>
                <div class="public-link-copy">
                  <strong>Comparte este enlace por correo o mensajería</strong>
                  <p>El enlace no aparece en buscadores y solo funciona mientras el evento esté publicado y no cancelado. El aforo se valida al registrar.</p>
                  <div class="inline-chips">
                    ${eventChip(evento.estado)}
                    <span class="chip chip-neutral">${evento.listaEspera ? 'Activa lista de espera' : 'Registro directo'}</span>
                  </div>
                </div>
              </div>`
            : `<div class="empty-inline">
                ${icon('link', 20)}
                <div><strong>Aún no hay enlace público</strong><p>Se genera automáticamente cuando el evento pasa a Publicado.</p></div>
                ${canManage && evento.estado === 'Borrador' ? `<button class="btn btn-secondary btn-sm" data-publish>${icon('check', 14)} Publicar ahora</button>` : ''}
              </div>`
        }
      </section>

      <section class="panel">
        <div class="section-head"><div><h2>Descripción</h2><p>Texto que verá el asistente en el formulario</p></div>${canManage ? `<a class="link-btn" href="#/eventos/${evento.id}/editar">Editar ${icon('edit', 13)}</a>` : ''}</div>
        <p class="description-text">${esc(evento.descripcion)}</p>
      </section>
    </div>

    <aside class="stack">
      <section class="panel">
        <h2 class="side-title">Ciclo de vida</h2>
        ${lifecycle(evento)}
      </section>

      <section class="panel">
        <h2 class="side-title">Ocupación</h2>
        <div class="occ-summary">
          <div class="occ-big"><strong>${usado}</strong><span>de ${evento.aforo} lugares</span></div>
          ${progress(usado, evento.aforo, porcentaje >= 100 ? 'red' : porcentaje >= 80 ? 'amber' : 'green')}
          <p class="occ-caption">${disponibles > 0 ? `${disponibles} plazas disponibles` : 'Sin plazas disponibles'} · ${porcentaje}% ocupado</p>
        </div>
        <div class="mini-stats">
          <div><strong>${evento.registrados}</strong><span>Registrados</span></div>
          <div><strong>${evento.confirmados}</strong><span>Confirmados</span></div>
          <div><strong>${evento.asistieron}</strong><span>Asistieron</span></div>
          <div><strong>${evento.listaEspera}</strong><span>En espera</span></div>
        </div>
        ${
          evento.listaEspera
            ? `<div class="callout callout-warn">${icon('clock', 16)}<div><strong>Lista de espera activa</strong><p>${evento.listaEspera} personas esperan un lugar.${disponibles ? ' Hay plazas para promover.' : ' No hay plazas para promover todavía.'}</p></div></div>`
            : ''
        }
      </section>

      <section class="panel">
        <h2 class="side-title">Accesos de operación</h2>
        <div class="quick-links">
          <button data-detail-tab="asistentes" class="quick-link">${icon('users', 16)}<span>Asistentes</span><em>${usado}</em>${icon('chevron-right', 14)}</button>
          <button data-detail-tab="tareas" class="quick-link">${icon('tasks', 16)}<span>Tareas del evento</span><em>${getTareas(evento.id).filter((tarea) => tarea.estado !== 'Completada').length}</em>${icon('chevron-right', 14)}</button>
          <button data-detail-tab="notificaciones" class="quick-link">${icon('mail', 16)}<span>Notificaciones</span><em>${getNotificaciones(evento.id).length}</em>${icon('chevron-right', 14)}</button>
          ${canManage && ['Publicado', 'En curso'].includes(evento.estado) ? `<a class="quick-link" href="#/checkin/${evento.id}">${icon('qr', 16)}<span>Check-in</span><em></em>${icon('chevron-right', 14)}</a>` : ''}
        </div>
      </section>
    </aside>
  </div>`;
}

function attendeeRows(registros: Registro[], evento: Evento): string {
  return registros
    .map((registro) => {
      const asistente = registro.asistente;
      const activo = ['Registrado', 'Confirmado'].includes(registro.estado);
      return `<tr>
        <td>
          <div class="person-block">${avatar(`${asistente.nombre} ${asistente.apellidos}`, 'sm')}
            <div><strong>${esc(asistente.nombre)} ${esc(asistente.apellidos)}</strong><span>${esc(asistente.email)}</span></div>
          </div>
        </td>
        <td><span class="cell-sub">${esc(asistente.empresa)}<br>${esc(asistente.cargo)}</span></td>
        <td>${regChip(registro.estado)}</td>
        <td><span class="cell-sub">${fmtDate(registro.fechaRegistro, 'short')}</span></td>
        <td>${
          registro.checkIn && registro.fechaCheckIn
            ? `<span class="checkin-ok">${icon('check-circle', 14)} ${fmtTime(registro.fechaCheckIn)}</span>`
            : `<span class="muted">—</span>`
        }</td>
        <td><button class="code-btn" data-qr="${registro.id}" title="Ver código QR">${icon('qr', 14)} ${esc(registro.codigoQR)}</button></td>
        <td class="row-actions">
          ${
            registro.estado === 'Lista de espera'
              ? `<button class="btn btn-xs btn-secondary" data-promote="${registro.id}" ${plazas(evento) ? '' : 'disabled title="No hay plazas disponibles"'}>Promover</button>`
              : ''
          }
          ${
            activo && evento.estado === 'En curso'
              ? `<button class="btn btn-xs btn-primary" data-checkin="${registro.id}">Acreditar</button>`
              : ''
          }
          ${
            registro.estado === 'Lista de espera'
              ? `<button class="btn btn-xs btn-ghost" data-cancel-reg="${registro.id}" title="Cancelar registro">${icon('x', 13)}</button>`
              : ''
          }
        </td>
      </tr>`;
    })
    .join('');
}

function attendeeTable(evento: Evento): string {
  const registros = getRegistros(evento.id);
  const query = attState.query.trim().toLowerCase();
  const filtered = registros
    .filter((registro) => attState.estado === 'Todos' || registro.estado === attState.estado)
    .filter((registro) => {
      if (!query) return true;
      const asistente = registro.asistente;
      return `${asistente.nombre} ${asistente.apellidos} ${asistente.email} ${asistente.empresa} ${registro.codigoQR}`
        .toLowerCase()
        .includes(query);
    })
    .sort((a, b) => a.fechaRegistro.localeCompare(b.fechaRegistro));
  const shown = filtered.slice(0, attState.limit);
  const counts = {
    registrado: registros.filter((registro) => registro.estado === 'Registrado').length,
    confirmado: registros.filter((registro) => registro.estado === 'Confirmado').length,
    asistio: registros.filter((registro) => registro.estado === 'Asistió').length,
    espera: registros.filter((registro) => registro.estado === 'Lista de espera').length,
  };
  const disponibles = plazas(evento);
  return `
    <div class="att-summary">
      <div><strong>${counts.registrado + counts.confirmado}</strong><span>Activos</span></div>
      <div><strong>${counts.asistio}</strong><span>Asistieron</span></div>
      <div><strong>${counts.espera}</strong><span>Lista de espera</span></div>
      <div><strong>${disponibles}</strong><span>Plazas libres</span></div>
      <div><strong>${registros.length}</strong><span>Total histórico</span></div>
    </div>
    ${
      evento.listaEspera
        ? `<div class="callout ${disponibles ? 'callout-success' : 'callout-warn'}">
            ${icon(disponibles ? 'check-circle' : 'clock', 17)}
            <div>
              <strong>${disponibles ? `Hay ${disponibles} plaza${disponibles === 1 ? '' : 's'} disponible${disponibles === 1 ? '' : 's'}` : 'El evento está lleno'}</strong>
              <p>${disponibles ? 'Puedes promover a las personas en espera. Al cancelar un registro activo, el sistema promueve automáticamente al primero de la lista.' : `${evento.listaEspera} personas esperan un lugar. Al cancelar un registro activo se promueve automáticamente al primero.`}</p>
            </div>
            ${counts.espera && disponibles ? `<button class="btn btn-sm btn-primary" data-promote-first>Promover al primero</button>` : ''}
          </div>`
        : ''
    }
    <div class="table-toolbar">
      <label class="search-field compact">${icon('search', 15)}<input id="att-search" type="search" placeholder="Buscar nombre, correo o código" value="${esc(attState.query)}" aria-label="Buscar asistentes" /></label>
      <label class="select-field compact">
        <select id="att-estado" aria-label="Filtrar asistentes por estado">
          ${REG_ESTADOS.map((estado) => `<option ${attState.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}
        </select>
        ${icon('chevron-down', 13)}
      </label>
      <div class="toolbar-spacer"></div>
      <button class="btn btn-secondary btn-sm" data-export>${icon('download', 14)} Exportar CSV</button>
      ${state.role !== 'Miembro de equipo' ? `<button class="btn btn-primary btn-sm" data-add-attendee>${icon('plus', 14)} Agregar asistente</button>` : ''}
    </div>
    <div id="att-results">
      ${
        shown.length
          ? `<div class="table-wrap"><table class="table">
              <thead><tr><th>Asistente</th><th>Empresa</th><th>Estado</th><th>Registro</th><th>Check-in</th><th>Código</th><th></th></tr></thead>
              <tbody>${attendeeRows(shown, evento)}</tbody>
            </table></div>`
          : emptyState('Sin registros con ese filtro', 'Cambia el estado o la búsqueda para ver otros asistentes.', '<button class="btn btn-secondary" data-clear-att>Limpiar filtros</button>')
      }
    </div>
    <div class="table-foot">
      <span id="att-count">Mostrando ${shown.length} de ${filtered.length} registros</span>
      <span class="table-foot-note">Los registros cancelados y no asistidos no ocupan plaza.</span>
      ${filtered.length > shown.length ? `<button class="btn btn-ghost btn-sm" data-load-more>Ver más ${icon('chevron-down', 14)}</button>` : ''}
    </div>`;
}

function tareasTab(evento: Evento): string {
  const tareas = getTareas(evento.id).sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));
  const counts = {
    pendiente: tareas.filter((tarea) => tarea.estado === 'Pendiente').length,
    progreso: tareas.filter((tarea) => tarea.estado === 'En progreso').length,
    bloqueada: tareas.filter((tarea) => tarea.estado === 'Bloqueada').length,
    completada: tareas.filter((tarea) => tarea.estado === 'Completada').length,
  };
  return `
    <div class="task-summary">
      <div>${taskChip('Pendiente')}<strong>${counts.pendiente}</strong></div>
      <div>${taskChip('En progreso')}<strong>${counts.progreso}</strong></div>
      <div>${taskChip('Bloqueada')}<strong>${counts.bloqueada}</strong></div>
      <div>${taskChip('Completada')}<strong>${counts.completada}</strong></div>
      <div class="toolbar-spacer"></div>
      <a class="btn btn-secondary btn-sm" href="#/tareas">${icon('kanban', 14)} Abrir tablero</a>
    </div>
    ${
      tareas.length
        ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Tarea</th><th>Responsable</th><th>Prioridad</th><th>Estado</th><th>Fecha límite</th><th></th></tr></thead>
            <tbody>${tareas
              .map((tarea) => {
                const responsable = getUser(tarea.responsableId);
                const vencida = tarea.estado !== 'Completada' && tarea.fechaLimite.slice(0, 10) < HOY;
                return `<tr data-task="${tarea.id}" tabindex="0">
                  <td><strong class="cell-strong">${esc(tarea.titulo)}</strong><span class="cell-sub">${esc(tarea.descripcion).slice(0, 74)}${tarea.descripcion.length > 74 ? '…' : ''}</span></td>
                  <td><div class="person-cell">${responsable ? avatar(responsable.nombre, 'sm', responsable.color) : ''}<span>${responsable?.nombre.split(' ')[0] ?? 'Sin asignar'}</span></div></td>
                  <td>${priorityChip(tarea.prioridad)}</td>
                  <td>${taskChip(tarea.estado)}</td>
                  <td class="${vencida ? 'text-danger' : ''}"><span class="cell-sub">${fmtDate(tarea.fechaLimite, 'short')}${vencida ? ' · vencida' : ''}</span></td>
                  <td class="row-arrow">${icon('arrowRight', 15)}</td>
                </tr>`;
              })
              .join('')}</tbody>
          </table></div>`
        : emptyState('El evento no tiene tareas', 'Crea tareas o aplica una plantilla desde el tablero.', '<a class="btn btn-secondary" href="#/tareas">Ir a tareas</a>')
    }`;
}

function notificacionesTab(evento: Evento): string {
  const notificaciones = getNotificaciones(evento.id).sort((a, b) =>
    b.fechaProgramada.localeCompare(a.fechaProgramada),
  );
  return `
    <div class="task-summary">
      <div><span class="muted">Enviadas</span><strong>${notificaciones.filter((item) => item.estado === 'Enviado').length}</strong></div>
      <div><span class="muted">Pendientes</span><strong>${notificaciones.filter((item) => item.estado === 'Pendiente').length}</strong></div>
      <div><span class="muted">Fallidas</span><strong class="text-danger">${notificaciones.filter((item) => item.estado === 'Fallido').length}</strong></div>
      <div class="toolbar-spacer"></div>
      <a class="btn btn-secondary btn-sm" href="#/envios">${icon('history', 14)} Historial completo</a>
    </div>
    ${
      notificaciones.length
        ? `<ul class="notif-list">${notificaciones
            .map(
              (notificacion) => `<li>
                <button class="notif-item" data-notif="${notificacion.id}">
                  <span class="notif-state ${notificacion.estado === 'Fallido' ? 'is-error' : notificacion.estado === 'Pendiente' ? 'is-pending' : ''}">${icon(notificacion.estado === 'Fallido' ? 'alert' : notificacion.estado === 'Pendiente' ? 'clock' : 'check', 15)}</span>
                  <span class="notif-item-copy">
                    <span class="notif-type">${esc(notificacion.tipo)}</span>
                    <strong>${esc(notificacion.asunto)}</strong>
                    <span>${esc(notificacion.destinatarioNombre)} · ${esc(notificacion.destinatarioEmail)}</span>
                  </span>
                  ${sendChip(notificacion.estado)}
                  <span class="notif-date">${fmtDateTime(notificacion.fechaEnvio ?? notificacion.fechaProgramada)}</span>
                  ${icon('chevron-right', 15)}
                </button>
              </li>`,
            )
            .join('')}</ul>`
        : emptyState('Sin notificaciones todavía', 'Los correos se encolan al registrar asistentes o asignar tareas.', '')
    }`;
}

function tabContent(evento: Evento, canManage: boolean): string {
  if (activeTab === 'asistentes') return attendeeTable(evento);
  if (activeTab === 'tareas') return tareasTab(evento);
  if (activeTab === 'notificaciones') return notificacionesTab(evento);
  return resumen(evento, canManage);
}

export function renderEventoDetalle(id: string): string {
  const evento = getEvento(id);
  ensureState(id);
  const allowed = visibleEventos().some((item) => item.id === id);
  if (!evento) {
    return `${pageHead('Evento no encontrado', 'El folio solicitado no existe en la aplicación.')}<div class="panel">${emptyState('No encontramos este evento', 'Revisa el enlace o vuelve a la lista de eventos.', '<a class="btn btn-secondary" href="#/eventos">Volver a eventos</a>')}</div>`;
  }
  if (!allowed) {
    return `${pageHead('Acceso restringido', 'Tu rol no tiene permiso para abrir este evento.')}<div class="panel">${emptyState('Este evento no está en tu alcance', 'Un organizador solo puede abrir sus propios eventos. Cambia el rol en la barra superior para continuar.', '<a class="btn btn-secondary" href="#/eventos">Volver a eventos</a>')}</div>`;
  }

  const canManage = puedeEditar(evento);
  const cliente = getCliente(evento.clienteId);
  const region = getRegion(evento.regionId);
  const organizador = getUser(evento.organizadorId);
  const usado = ocupacion(evento);
  const porcentaje = pct(usado, evento.aforo);
  const disponible = plazas(evento);
  const notificaciones = getNotificaciones(evento.id);
  const fallidas = notificaciones.filter((item) => item.estado === 'Fallido').length;

  const transition: Record<string, { label: string; next: Evento['estado']; icon: string } | undefined> = {
    Borrador: { label: 'Publicar evento', next: 'Publicado', icon: 'send' },
    Publicado: { label: 'Iniciar evento', next: 'En curso', icon: 'video' },
    'En curso': { label: 'Finalizar evento', next: 'Finalizado', icon: 'check-circle' },
  };
  const nextStep = transition[evento.estado];

  const primaryAction = !canManage
    ? `<span class="readonly-pill">${icon('eye', 14)} Solo lectura</span>`
    : nextStep
      ? `<button class="btn btn-primary" data-transition="${nextStep.next}">${icon(nextStep.icon, 15)} ${nextStep.label}</button>`
      : `<button class="btn btn-primary" data-clone>${icon('copy', 15)} Clonar evento</button>`;

  return `
    <a class="back-link" href="#/eventos">${icon('arrow-left', 15)} Todos los eventos</a>

    <section class="event-hero type-${normalize(evento.tipo)}">
      <div class="hero-date">
        <span>${fmtMonth(new Date(evento.inicio))}</span>
        <strong>${fmtDay(evento.inicio)}</strong>
        <em>${new Date(evento.inicio).getFullYear()}</em>
      </div>
      <div class="hero-main">
        <div class="hero-flags">
          ${eventChip(evento.estado)}
          ${typePill(evento.tipo)}
          <span class="chip chip-neutral">${evento.modalidad}</span>
          ${fallidas ? `<span class="chip st-fallido">${icon('alert', 12)} ${fallidas} correo${fallidas === 1 ? '' : 's'} fallido${fallidas === 1 ? '' : 's'}</span>` : ''}
        </div>
        <h1>${esc(evento.nombre)}</h1>
        <p class="hero-desc">${esc(evento.descripcion)}</p>
        <div class="hero-meta">
          <span>${icon('building', 14)} ${cliente?.nombre ?? '—'}</span>
          <span>${icon('pins', 14)} ${evento.ubicacion ? esc(evento.ubicacion.split(',')[0] ?? '') : 'En línea'}</span>
          <span>${icon('clock', 14)} ${fmtDate(evento.inicio, 'medium')} · ${fmtTime(evento.inicio)} h</span>
          <span>${icon('globe', 14)} ${region?.nombre ?? '—'} · ${evento.zona}</span>
        </div>
      </div>
      <div class="hero-actions">
        <div class="hero-actions-main">
          ${primaryAction}
          ${canManage ? `<a class="btn btn-secondary" href="#/eventos/${evento.id}/editar">${icon('edit', 14)} Editar</a>` : ''}
          ${canManage && ['Publicado', 'En curso'].includes(evento.estado) ? `<a class="btn btn-secondary" href="#/checkin/${evento.id}">${icon('qr', 14)} Check-in</a>` : ''}
        </div>
        <div class="hero-actions-extra">
          <button class="btn btn-ghost btn-sm" data-clone>${icon('copy', 14)} Clonar</button>
          ${canManage && ['Borrador', 'Publicado'].includes(evento.estado) ? `<button class="btn btn-ghost btn-sm text-danger" data-cancel>${icon('x', 14)} Cancelar</button>` : ''}
        </div>
      </div>
    </section>

    <section class="kpi-band event-kpis" aria-label="Resumen del evento">
      <div class="kpi">
        <span class="kpi-label">Aforo</span>
        <strong class="kpi-value">${evento.aforo}</strong>
        <span class="kpi-foot">Capacidad máxima</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">Inscritos</span>
        <strong class="kpi-value">${usado}</strong>
        <span class="kpi-foot">${porcentaje}% de ocupación</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">Plazas libres</span>
        <strong class="kpi-value">${disponible}</strong>
        <span class="kpi-foot">${disponible ? 'Disponibles en el enlace' : 'Aforo completo'}</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">Check-in</span>
        <strong class="kpi-value">${evento.asistieron}</strong>
        <span class="kpi-foot">${usado ? `${pct(evento.asistieron, usado)}% de los inscritos` : 'Aún sin asistentes'}</span>
      </div>
      <div class="kpi">
        <span class="kpi-label">${puedeVerPresupuesto(evento) ? 'Presupuesto' : 'Organiza'}</span>
        <strong class="kpi-value kpi-value-sm">${puedeVerPresupuesto(evento) ? money(evento.presupuesto) : organizador?.nombre.split(' ')[0] ?? '—'}</strong>
        <span class="kpi-foot">${puedeVerPresupuesto(evento) ? 'Informativo, moneda MXN' : 'Responsable del evento'}</span>
      </div>
    </section>

    <div class="panel panel-flush detail-tabs-panel">
      <div class="panel-toolbar">${tabs(evento)}</div>
      <div class="detail-body" id="detail-body">${tabContent(evento, canManage)}</div>
    </div>
  `;
}

function openQr(registroId: string): void {
  const registro = state.registros.find((item) => item.id === registroId);
  if (!registro) return;
  openModal({
    title: 'Código de acceso',
    kicker: registro.asistente.nombre + ' ' + registro.asistente.apellidos,
    body: `<div class="qr-card">
      ${qrMarkup(registro.codigoQR, 190)}
      <p class="qr-code">${esc(registro.codigoQR)}</p>
      <p class="muted center">Preséntalo en el acceso o dicta el código si el escaneo no está disponible.</p>
    </div>
    <div class="qr-note">${icon('info', 14)} El código es único por registro y no cambia si el evento se reprograma.</div>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cerrar</button><button class="btn btn-primary" data-copy-code>${icon('copy', 14)} Copiar código</button>`,
  });
  const root = document.getElementById('overlay-root');
  root?.querySelector<HTMLElement>('[data-copy-code]')?.addEventListener('click', () => {
    void copyText(registro.codigoQR, 'Código copiado');
  });
}

function publishModal(evento: Evento): void {
  const conflicts = overlaps(evento);
  const checks: Array<{ ok: boolean; label: string }> = [
    { ok: Boolean(evento.nombre), label: 'Nombre del evento' },
    { ok: Boolean(evento.inicio && evento.fin && evento.fin > evento.inicio), label: 'Fechas coherentes (fin posterior al inicio)' },
    { ok: evento.aforo > 0, label: 'Aforo mayor que cero' },
    { ok: Boolean(evento.clienteId), label: 'Cliente asignado' },
    { ok: Boolean(evento.regionId), label: 'Región asignada' },
    { ok: Boolean(evento.organizadorId), label: 'Organizador asignado' },
    {
      ok: evento.modalidad === 'Virtual' ? Boolean(evento.enlaceVirtual) : Boolean(evento.ubicacion),
      label: evento.modalidad === 'Virtual' ? 'Enlace virtual capturado' : 'Ubicación capturada',
    },
    { ok: !conflicts.length, label: 'Sin solape de organizador o ubicación' },
  ];
  const ready = checks.every((check) => check.ok);
  openModal({
    title: 'Publicar evento',
    kicker: evento.id,
    body: `<p class="modal-lead">Al publicar se genera el enlace único y el evento queda disponible para recibir asistentes.</p>
      <ul class="check-list">
        ${checks
          .map(
            (check) => `<li class="${check.ok ? 'is-ok' : 'is-bad'}"><span>${icon(check.ok ? 'check' : 'x', 13)}</span>${esc(check.label)}</li>`,
          )
          .join('')}
      </ul>
      ${
        conflicts.length
          ? `<div class="callout callout-danger">${icon('alert', 16)}<div><strong>Conflicto de agenda</strong><p>${esc(conflicts.map((item) => item.nombre).join(', '))} se solapa con este evento. Corrige las fechas antes de publicar.</p></div></div>`
          : `<div class="callout callout-success">${icon('check-circle', 16)}<div><strong>Todo listo para publicar</strong><p>El evento no tiene solapes con otros eventos activos del organizador.</p></div></div>`
      }`,
    footer: `<button class="btn btn-secondary" data-close-modal>Volver</button><button class="btn btn-primary" data-confirm-publish ${ready ? '' : 'disabled'}>${icon('send', 14)} Publicar y generar enlace</button>`,
  });
  document.getElementById('overlay-root')?.querySelector<HTMLElement>('[data-confirm-publish]')?.addEventListener('click', () => {
    if (!ready) return;
    const token = Math.random().toString(36).slice(2, 8);
    updateEvento(evento.id, {
      estado: 'Publicado',
      enlacePublico: evento.enlacePublico || `https://eventos.gcs.mx/r/${token}`,
      fechaPublicacion: new Date().toISOString(),
    });
    closeModal();
    toast('Evento publicado. El enlace público ya está activo.');
  });
}

function cancelModal(evento: Evento): void {
  openModal({
    title: 'Cancelar evento',
    kicker: evento.id,
    body: `<p class="modal-lead">El evento dejará de aceptar registros y no enviará recordatorios. Los registros, tareas y notificaciones se conservan para auditoría.</p>
      <label class="field">
        <span class="field-label">Motivo de cancelación <em>obligatorio</em></span>
        <textarea class="textarea" id="cancel-reason" rows="3" placeholder="Explica brevemente por qué se cancela"></textarea>
        <span class="field-hint">Se compartirá con los asistentes en el correo de cancelación.</span>
      </label>
      <div class="callout callout-warn">${icon('alert', 16)}<div><strong>Se notificará a ${evento.registrados + evento.confirmados + evento.asistieron} registros</strong><p>El envío se encola; no bloquea la operación.</p></div></div>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Volver</button><button class="btn btn-danger" data-confirm-cancel disabled>${icon('x', 14)} Cancelar evento</button>`,
  });
  const root = document.getElementById('overlay-root');
  const reason = root?.querySelector<HTMLTextAreaElement>('#cancel-reason');
  const confirm = root?.querySelector<HTMLButtonElement>('[data-confirm-cancel]');
  reason?.addEventListener('input', () => {
    if (confirm) confirm.disabled = reason.value.trim().length < 8;
  });
  confirm?.addEventListener('click', () => {
    if (!reason || reason.value.trim().length < 8) return;
    updateEvento(evento.id, { estado: 'Cancelado', motivoCancelacion: reason.value.trim() });
    closeModal();
    toast('Evento cancelado. Los registros se conservan.');
  });
}

function addAttendeeModal(evento: Evento): void {
  const disponible = plazas(evento);
  openModal({
    title: 'Agregar asistente',
    kicker: evento.nombre,
    body: `<form id="add-att-form" class="form-grid">
      <label class="field"><span class="field-label">Nombre <em>*</em></span><input class="input" name="nombre" required /></label>
      <label class="field"><span class="field-label">Apellidos <em>*</em></span><input class="input" name="apellidos" required /></label>
      <label class="field span-2"><span class="field-label">Correo electrónico <em>*</em></span><input class="input" name="email" type="email" required /></label>
      <label class="field"><span class="field-label">Empresa</span><input class="input" name="empresa" /></label>
      <label class="field"><span class="field-label">Cargo</span><input class="input" name="cargo" /></label>
      <label class="field span-2"><span class="field-label">Estado inicial</span>
        <select class="select" name="estado">
          <option value="Registrado" ${disponible ? 'selected' : ''}>Registrado${disponible ? ` (${disponible} plazas)` : ' — sin plazas'}</option>
          <option value="Invitado">Invitado (no ocupa plaza)</option>
          <option value="Lista de espera" ${disponible ? '' : 'selected'}>Lista de espera</option>
        </select>
      </label>
      <div class="callout callout-info span-2">${icon('info', 15)}<div><p>Si no hay plazas, el registro debe crearse en Lista de espera. El alta interna usa el mismo microflow de aforo que el formulario público.</p></div></div>
      <div class="field-error span-2" id="att-error"></div>
    </form>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" data-save-attendee>${icon('plus', 14)} Agregar asistente</button>`,
  });
  const root = document.getElementById('overlay-root');
  root?.querySelector<HTMLElement>('[data-save-attendee]')?.addEventListener('click', () => {
    const form = root.querySelector<HTMLFormElement>('#add-att-form');
    const error = root.querySelector<HTMLElement>('#att-error');
    if (!form || !error) return;
    const data = new FormData(form);
    const nombre = String(data.get('nombre') ?? '').trim();
    const apellidos = String(data.get('apellidos') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    let estado = String(data.get('estado') ?? 'Registrado') as RegistrationStatus;
    if (!nombre || !apellidos || !email) {
      error.textContent = 'Nombre, apellidos y correo son obligatorios.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.textContent = 'Escribe un correo electrónico válido.';
      return;
    }
    const duplicate = getRegistros(evento.id).some(
      (registro) => registro.asistente.email.toLowerCase() === email.toLowerCase() && registro.estado !== 'Cancelado',
    );
    if (duplicate) {
      error.textContent = 'Ese correo ya tiene un registro activo en este evento.';
      return;
    }
    if (estado === 'Registrado' && !disponible) {
      estado = 'Lista de espera';
      toast('Sin plazas: el registro se creó en lista de espera', 'info');
    }
    agregarRegistro(
      evento.id,
      {
        id: `AS-NEW-${Date.now()}`,
        nombre,
        apellidos,
        email,
        telefono: '',
        empresa: String(data.get('empresa') ?? ''),
        cargo: String(data.get('cargo') ?? ''),
        pais: 'México',
        idioma: 'Español',
      },
      estado,
    );
    closeModal();
    toast(`${nombre} ${apellidos} se agregó como ${estado.toLowerCase()}`);
  });
}

function bindAttendees(root: HTMLElement, evento: Evento): void {
  const refresh = (): void => {
    const body = root.querySelector<HTMLElement>('#detail-body');
    if (body) body.innerHTML = attendeeTable(evento);
    bindAttendees(root, evento);
  };

  root.querySelector<HTMLInputElement>('#att-search')?.addEventListener('input', (event) => {
    attState.query = (event.target as HTMLInputElement).value;
    attState.limit = 12;
    const body = root.querySelector<HTMLElement>('#detail-body');
    if (body) body.innerHTML = attendeeTable(evento);
    bindAttendees(root, evento);
    const input = root.querySelector<HTMLInputElement>('#att-search');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
  root.querySelector<HTMLSelectElement>('#att-estado')?.addEventListener('change', (event) => {
    attState.estado = (event.target as HTMLSelectElement).value as RegistrationStatus | 'Todos';
    attState.limit = 12;
    const body = root.querySelector<HTMLElement>('#detail-body');
    if (body) body.innerHTML = attendeeTable(evento);
    bindAttendees(root, evento);
  });
  root.querySelector<HTMLElement>('[data-load-more]')?.addEventListener('click', () => {
    attState.limit += 20;
    refresh();
  });
  root.querySelector<HTMLElement>('[data-clear-att]')?.addEventListener('click', () => {
    attState.query = '';
    attState.estado = 'Todos';
    attState.limit = 12;
    refresh();
  });
  root.querySelector<HTMLElement>('[data-export]')?.addEventListener('click', () => {
    const rows = [
      ['Nombre', 'Apellidos', 'Email', 'Empresa', 'Cargo', 'Estado', 'Código', 'Check-in', 'Fecha check-in'],
      ...getRegistros(evento.id).map((registro) => [
        registro.asistente.nombre,
        registro.asistente.apellidos,
        registro.asistente.email,
        registro.asistente.empresa,
        registro.asistente.cargo,
        registro.estado,
        registro.codigoQR,
        registro.checkIn ? 'Sí' : 'No',
        registro.fechaCheckIn ?? '',
      ]),
    ];
    downloadCSV(`asistentes-${evento.id}.csv`, rows);
    toast(`CSV generado con ${getRegistros(evento.id).length} registros`);
  });
  root.querySelector<HTMLElement>('[data-add-attendee]')?.addEventListener('click', () => addAttendeeModal(evento));
  root.querySelector<HTMLElement>('[data-promote-first]')?.addEventListener('click', () => {
    const first = [...getRegistros(evento.id)]
      .filter((registro) => registro.estado === 'Lista de espera')
      .sort((a, b) => a.fechaRegistro.localeCompare(b.fechaRegistro))[0];
    if (!first) return;
    if (promoverRegistro(first.id)) {
      toast(`${first.asistente.nombre} pasó a Registrado`);
      refresh();
    } else {
      toast('No hay plazas disponibles para promover', 'error');
    }
  });
  root.querySelectorAll<HTMLElement>('[data-qr]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.qr;
      if (id) openQr(id);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-promote]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.promote;
      if (!id) return;
      if (promoverRegistro(id)) {
        toast('Registro promovido a Registrado');
        refresh();
      } else {
        toast('No hay plazas disponibles', 'error');
      }
    });
  });
  root.querySelectorAll<HTMLElement>('[data-checkin]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.checkin;
      if (!id) return;
      const registro = marcarAsistio(id);
      if (registro) {
        toast(`${registro.asistente.nombre} acreditado`);
        refresh();
      }
    });
  });
  root.querySelectorAll<HTMLElement>('[data-cancel-reg]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.cancelReg;
      if (id) {
        cambiarEstadoRegistro(id, 'Cancelado');
        toast('Registro cancelado');
        refresh();
      }
    });
  });
}

function bindTab(root: HTMLElement, evento: Evento): void {
  const canManage = puedeEditar(evento);
  const body = root.querySelector<HTMLElement>('#detail-body');
  if (body) body.innerHTML = tabContent(evento, canManage);
  if (activeTab === 'asistentes') {
    bindAttendees(root, evento);
  }
  root.querySelectorAll<HTMLElement>('[data-task]').forEach((row) => {
    row.addEventListener('click', () => {
      const id = row.dataset.task;
      if (id) openTaskDrawer(id);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-notif]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.notif;
      if (id) openNotificationDrawer(id);
    });
  });
}

export function mountEventoDetalle(root: HTMLElement, id: string): void {
  const evento = getEvento(id);
  if (!evento) return;

  root.querySelectorAll<HTMLElement>('[data-detail-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      const tab = button.dataset.detailTab as Tab;
      activeTab = tab;
      root.querySelectorAll<HTMLElement>('[data-detail-tab]').forEach((item) => {
        item.classList.toggle('is-active', item.dataset.detailTab === tab);
        item.setAttribute('aria-selected', String(item.dataset.detailTab === tab));
      });
      bindTab(root, evento);
    });
  });

  root.querySelectorAll<HTMLElement>('[data-publish]').forEach((button) => {
    button.addEventListener('click', () => publishModal(evento));
  });
  root.querySelectorAll<HTMLElement>('[data-transition]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.transition as Evento['estado'];
      if (next === 'Publicado') {
        publishModal(evento);
        return;
      }
      updateEvento(evento.id, { estado: next });
      toast(next === 'En curso' ? 'El evento está en curso' : 'Evento finalizado');
    });
  });
  root.querySelectorAll<HTMLElement>('[data-clone]').forEach((button) => {
    button.addEventListener('click', () => {
      const clon = clonarEvento(evento.id);
      if (clon) {
        toast('Evento clonado como borrador');
        window.location.hash = `/eventos/${clon.id}`;
      }
    });
  });
  root.querySelector<HTMLElement>('[data-cancel]')?.addEventListener('click', () => cancelModal(evento));

  bindTab(root, evento);
}

export const eventDetailNotes: Note[] = [
  {
    title: 'Página de trabajo del organizador',
    body: 'P_EventoDetalle reúne datos, enlace público, asistentes, tareas y notificaciones. El encabezado y las acciones cambian con el estado del evento; las pestañas cargan data sources bajo demanda para no traer todo al abrir.',
    refs: ['P_EventoDetalle', 'SN_EventoHeader', 'DS_RegistrosPorEvento'],
  },
  {
    title: 'Publicar y generar token',
    body: 'MF_Evento_Publicar valida fechas, aforo, cliente, región, organizador, modalidad y solapes. Solo si todo pasa cambia a Publicado, genera un EnlacePublico único y registra FechaPublicacion y usuario.',
    refs: ['MF_Evento_Publicar', 'EnlacePublico', 'EstadoEvento'],
  },
  {
    title: 'Cancelar sin borrar',
    body: 'MF_Evento_Cancelar exige motivo, conserva registros, tareas y notificaciones y encola el aviso de cancelación. Un evento cancelado no genera recordatorios pendientes ni se puede volver a publicar.',
    refs: ['MF_Evento_Cancelar', 'Notificacion', 'ADR-08'],
  },
  {
    title: 'Aforo, promoción y check-in',
    body: 'La promoción de lista de espera es FIFO por FechaRegistro y solo si hay plaza. El check-in se permite desde Registrado o Confirmado, guarda la fecha y no se duplica. Toda la regla vive en microflows, no en botones.',
    refs: ['MF_Registro_CambiarEstado', 'MF_Registro_CheckIn', 'Registro'],
  },
  {
    title: 'Código QR por registro',
    body: 'Cada registro activo recibe un CodigoQR único. La pantalla muestra el código y el QR; el escaneo es una comodidad y el ingreso manual del código es el respaldo obligatorio.',
    refs: ['CodigoQR', 'Widget QR', 'P_CheckIn'],
  },
  {
    title: 'Historial de notificaciones',
    body: 'GCS_Comms guarda EventoId, RegistroId y TareaId como claves lógicas, no como asociaciones. El detalle resuelve el evento por ID para evitar un ciclo de dependencias entre módulos.',
    refs: ['Notificacion', 'GCS_Comms', 'Regla de dependencia'],
  },
];
