import { HOY } from '../data';
import {
  getCliente,
  getRegion,
  getUser,
  notify,
  state,
  tareasVencidas,
  visibleEventos,
  visibleNotificaciones,
  visibleTareas,
} from '../store';
import type { Evento, Note } from '../types';
import {
  avatar,
  esc,
  fmtTime,
  icon,
  normalize,
  ocupacion,
  pageHead,
  pct,
  plazas,
  progress,
} from '../ui';

const filters = { periodo: '2026', region: 'Todas' };

function periodEvents(): Evento[] {
  const base = visibleEventos().filter(
    (evento) => filters.region === 'Todas' || getRegion(evento.regionId)?.nombre === filters.region,
  );
  if (filters.periodo === 'todo') return base;
  if (filters.periodo === '2026') return base.filter((evento) => evento.inicio.startsWith('2026'));
  if (filters.periodo === '2027') return base.filter((evento) => evento.inicio.startsWith('2027'));
  const [year, month, day] = HOY.split('-').map(Number);
  const start = new Date(year, month - 1, day);
  const end = new Date(start);
  end.setDate(end.getDate() + 90);
  return base.filter((evento) => {
    const inicio = new Date(evento.inicio);
    return inicio >= start && inicio <= end;
  });
}

function donut(eventos: Evento[]): string {
  const states = [
    { label: 'Borrador', color: '#9a9f9b' },
    { label: 'Publicado', color: '#0c6b57' },
    { label: 'En curso', color: '#e9b949' },
    { label: 'Finalizado', color: '#2d5b8e' },
    { label: 'Cancelado', color: '#c46b5a' },
  ];
  const total = eventos.length || 1;
  let acc = 0;
  const gradient = states
    .map((state) => {
      const count = eventos.filter((evento) => evento.estado === state.label).length;
      const from = (acc / total) * 100;
      acc += count;
      const to = (acc / total) * 100;
      return `${state.color} ${from}% ${to}%`;
    })
    .join(', ');
  return `<div class="donut-wrap">
    <div class="donut" style="background: conic-gradient(${gradient})">
      <div class="donut-hole"><strong>${eventos.length}</strong><span>eventos</span></div>
    </div>
    <ul class="donut-legend">
      ${states
        .map((state) => {
          const count = eventos.filter((evento) => evento.estado === state.label).length;
          return `<li><i style="background:${state.color}"></i><span>${state.label}</span><strong>${count}</strong></li>`;
        })
        .join('')}
    </ul>
  </div>`;
}

function typeBars(eventos: Evento[]): string {
  const types: Evento['tipo'][] = ['Conferencia', 'Capacitación', 'Webinar', 'Reunión ejecutiva'];
  const max = Math.max(1, ...types.map((tipo) => eventos.filter((evento) => evento.tipo === tipo).length));
  return `<div class="bar-chart">
    ${types
      .map((tipo) => {
        const count = eventos.filter((evento) => evento.tipo === tipo).length;
        return `<div class="bar-row">
          <span class="bar-label">${tipo}</span>
          <div class="bar-track"><span class="type-${normalize(tipo)}" style="width:${(count / max) * 100}%"></span></div>
          <strong>${count}</strong>
        </div>`;
      })
      .join('')}
  </div>`;
}

function attendanceBars(eventos: Evento[]): string {
  const items = [...eventos]
    .filter((evento) => !['Borrador', 'Cancelado'].includes(evento.estado))
    .sort((a, b) => ocupacion(b) - ocupacion(a))
    .slice(0, 5);
  return `<div class="att-bars">
    ${items
      .map((evento) => {
        const usado = ocupacion(evento);
        const percent = pct(usado, evento.aforo);
        return `<a class="att-bar" href="#/eventos/${evento.id}">
          <span class="att-name">${esc(evento.nombre)}<em>${getCliente(evento.clienteId)?.nombre ?? ''}</em></span>
          <div class="att-track">${progress(usado, evento.aforo, percent >= 100 ? 'red' : percent >= 80 ? 'amber' : 'green')}</div>
          <strong>${usado}<span>/${evento.aforo}</span></strong>
        </a>`;
      })
      .join('')}
  </div>`;
}

function taskBars(): string {
  const tareas = visibleTareas();
  const users = [...new Set(tareas.map((tarea) => tarea.responsableId))]
    .map((id) => getUser(id))
    .filter(Boolean);
  const max = Math.max(1, ...users.map((user) => tareas.filter((tarea) => tarea.responsableId === user?.id).length));
  return `<div class="task-chart">
    ${users
      .map((user) => {
        const items = tareas.filter((tarea) => tarea.responsableId === user?.id);
        const pendiente = items.filter((tarea) => tarea.estado === 'Pendiente').length;
        const progreso = items.filter((tarea) => tarea.estado === 'En progreso').length;
        const bloqueada = items.filter((tarea) => tarea.estado === 'Bloqueada').length;
        const completada = items.filter((tarea) => tarea.estado === 'Completada').length;
        const total = items.length;
        return `<div class="task-bar-row">
          <span class="task-bar-user">${avatar(user?.nombre ?? '', 'sm', user?.color)}<span>${esc(user?.nombre ?? '')}</span></span>
          <div class="stacked-bar" style="width:${(total / max) * 100}%">
            ${pendiente ? `<i class="seg-pendiente" style="flex:${pendiente}" title="Pendientes"></i>` : ''}
            ${progreso ? `<i class="seg-progreso" style="flex:${progreso}" title="En progreso"></i>` : ''}
            ${bloqueada ? `<i class="seg-bloqueada" style="flex:${bloqueada}" title="Bloqueadas"></i>` : ''}
            ${completada ? `<i class="seg-completada" style="flex:${completada}" title="Completadas"></i>` : ''}
          </div>
          <strong>${total}</strong>
        </div>`;
      })
      .join('')}
    <div class="stacked-legend">
      <span><i class="seg-pendiente"></i>Pendientes</span>
      <span><i class="seg-progreso"></i>En progreso</span>
      <span><i class="seg-bloqueada"></i>Bloqueadas</span>
      <span><i class="seg-completada"></i>Completadas</span>
    </div>
  </div>`;
}

export function renderTablero(): string {
  const eventos = periodEvents();
  const tareas = visibleTareas().filter((tarea) => eventos.some((evento) => evento.id === tarea.eventoId));
  const vencidas = tareasVencidas(tareas);
  const inscritos = eventos.reduce((total, evento) => total + ocupacion(evento), 0);
  const asistentes = eventos.reduce((total, evento) => total + evento.asistieron, 0);
  const noAsistio = state.registros.filter(
    (registro) => registro.estado === 'No asistió' && eventos.some((evento) => evento.id === registro.eventoId),
  ).length;
  const tasa = asistentes + noAsistio ? Math.round((asistentes / (asistentes + noAsistio)) * 100) : 0;
  const activos = eventos.filter((evento) => ['Publicado', 'En curso'].includes(evento.estado)).length;
  const fallidas = visibleNotificaciones().filter((notificacion) => notificacion.estado === 'Fallido').length;
  const regiones = [...new Set(visibleEventos().map((evento) => getRegion(evento.regionId)?.nombre))].filter(Boolean);
  const proximos = [...eventos]
    .filter((evento) => !['Finalizado', 'Cancelado'].includes(evento.estado))
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .slice(0, 4);
  const conEspera = eventos.filter((evento) => evento.listaEspera > 0 && evento.estado === 'Publicado');

  return `
    ${pageHead(
      'Tablero',
      'La salud de la operación en un vistazo: agenda, inscripción, asistencia y tareas.',
      `<label class="select-field">
        <span>Periodo</span>
        <select id="dash-period">
          <option value="2026" ${filters.periodo === '2026' ? 'selected' : ''}>Año 2026</option>
          <option value="2027" ${filters.periodo === '2027' ? 'selected' : ''}>Año 2027</option>
          <option value="90" ${filters.periodo === '90' ? 'selected' : ''}>Próximos 90 días</option>
          <option value="todo" ${filters.periodo === 'todo' ? 'selected' : ''}>Todo el histórico</option>
        </select>
        ${icon('chevron-down', 14)}
      </label>
      <label class="select-field">
        <span>Región</span>
        <select id="dash-region">
          <option value="Todas" ${filters.region === 'Todas' ? 'selected' : ''}>Todas</option>
          ${regiones.map((region) => `<option ${filters.region === region ? 'selected' : ''}>${region}</option>`).join('')}
        </select>
        ${icon('chevron-down', 14)}
      </label>`,
    )}

    <section class="kpi-band dash-kpis">
      <a class="kpi" href="#/eventos">
        <span class="kpi-label">Eventos activos</span>
        <strong class="kpi-value">${activos}</strong>
        <span class="kpi-foot">${eventos.length} en el periodo</span>
      </a>
      <a class="kpi" href="#/eventos">
        <span class="kpi-label">Inscritos</span>
        <strong class="kpi-value">${new Intl.NumberFormat('es-MX').format(inscritos)}</strong>
        <span class="kpi-foot">Lugares ocupados</span>
      </a>
      <div class="kpi">
        <span class="kpi-label">Tasa de asistencia</span>
        <strong class="kpi-value">${tasa}%</strong>
        <span class="kpi-foot">${asistentes} asistentes acreditados</span>
      </div>
      <a class="kpi" href="#/tareas">
        <span class="kpi-label">Tareas pendientes</span>
        <strong class="kpi-value">${tareas.filter((tarea) => tarea.estado !== 'Completada').length}</strong>
        <span class="kpi-foot">${tareas.filter((tarea) => tarea.estado === 'En progreso').length} en progreso</span>
      </a>
      <a class="kpi ${vencidas.length ? 'kpi-alert' : ''}" href="#/tareas">
        <span class="kpi-label">Tareas vencidas</span>
        <strong class="kpi-value">${vencidas.length}</strong>
        <span class="kpi-foot">${vencidas.length ? 'Requieren seguimiento' : 'Sin pendientes vencidos'}</span>
      </a>
    </section>

    <div class="dash-grid">
      <section class="panel">
        <div class="section-head"><div><h2>Eventos por estado</h2><p>Distribución del periodo seleccionado</p></div></div>
        ${donut(eventos)}
      </section>
      <section class="panel">
        <div class="section-head"><div><h2>Eventos por tipo</h2><p>Mezcla de formatos en la agenda</p></div></div>
        ${typeBars(eventos)}
      </section>
    </div>

    <div class="dash-grid dash-grid-wide">
      <section class="panel">
        <div class="section-head">
          <div><h2>Ocupación por evento</h2><p>Los eventos con más lugares comprometidos</p></div>
          <a class="link-btn" href="#/eventos">Ver eventos ${icon('arrowRight', 13)}</a>
        </div>
        ${attendanceBars(eventos)}
      </section>
      <section class="panel">
        <div class="section-head"><div><h2>Carga por responsable</h2><p>Tareas del periodo, por estado</p></div></div>
        ${taskBars()}
      </section>
    </div>

    <div class="dash-grid">
      <section class="panel">
        <div class="section-head"><div><h2>Próximos eventos</h2><p>Lo que viene en la agenda</p></div></div>
        <ul class="dash-events">
          ${proximos
            .map(
              (evento) => `<li><a href="#/eventos/${evento.id}">
                <span class="dash-event-date"><strong>${new Date(evento.inicio).getDate()}</strong><em>${new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(new Date(evento.inicio)).replace('.', '')}</em></span>
                <span class="dash-event-copy"><strong>${esc(evento.nombre)}</strong><span>${getCliente(evento.clienteId)?.nombre ?? ''} · ${fmtTime(evento.inicio)} h</span></span>
                <span class="dash-event-occ">${ocupacion(evento)}/${evento.aforo}<em>${plazas(evento)} libres</em></span>
              </a></li>`,
            )
            .join('')}
        </ul>
      </section>
      <section class="panel">
        <div class="section-head"><div><h2>Alertas de operación</h2><p>Lo que requiere una decisión</p></div></div>
        <div class="alert-list">
          ${
            conEspera.length
              ? conEspera
                  .slice(0, 1)
                  .map(
                    (evento) => `<a class="alert-row alert-warn" href="#/eventos/${evento.id}">
                      <span class="alert-icon">${icon('users', 16)}</span>
                      <span class="alert-copy"><strong>Lista de espera activa</strong><span>${evento.nombre} tiene ${evento.listaEspera} personas esperando.</span></span>
                      ${icon('arrowRight', 14)}
                    </a>`,
                  )
                  .join('')
              : ''
          }
          ${
            fallidas
              ? `<a class="alert-row alert-danger" href="#/envios">
                  <span class="alert-icon">${icon('mail', 16)}</span>
                  <span class="alert-copy"><strong>${fallidas} correos fallidos</strong><span>Revisa el error y reenvía desde el historial.</span></span>
                  ${icon('arrowRight', 14)}
                </a>`
              : ''
          }
          ${
            vencidas.length
              ? `<a class="alert-row alert-danger" href="#/tareas">
                  <span class="alert-icon">${icon('clock', 16)}</span>
                  <span class="alert-copy"><strong>${vencidas.length} tareas vencidas</strong><span>El equipo necesita desbloquear o replanificar.</span></span>
                  ${icon('arrowRight', 14)}
                </a>`
              : ''
          }
          ${!conEspera.length && !fallidas && !vencidas.length ? `<div class="panel-empty">${icon('check-circle', 22)}<p>Sin alertas en el periodo.</p></div>` : ''}
        </div>
        <div class="dash-foot">${icon('info', 14)} Los KPIs se calculan al abrir la página; no se almacenan totales.</div>
      </section>
    </div>

    <p class="page-disclaimer">Vista de solo lectura. Un organizador ve únicamente sus eventos; el administrador ve la operación completa.</p>
  `;
}

export function mountTablero(root: HTMLElement): void {
  root.querySelector<HTMLSelectElement>('#dash-period')?.addEventListener('change', (event) => {
    filters.periodo = (event.target as HTMLSelectElement).value;
    notify();
  });
  root.querySelector<HTMLSelectElement>('#dash-region')?.addEventListener('change', (event) => {
    filters.region = (event.target as HTMLSelectElement).value;
    notify();
  });
}

export const dashboardNotes: Note[] = [
  {
    title: 'Proyección de solo lectura',
    body: 'P_Tablero calcula todo al abrir la página y no escribe en el dominio. Los filtros de región y periodo se aplican a las consultas de eventos, registros y tareas.',
    refs: ['P_Tablero', 'GCS_Dashboard', 'ADR-09'],
  },
  {
    title: 'Definición de KPIs',
    body: 'Inscritos = Registrado + Confirmado + Asistió. Tasa de asistencia = Asistió / (Asistió + No asistió) de eventos cerrados. Tareas pendientes = estado distinto de Completada. Vencidas = fecha límite anterior a hoy.',
    refs: ['MF_Dashboard_KPIs', 'Registro', 'Tarea'],
  },
  {
    title: 'Permisos del tablero',
    body: 'El administrador ve todo; el organizador ve sus eventos y tareas. El miembro de equipo no accede al tablero en el MVP. Cada tarjeta enlaza a la lista correspondiente.',
    refs: ['XPath Evento', 'UserRole', 'P_Tablero'],
  },
  {
    title: 'Rendimiento',
    body: 'Los agregados usan índices por estado y fecha. Si el volumen crece, se materializa una tabla de resumen; no se guardan totales operativos para evitar inconsistencias.',
    refs: ['Índice (Estado, FechaInicio)', 'Escalabilidad de datos'],
  },
];
