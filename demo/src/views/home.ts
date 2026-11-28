import { HOY } from '../data';
import {
  getCliente,
  getEvento,
  getRegion,
  getUser,
  currentUser,
  state,
  visibleEventos,
  visibleNotificaciones,
  visibleTareas,
  tareasVencidas,
  moverTarea,
} from '../store';
import type { Note, Tarea } from '../types';
import {
  avatar,
  esc,
  eventChip,
  fmtDate,
  fmtDay,
  fmtMonth,
  fmtTime,
  icon,
  normalize,
  ocupacion,
  occupancyArc,
  pct,
  plazas,
  priorityChip,
  progress,
  sendChip,
  toast,
  typePill,
} from '../ui';

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function heroEvent() {
  const eventos = visibleEventos();
  const enCurso = eventos.find((evento) => evento.estado === 'En curso');
  if (enCurso) return enCurso;
  return [...eventos]
    .filter((evento) => ['Publicado', 'Borrador'].includes(evento.estado))
    .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
}

function taskRow(tarea: Tarea): string {
  const evento = getEvento(tarea.eventoId);
  const responsable = getUser(tarea.responsableId);
  const overdue = tarea.estado !== 'Completada' && tarea.fechaLimite.slice(0, 10) < HOY;
  return `<li class="work-row ${overdue ? 'is-overdue' : ''}">
    <button class="task-check" data-complete-task="${tarea.id}" aria-label="Completar ${tarea.titulo}" title="Marcar como completada">${icon('check', 14)}</button>
    <div class="work-copy">
      <strong>${tarea.titulo}</strong>
      <span>${evento?.nombre ?? ''}</span>
    </div>
    ${priorityChip(tarea.prioridad)}
    <span class="work-due ${overdue ? 'is-late' : ''}">${overdue ? 'Venció' : ''} ${fmtDate(tarea.fechaLimite, 'short')}</span>
    ${responsable ? avatar(responsable.nombre, 'sm', responsable.color) : ''}
  </li>`;
}

export function renderHome(): string {
  const user = currentUser();
  const eventos = visibleEventos();
  const tareas = visibleTareas();
  const abiertas = tareas.filter((tarea) => tarea.estado !== 'Completada');
  const vencidas = tareasVencidas(tareas);
  const notificaciones = visibleNotificaciones();
  const porRevisar = notificaciones.filter((notificacion) => notificacion.estado !== 'Enviado');
  const hero = heroEvent();
  const proximos = [...eventos]
    .filter((evento) => !['Finalizado', 'Cancelado'].includes(evento.estado))
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .slice(0, 4);
  const miTrabajo = [...abiertas]
    .sort((a, b) => {
      const aLate = a.fechaLimite.slice(0, 10) < HOY ? 0 : 1;
      const bLate = b.fechaLimite.slice(0, 10) < HOY ? 0 : 1;
      return aLate - bLate || a.fechaLimite.localeCompare(b.fechaLimite);
    })
    .slice(0, 5);
  const alertas: Array<{ tone: string; icon: string; title: string; body: string; href: string; action: string }> = [];

  const lleno = eventos.find(
    (evento) => ocupacion(evento) >= evento.aforo && evento.listaEspera > 0 && evento.estado !== 'Cancelado',
  );
  if (lleno) {
    alertas.push({
      tone: 'warn',
      icon: 'users',
      title: 'Aforo completo con lista de espera',
      body: `${lleno.nombre} tiene ${lleno.listaEspera} personas esperando un lugar.`,
      href: `#/eventos/${lleno.id}`,
      action: 'Revisar lista',
    });
  }
  if (vencidas.length) {
    alertas.push({
      tone: 'danger',
      icon: 'clock',
      title: `${vencidas.length} ${vencidas.length === 1 ? 'tarea vencida' : 'tareas vencidas'}`,
      body: 'Hay pendientes con fecha límite anterior a hoy que requieren seguimiento.',
      href: '#/tareas',
      action: 'Abrir tareas',
    });
  }
  const fallidas = notificaciones.filter((notificacion) => notificacion.estado === 'Fallido');
  if (fallidas.length && state.role !== 'Miembro de equipo') {
    alertas.push({
      tone: 'danger',
      icon: 'mail',
      title: `${fallidas.length} correos fallidos`,
      body: 'Revisa el historial de envíos y reenvía a los destinatarios afectados.',
      href: '#/envios',
      action: 'Ver envíos',
    });
  }
  const borradores = eventos.filter((evento) => evento.estado === 'Borrador');
  if (borradores.length) {
    alertas.push({
      tone: 'info',
      icon: 'edit',
      title: `${borradores.length} ${borradores.length === 1 ? 'borrador espera' : 'borradores esperan'} publicación`,
      body: 'Completa fechas, aforo y modalidad para generar el enlace público.',
      href: '#/eventos',
      action: 'Ver borradores',
    });
  }

  const recientes = [...notificaciones]
    .sort((a, b) => (b.fechaEnvio ?? b.fechaProgramada).localeCompare(a.fechaEnvio ?? a.fechaProgramada))
    .slice(0, 4);

  const roleHint =
    state.role === 'Miembro de equipo'
      ? 'Ves los eventos publicados y solo las tareas que tienes asignadas.'
      : state.role === 'Administrador'
        ? 'Tienes visibilidad de todos los eventos, catálogos y envíos.'
        : 'Estás viendo únicamente los eventos que organizas.';

  return `
  <div class="demo-note">
    <span class="demo-note-icon">${icon('spark', 15)}</span>
    <p><strong>Prototipo de referencia.</strong> Los datos son ficticios y las acciones no afectan sistemas reales. Usa <em>Vista</em> en la barra superior para probar cada rol y <em>Notas Mendix</em> para ver qué construir.</p>
    <button class="link-btn" data-toggle-annotations>Ver notas de esta pantalla ${icon('arrowRight', 14)}</button>
  </div>

  <header class="home-head">
    <div>
      <p class="home-date">${capitalize(fmtDate(HOY, 'long'))}</p>
      <h1>${greeting()}${user ? `, ${user.nombre.split(' ')[0]}` : ''}</h1>
      <p class="page-sub">${roleHint}</p>
    </div>
    <div class="quick-actions">
      ${
        state.role !== 'Miembro de equipo'
          ? `<a class="quick-action" href="#/eventos/nuevo">${icon('plus', 18)}<span><strong>Crear evento</strong><em>Alta en borrador</em></span></a>`
          : ''
      }
      <a class="quick-action" href="#/tareas">${icon('tasks', 18)}<span><strong>Mis tareas</strong><em>${abiertas.length} abiertas</em></span></a>
      ${
        state.role !== 'Miembro de equipo'
          ? `<a class="quick-action" href="#/checkin">${icon('qr', 18)}<span><strong>Check-in</strong><em>Día del evento</em></span></a>`
          : ''
      }
      <a class="quick-action" href="#/calendario">${icon('calendar', 18)}<span><strong>Calendario</strong><em>Agenda completa</em></span></a>
    </div>
  </header>

  ${
    hero
      ? `<section class="next-event type-${normalize(hero.tipo)}" aria-labelledby="next-event-title">
          <div class="next-date">
            <span class="next-month">${fmtMonth(new Date(hero.inicio))}</span>
            <strong>${fmtDay(hero.inicio)}</strong>
            <span class="next-time">${fmtTime(hero.inicio)} h</span>
          </div>
          <div class="next-main">
            <div class="next-flags">
              <span class="next-label">${hero.estado === 'En curso' ? 'Sucede hoy' : 'Próximo evento'}</span>
              ${eventChip(hero.estado)}
              ${typePill(hero.tipo)}
            </div>
            <h2 id="next-event-title">${hero.nombre}</h2>
            <p class="next-meta">${icon('pins', 15)} ${hero.ubicacion || 'Evento virtual'} <span class="meta-sep">·</span> ${getCliente(hero.clienteId)?.nombre ?? ''} <span class="meta-sep">·</span> ${getRegion(hero.regionId)?.nombre ?? ''}</p>
            <p class="next-desc">${hero.descripcion.split('.')[0]}.</p>
            <div class="next-actions">
              <a class="btn btn-primary" href="#/eventos/${hero.id}">Abrir evento ${icon('arrowRight', 15)}</a>
              ${
                hero.estado === 'En curso' && state.role !== 'Miembro de equipo'
                  ? `<a class="btn btn-secondary" href="#/checkin">${icon('qr', 15)} Ir a check-in</a>`
                  : `<a class="btn btn-secondary" href="#/eventos/${hero.id}">${icon('users', 15)} Ver asistentes</a>`
              }
            </div>
          </div>
          <div class="next-side">
            ${occupancyArc(hero, 152)}
            <div class="next-plazas"><strong>${plazas(hero)}</strong><span>plazas disponibles</span></div>
            <div class="next-waitlist">${icon('clock', 14)} ${hero.listaEspera} en lista de espera</div>
          </div>
        </section>`
      : `<section class="panel">${icon('calendar', 24)}<h2>Sin eventos próximos</h2><p class="muted">Crea un evento para empezar a operar la agenda.</p></section>`
  }

  <section class="kpi-band" aria-label="Indicadores personales">
    <a class="kpi" href="#/eventos">
      <span class="kpi-label">Eventos activos</span>
      <strong class="kpi-value">${eventos.filter((evento) => ['Borrador', 'Publicado', 'En curso'].includes(evento.estado)).length}</strong>
      <span class="kpi-foot">${eventos.filter((evento) => evento.estado === 'Publicado').length} publicados</span>
    </a>
    <a class="kpi" href="#/tareas">
      <span class="kpi-label">Tareas abiertas</span>
      <strong class="kpi-value">${abiertas.length}</strong>
      <span class="kpi-foot">${tareas.filter((tarea) => tarea.estado === 'En progreso').length} en progreso</span>
    </a>
    <a class="kpi ${vencidas.length ? 'kpi-alert' : ''}" href="#/tareas">
      <span class="kpi-label">Vencidas</span>
      <strong class="kpi-value">${vencidas.length}</strong>
      <span class="kpi-foot">${vencidas.length ? 'Requieren atención hoy' : 'Todo al día'}</span>
    </a>
    ${
      state.role === 'Miembro de equipo'
        ? `<a class="kpi" href="#/tareas">
            <span class="kpi-label">Tareas completadas</span>
            <strong class="kpi-value">${tareas.filter((tarea) => tarea.estado === 'Completada').length}</strong>
            <span class="kpi-foot">De tus tareas asignadas</span>
          </a>`
        : `<a class="kpi" href="#/envios">
            <span class="kpi-label">Envíos por revisar</span>
            <strong class="kpi-value">${porRevisar.length}</strong>
            <span class="kpi-foot">${fallidas.length} fallidos · ${notificaciones.filter((item) => item.estado === 'Pendiente').length} pendientes</span>
          </a>`
    }
  </section>

  <div class="home-grid">
    <section class="panel">
      ${/* Próximos eventos */ ''}
      <div class="section-head">
        <div><h2>Próximos eventos</h2><p>Agenda de los siguientes 90 días</p></div>
        <a class="link-btn" href="#/eventos">Ver todos ${icon('arrowRight', 14)}</a>
      </div>
      <ul class="event-rows">
        ${proximos
          .map((evento) => {
            const ocupados = ocupacion(evento);
            const percent = pct(ocupados, evento.aforo);
            return `<li>
              <a class="event-row" href="#/eventos/${evento.id}">
                <span class="event-date"><strong>${new Intl.DateTimeFormat('es-MX', { day: '2-digit' }).format(new Date(evento.inicio))}</strong><em>${new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(new Date(evento.inicio)).replace('.', '')}</em></span>
                <span class="event-row-main">
                  <strong>${evento.nombre}</strong>
                  <span>${getCliente(evento.clienteId)?.nombre ?? ''} <span class="meta-sep">·</span> ${evento.modalidad} <span class="meta-sep">·</span> ${fmtTime(evento.inicio)} h</span>
                  <span class="mini-occupancy">${progress(ocupados, evento.aforo, percent >= 100 ? 'red' : percent >= 80 ? 'amber' : 'green')}<em>${ocupados}/${evento.aforo}</em></span>
                </span>
                ${eventChip(evento.estado)}
              </a>
            </li>`;
          })
          .join('')}
      </ul>
    </section>

    <section class="panel">
      <div class="section-head">
        <div><h2>Mi trabajo</h2><p>Tareas abiertas por fecha límite</p></div>
        <a class="link-btn" href="#/tareas">Ver tablero ${icon('arrowRight', 14)}</a>
      </div>
      ${
        miTrabajo.length
          ? `<ul class="work-list">${miTrabajo.map(taskRow).join('')}</ul>`
          : `<div class="panel-empty">${icon('check-circle', 22)}<p>No tienes tareas abiertas.</p></div>`
      }
      <div class="work-foot"><span>${abiertas.length} tareas abiertas en total</span><a class="link-btn" href="#/tareas">Gestionar ${icon('arrowRight', 13)}</a></div>
    </section>
  </div>

  <div class="home-grid">
    <section class="panel">
      <div class="section-head">
        <div><h2>Requiere tu atención</h2><p>Lo que conviene resolver antes de seguir</p></div>
      </div>
      <div class="alert-list">
        ${
          alertas.length
            ? alertas
                .map(
                  (alerta) => `<a class="alert-row alert-${alerta.tone}" href="${alerta.href}">
                    <span class="alert-icon">${icon(alerta.icon, 17)}</span>
                    <span class="alert-copy"><strong>${alerta.title}</strong><span>${alerta.body}</span></span>
                    <span class="alert-action">${alerta.action} ${icon('arrowRight', 13)}</span>
                  </a>`,
                )
                .join('')
            : `<div class="panel-empty">${icon('check-circle', 22)}<p>No hay alertas pendientes.</p></div>`
        }
      </div>
    </section>

    ${
      state.role === 'Miembro de equipo'
        ? `<section class="panel">
            <div class="section-head">
              <div><h2>Agenda del equipo</h2><p>Próximos eventos publicados</p></div>
              <a class="link-btn" href="#/calendario">Calendario ${icon('arrowRight', 14)}</a>
            </div>
            <ul class="event-rows">
              ${proximos
                .slice(0, 3)
                .map(
                  (evento) => `<li>
                    <a class="event-row" href="#/eventos/${evento.id}">
                      <span class="event-date"><strong>${new Intl.DateTimeFormat('es-MX', { day: '2-digit' }).format(new Date(evento.inicio))}</strong><em>${new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(new Date(evento.inicio)).replace('.', '')}</em></span>
                      <span class="event-row-main">
                        <strong>${esc(evento.nombre)}</strong>
                        <span>${esc(getCliente(evento.clienteId)?.nombre ?? '')} <span class="meta-sep">·</span> ${fmtTime(evento.inicio)} h</span>
                      </span>
                      ${eventChip(evento.estado)}
                    </a>
                  </li>`,
                )
                .join('')}
            </ul>
            <div class="work-foot"><span>${icon('eye', 12)} Vista de solo lectura</span><a class="link-btn" href="#/eventos">Ver todos ${icon('arrowRight', 13)}</a></div>
          </section>`
        : `<section class="panel">
            <div class="section-head">
              <div><h2>Actividad de correo</h2><p>Últimos envíos relacionados con tus eventos</p></div>
              <a class="link-btn" href="#/envios">Historial ${icon('arrowRight', 14)}</a>
            </div>
            <ul class="activity-list">
              ${recientes
                .map(
                  (notificacion) => `<li class="activity-row">
                    <span class="activity-icon ${notificacion.estado === 'Fallido' ? 'is-error' : notificacion.estado === 'Pendiente' ? 'is-pending' : ''}">${icon(notificacion.estado === 'Fallido' ? 'alert' : notificacion.estado === 'Pendiente' ? 'clock' : 'check', 14)}</span>
                    <span class="activity-copy"><strong>${notificacion.tipo}</strong><span>${getEvento(notificacion.eventoId)?.nombre ?? ''}</span></span>
                    ${sendChip(notificacion.estado)}
                    <span class="activity-time">${fmtDate(notificacion.fechaEnvio ?? notificacion.fechaProgramada, 'short')}</span>
                  </li>`,
                )
                .join('')}
            </ul>
          </section>`
    }
  </div>`;
}

export function mountHome(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-complete-task]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.completeTask;
      if (!id) return;
      moverTarea(id, 'Completada');
      toast('Tarea marcada como completada');
    });
  });
}

export const homeNotes: Note[] = [
  {
    title: 'Página de inicio por rol',
    body: 'Una sola página P_Inicio con data sources condicionados por el rol. El organizador ve sus eventos; el miembro de equipo solo eventos publicados y sus tareas; el administrador ve todo.',
    refs: ['P_Inicio', 'DS_MisEventos', 'XPath por rol'],
  },
  {
    title: 'Próximo evento y ocupación',
    body: 'El bloque principal toma el evento en curso o el publicado más cercano. La ocupación no se guarda: se calcula con registros en estado Registrado, Confirmado o Asistió y el aforo máximo.',
    refs: ['Evento', 'Registro', 'MF_Evento_PlazasDisponibles'],
  },
  {
    title: 'Accesos rápidos condicionados',
    body: 'Crear evento y check-in solo aparecen para Administrador y Organizador. El miembro de equipo conserva Mis tareas y Calendario. La validación real se repite en el microflow, no solo en la página.',
    refs: ['UserRole', 'P_Inicio', 'ACT_AccesosRapidos'],
  },
  {
    title: 'Alertas calculadas',
    body: 'Las alertas de aforo, tareas vencidas, correos fallidos y borradores se derivan en tiempo de carga. No hay una entidad de alertas en el MVP.',
    refs: ['MF_TareasVencidas', 'Notificacion', 'Evento'],
  },
  {
    title: 'Tareas en la página',
    body: 'Completar desde inicio ejecuta la misma transición de estado que el kanban y guarda FechaCompletada. La acción se deshabilita si la tarea no está asignada al usuario actual.',
    refs: ['MF_Tarea_CambiarEstado', 'Tarea'],
  },
];
