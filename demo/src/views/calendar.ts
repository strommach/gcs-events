import { HOY } from '../data';
import {
  getCliente,
  getEvento,
  getRegion,
  getUser,
  notify,
  state,
  visibleEventos,
} from '../store';
import type { Evento, Note } from '../types';
import {
  esc,
  eventChip,
  fmtDate,
  fmtTime,
  icon,
  normalize,
  ocupacion,
  openDrawer,
  openModal,
  pageHead,
  pct,
  progress,
  typePill,
} from '../ui';

type CalendarView = 'mes' | 'semana' | 'agenda';

let view: CalendarView = 'mes';
let cursor = new Date(2026, 9, 1);

const filters = {
  region: 'Todas',
  tipo: 'Todos',
  estado: 'Todos',
  cliente: 'Todos',
};

const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function dateOnly(iso: string): Date {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

function key(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function events(): Evento[] {
  return visibleEventos()
    .filter((evento) => filters.region === 'Todas' || getRegion(evento.regionId)?.nombre === filters.region)
    .filter((evento) => filters.tipo === 'Todos' || evento.tipo === filters.tipo)
    .filter((evento) => filters.estado === 'Todos' || evento.estado === filters.estado)
    .filter((evento) => filters.cliente === 'Todos' || getCliente(evento.clienteId)?.nombre === filters.cliente)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

function eventPill(evento: Evento, compact = false): string {
  return `<button class="cal-pill type-${normalize(evento.tipo)} ${compact ? 'is-compact' : ''}" data-cal-event="${evento.id}" title="${esc(evento.nombre)} · ${evento.estado}">
    <span class="cal-pill-time">${fmtTime(evento.inicio)}</span>
    <span class="cal-pill-name">${esc(evento.nombre)}</span>
  </button>`;
}

function monthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function calendarDays(): Date[] {
  const start = monthStart(cursor);
  const offset = (start.getDay() + 6) % 7;
  const first = new Date(start);
  first.setDate(first.getDate() - offset);
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(first);
    day.setDate(first.getDate() + index);
    return day;
  });
}

function monthView(): string {
  const days = calendarDays();
  const all = events();
  const weekLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  return `<div class="cal-month">
    <div class="cal-weekdays">${weekLabels.map((label) => `<span>${label}</span>`).join('')}</div>
    <div class="cal-grid">
      ${days
        .map((day) => {
          const dayEvents = all.filter((evento) => key(dateOnly(evento.inicio)) === key(day));
          const other = day.getMonth() !== cursor.getMonth();
          const today = key(day) === HOY;
          return `<div class="cal-day ${other ? 'is-other' : ''} ${today ? 'is-today' : ''}">
            <div class="cal-day-head"><span>${day.getDate()}</span>${today ? '<em>Hoy</em>' : ''}</div>
            <div class="cal-day-events">
              ${dayEvents.slice(0, 2).map((evento) => eventPill(evento, true)).join('')}
              ${dayEvents.length > 2 ? `<button class="cal-more" data-cal-day="${key(day)}">+${dayEvents.length - 2} más</button>` : ''}
            </div>
          </div>`;
        })
        .join('')}
    </div>
  </div>`;
}

function weekDates(): Date[] {
  const offset = (cursor.getDay() + 6) % 7;
  const monday = new Date(cursor);
  monday.setDate(cursor.getDate() - offset);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return day;
  });
}

function weekView(): string {
  const days = weekDates();
  const all = events();
  return `<div class="cal-week">
    ${days
      .map((day) => {
        const dayEvents = all.filter((evento) => key(dateOnly(evento.inicio)) === key(day));
        const today = key(day) === HOY;
        return `<div class="cal-week-col ${today ? 'is-today' : ''}">
          <header><span>${new Intl.DateTimeFormat('es-MX', { weekday: 'short' }).format(day).replace('.', '')}</span><strong>${day.getDate()}</strong></header>
          <div class="cal-week-events">
            ${dayEvents.length ? dayEvents.map((evento) => eventPill(evento)).join('') : `<span class="cal-week-empty">Sin eventos</span>`}
          </div>
        </div>`;
      })
      .join('')}
  </div>`;
}

function agendaView(): string {
  const start = monthStart(cursor);
  const all = events().filter((evento) => dateOnly(evento.inicio) >= start);
  if (!all.length) {
    return `<div class="empty"><div class="empty-mark">${icon('calendar', 22)}</div><h3>Sin eventos en este periodo</h3><p>Cambia los filtros o navega a otro mes para ver la agenda.</p></div>`;
  }
  const groups = new Map<string, Evento[]>();
  all.forEach((evento) => {
    const day = evento.inicio.slice(0, 10);
    groups.set(day, [...(groups.get(day) ?? []), evento]);
  });
  return `<div class="agenda">
    ${[...groups.entries()]
      .map(
        ([day, items]) => `<section class="agenda-group">
          <div class="agenda-date">
            <strong>${new Date(`${day}T12:00:00`).getDate()}</strong>
            <span>${new Intl.DateTimeFormat('es-MX', { weekday: 'long', month: 'long' }).format(new Date(`${day}T12:00:00`))}</span>
          </div>
          <div class="agenda-items">
            ${items
              .map(
                (evento) => `<button class="agenda-item type-${normalize(evento.tipo)}" data-cal-event="${evento.id}">
                  <span class="agenda-time">${fmtTime(evento.inicio)}<em>${fmtTime(evento.fin)}</em></span>
                  <span class="agenda-copy"><strong>${esc(evento.nombre)}</strong><span>${getCliente(evento.clienteId)?.nombre ?? ''} · ${evento.modalidad} · ${getRegion(evento.regionId)?.nombre ?? ''}</span></span>
                  ${eventChip(evento.estado)}
                  ${icon('chevron-right', 15)}
                </button>`,
              )
              .join('')}
          </div>
        </section>`,
      )
      .join('')}
  </div>`;
}

function title(): string {
  if (view === 'semana') {
    const days = weekDates();
    const start = days[0];
    const end = days[6];
    return `${start.getDate()} ${MONTHS[start.getMonth()].slice(0, 3)} – ${end.getDate()} ${MONTHS[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;
  }
  return `${view === 'agenda' ? 'Agenda desde ' : ''}${MONTHS[cursor.getMonth()]} de ${cursor.getFullYear()}`;
}

function filterBar(): string {
  const all = visibleEventos();
  const regiones = [...new Set(all.map((evento) => getRegion(evento.regionId)?.nombre))].filter(Boolean);
  const clientes = [...new Set(all.map((evento) => getCliente(evento.clienteId)?.nombre))].filter(Boolean);
  return `<div class="cal-filters">
    <label class="select-field compact"><span>Región</span>
      <select data-cal-filter="region">${['Todas', ...regiones].map((region) => `<option ${filters.region === region ? 'selected' : ''}>${region}</option>`).join('')}</select>${icon('chevron-down', 13)}
    </label>
    <label class="select-field compact"><span>Tipo</span>
      <select data-cal-filter="tipo">${['Todos', 'Conferencia', 'Capacitación', 'Webinar', 'Reunión ejecutiva'].map((tipo) => `<option ${filters.tipo === tipo ? 'selected' : ''}>${tipo}</option>`).join('')}</select>${icon('chevron-down', 13)}
    </label>
    <label class="select-field compact"><span>Estado</span>
      <select data-cal-filter="estado">${['Todos', 'Borrador', 'Publicado', 'En curso', 'Finalizado', 'Cancelado'].map((estado) => `<option ${filters.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}</select>${icon('chevron-down', 13)}
    </label>
    <label class="select-field compact"><span>Cliente</span>
      <select data-cal-filter="cliente">${['Todos', ...clientes].map((cliente) => `<option ${filters.cliente === cliente ? 'selected' : ''}>${cliente}</option>`).join('')}</select>${icon('chevron-down', 13)}
    </label>
    <div class="toolbar-spacer"></div>
    <span class="cal-count">${events().length} eventos</span>
  </div>`;
}

export function renderCalendario(): string {
  const body = view === 'mes' ? monthView() : view === 'semana' ? weekView() : agendaView();
  return `
    ${pageHead(
      'Calendario',
      'Una sola agenda para regiones, clientes y tipos de evento.',
      `<div class="segmented segmented-sm" role="tablist" aria-label="Vista del calendario">
        ${(['mes', 'semana', 'agenda'] as CalendarView[]).map((mode) => `<button class="segment ${view === mode ? 'is-active' : ''}" data-cal-view="${mode}" role="tab" aria-selected="${view === mode}">${mode === 'mes' ? 'Mes' : mode === 'semana' ? 'Semana' : 'Agenda'}</button>`).join('')}
      </div>`,
    )}
    <div class="panel panel-flush cal-panel">
      <div class="cal-toolbar">
        <div class="cal-nav">
          <button class="icon-btn" data-cal-prev aria-label="Periodo anterior">${icon('chevron-left', 17)}</button>
          <button class="btn btn-secondary btn-sm" data-cal-today>Hoy</button>
          <button class="icon-btn" data-cal-next aria-label="Periodo siguiente">${icon('chevron-right', 17)}</button>
        </div>
        <h2 class="cal-title">${title()}</h2>
        ${filterBar()}
      </div>
      ${body}
      <div class="cal-foot">
        <div class="cal-legend">
          <span><i class="type-conferencia"></i>Conferencia</span>
          <span><i class="type-capacitacion"></i>Capacitación</span>
          <span><i class="type-webinar"></i>Webinar</span>
          <span><i class="type-reunion-ejecutiva"></i>Reunión ejecutiva</span>
        </div>
        <span class="cal-foot-note">${icon('info', 13)} ${state.role === 'Administrador' ? 'Vista global de todos los organizadores.' : 'Solo se muestran eventos visibles para tu rol.'}</span>
      </div>
    </div>
  `;
}

function openCalendarEvent(id: string): void {
  const evento = getEvento(id);
  if (!evento) return;
  const cliente = getCliente(evento.clienteId);
  const region = getRegion(evento.regionId);
  const organizador = getUser(evento.organizadorId);
  const usado = ocupacion(evento);
  openDrawer(`
    <div class="drawer-head">
      <p class="drawer-kicker">${fmtDate(evento.inicio, 'long')} · ${fmtTime(evento.inicio)}–${fmtTime(evento.fin)}</p>
      <h2>${esc(evento.nombre)}</h2>
      <div class="drawer-tags">${eventChip(evento.estado)} ${typePill(evento.tipo)} <span class="chip chip-neutral">${evento.modalidad}</span></div>
    </div>
    <div class="drawer-facts">
      <div><span>Cliente</span><strong>${esc(cliente?.nombre ?? '—')}</strong></div>
      <div><span>Región</span><strong>${esc(region?.nombre ?? '—')}</strong></div>
      <div><span>Organiza</span><strong>${esc(organizador?.nombre ?? '—')}</strong></div>
      <div><span>Zona horaria</span><strong>${evento.zona}</strong></div>
      <div class="span-2"><span>Ubicación</span><strong>${evento.ubicacion ? esc(evento.ubicacion) : 'Evento en línea'}</strong></div>
    </div>
    <section class="drawer-section">
      <h3>Ocupación</h3>
      <div class="occ-summary">
        <div class="occ-big"><strong>${usado}</strong><span>de ${evento.aforo} lugares</span></div>
        ${progress(usado, evento.aforo, usado >= evento.aforo ? 'red' : usado / evento.aforo >= 0.8 ? 'amber' : 'green')}
        <p class="occ-caption">${pct(usado, evento.aforo)}% ocupado · ${Math.max(0, evento.aforo - usado)} plazas libres</p>
      </div>
    </section>
    <a class="btn btn-primary btn-block" href="#/eventos/${evento.id}" data-close-drawer>${icon('external', 15)} Abrir detalle del evento</a>
    <p class="hint center">Las borradores solo son visibles para su organizador.</p>
  `);
}

function openDay(dayKey: string): void {
  const items = events().filter((evento) => evento.inicio.slice(0, 10) === dayKey);
  const date = new Date(`${dayKey}T12:00:00`);
  openModal({
    title: new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(date),
    body: items.length
      ? `<ul class="modal-event-list">${items
          .map(
            (evento) => `<li><a href="#/eventos/${evento.id}" data-close-modal>
              <span class="modal-event-time">${fmtTime(evento.inicio)}</span>
              <span><strong>${esc(evento.nombre)}</strong><em>${getCliente(evento.clienteId)?.nombre ?? ''} · ${evento.modalidad}</em></span>
              ${eventChip(evento.estado)}
            </a></li>`,
          )
          .join('')}</ul>`
      : `<p class="muted">No hay eventos este día con los filtros actuales.</p>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cerrar</button>`,
  });
}

function movePeriod(direction: number): void {
  if (view === 'semana') {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + direction * 7);
  } else if (view === 'agenda') {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + direction, 1);
  } else {
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() + direction, 1);
  }
}

export function mountCalendario(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-cal-view]').forEach((button) => {
    button.addEventListener('click', () => {
      view = button.dataset.calView as CalendarView;
      if (view === 'semana') {
        const [year, month, day] = HOY.split('-').map(Number);
        if (cursor.getFullYear() === year && cursor.getMonth() === month - 1) {
          cursor = new Date(year, month - 1, day);
        }
      }
      notify();
    });
  });
  root.querySelector<HTMLElement>('[data-cal-prev]')?.addEventListener('click', () => {
    movePeriod(-1);
    notify();
  });
  root.querySelector<HTMLElement>('[data-cal-next]')?.addEventListener('click', () => {
    movePeriod(1);
    notify();
  });
  root.querySelector<HTMLElement>('[data-cal-today]')?.addEventListener('click', () => {
    const [year, month, day] = HOY.split('-').map(Number);
    cursor = new Date(year, month - 1, day);
    notify();
  });
  root.querySelectorAll<HTMLElement>('[data-cal-filter]').forEach((select) => {
    select.addEventListener('change', () => {
      const keyName = select.dataset.calFilter as keyof typeof filters;
      filters[keyName] = (select as unknown as HTMLSelectElement).value;
      notify();
    });
  });
  root.querySelectorAll<HTMLElement>('[data-cal-event]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.calEvent;
      if (id) openCalendarEvent(id);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-cal-day]').forEach((button) => {
    button.addEventListener('click', () => {
      const day = button.dataset.calDay;
      if (day) openDay(day);
    });
  });
}

export const calendarNotes: Note[] = [
  {
    title: 'Una agenda, tres lecturas',
    body: 'P_Calendario ofrece vistas mensual, semanal y de agenda sobre los mismos eventos. La vista por defecto es mensual; navegar anterior, siguiente y hoy mantiene los filtros activos.',
    refs: ['P_Calendario', 'DS_EventosCalendario', 'EstadoEvento'],
  },
  {
    title: 'Filtros y color',
    body: 'Los filtros por región, tipo, cliente, estado y organizador se aplican en la consulta. El color representa el TipoEvento, no el estado; el estado se muestra como etiqueta en la agenda y el panel.',
    refs: ['TipoEvento', 'Región', 'Cliente'],
  },
  {
    title: 'Qué se muestra a cada rol',
    body: 'El organizador ve sus eventos. El miembro de equipo solo eventos publicados o en curso. Un borrador ajeno nunca aparece en el calendario. La regla se refuerza por XPath.',
    refs: ['XPath Evento', 'UserRole', 'P_Calendario'],
  },
  {
    title: 'Zona horaria',
    body: 'El evento guarda fechas en UTC y su zona lógica. El calendario muestra la hora en la zona del evento; el MVP no convierte al huso del espectador.',
    refs: ['Evento.ZonaHoraria', 'ADR-05', 'MF_Fecha_Mostrar'],
  },
  {
    title: 'Sin integraciones externas',
    body: 'El calendario del MVP solo lee eventos de GCSEvents. Outlook, Google Calendar y Teams quedan como adaptadores post-MVP, sin acoplar el dominio.',
    refs: ['ADR-10', 'Backlog post-MVP'],
  },
];
