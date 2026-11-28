import { HOY } from '../data';
import {
  getCliente,
  getRegion,
  getUser,
  state,
  visibleEventos,
} from '../store';
import type { Evento, EventStatus, Note } from '../types';
import {
  avatar,
  emptyState,
  eventChip,
  fmtDate,
  fmtTime,
  fold,
  icon,
  ocupacion,
  pageHead,
  pct,
  plazas,
  progress,
  typeDot,
} from '../ui';

const filters = {
  query: '',
  estado: 'Todos' as EventStatus | 'Todos',
  tipo: 'Todos',
  region: 'Todas',
  cliente: 'Todos',
  organizador: 'Todos',
};

const ESTADOS: Array<EventStatus | 'Todos'> = ['Todos', 'Borrador', 'Publicado', 'En curso', 'Finalizado', 'Cancelado'];
const TIPOS = ['Todos', 'Conferencia', 'Capacitación', 'Webinar', 'Reunión ejecutiva'];

function baseEventos(): Evento[] {
  return visibleEventos();
}

function filteredEventos(): Evento[] {
  const query = fold(filters.query.trim());
  return baseEventos()
    .filter((evento) => filters.estado === 'Todos' || evento.estado === filters.estado)
    .filter((evento) => filters.tipo === 'Todos' || evento.tipo === filters.tipo)
    .filter((evento) => filters.region === 'Todas' || getRegion(evento.regionId)?.nombre === filters.region)
    .filter((evento) => filters.cliente === 'Todos' || getCliente(evento.clienteId)?.nombre === filters.cliente)
    .filter((evento) => filters.organizador === 'Todos' || getUser(evento.organizadorId)?.nombre === filters.organizador)
    .filter((evento) => {
      if (!query) return true;
      const cliente = getCliente(evento.clienteId)?.nombre ?? '';
      return fold(`${evento.nombre} ${evento.id} ${cliente} ${evento.ubicacion}`).includes(query);
    })
    .sort((a, b) => {
      const aUpcoming = a.inicio.slice(0, 10) >= HOY;
      const bUpcoming = b.inicio.slice(0, 10) >= HOY;
      if (aUpcoming && bUpcoming) return a.inicio.localeCompare(b.inicio);
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      return b.inicio.localeCompare(a.inicio);
    });
}

function tableRows(eventos: Evento[]): string {
  return eventos
    .map((evento) => {
      const used = ocupacion(evento);
      const percent = pct(used, evento.aforo);
      const organizador = getUser(evento.organizadorId);
      return `<tr data-href="#/eventos/${evento.id}" tabindex="0">
        <td>
          <div class="event-cell">
            ${typeDot(evento.tipo)}
            <div class="event-cell-copy">
              <a href="#/eventos/${evento.id}" class="strong-link">${evento.nombre}</a>
              <span>${evento.id} <span class="meta-sep">·</span> ${getCliente(evento.clienteId)?.nombre ?? ''}</span>
            </div>
          </div>
        </td>
        <td><strong class="cell-strong">${fmtDate(evento.inicio, 'medium')}</strong><span class="cell-sub">${fmtTime(evento.inicio)} h · ${getRegion(evento.regionId)?.nombre ?? ''}</span></td>
        <td><span class="cell-sub">${evento.modalidad}${evento.modalidad !== 'Virtual' ? `<br>${evento.ubicacion.split(',')[0] ?? ''}` : '<br>En línea'}</span></td>
        <td>
          <div class="occ-cell">
            <span class="occ-numbers"><strong>${used}</strong> / ${evento.aforo}</span>
            ${progress(used, evento.aforo, percent >= 100 ? 'red' : percent >= 80 ? 'amber' : 'green')}
            ${evento.listaEspera ? `<span class="occ-wait">${icon('clock', 12)} ${evento.listaEspera} en espera</span>` : `<span class="occ-wait muted">${plazas(evento)} lugares libres</span>`}
          </div>
        </td>
        <td>${eventChip(evento.estado)}</td>
        <td><div class="person-cell">${avatar(organizador?.nombre ?? '', 'sm', organizador?.color)}<span>${organizador?.nombre.split(' ')[0] ?? ''}</span></div></td>
        <td class="row-arrow">${icon('arrowRight', 16)}</td>
      </tr>`;
    })
    .join('');
}

function tableBlock(eventos: Evento[]): string {
  if (!eventos.length) {
    return emptyState(
      'Ningún evento coincide',
      'Ajusta la búsqueda o limpia los filtros para ver toda la agenda.',
      '<button class="btn btn-secondary" data-clear-filters>Limpiar filtros</button>',
    );
  }
  return `<div class="table-wrap">
    <table class="table events-table">
      <thead>
        <tr>
          <th>Evento</th>
          <th>Fecha</th>
          <th>Modalidad</th>
          <th>Ocupación</th>
          <th>Estado</th>
          <th>Organiza</th>
          <th></th>
        </tr>
      </thead>
      <tbody>${tableRows(eventos)}</tbody>
    </table>
  </div>`;
}

function statusTabs(): string {
  const eventos = baseEventos();
  return `<div class="status-tabs" role="tablist" aria-label="Filtrar por estado">
    ${ESTADOS.map((estado) => {
      const count = estado === 'Todos' ? eventos.length : eventos.filter((evento) => evento.estado === estado).length;
      return `<button class="status-tab ${filters.estado === estado ? 'is-active' : ''}" data-status="${estado}" role="tab" aria-selected="${filters.estado === estado}">
        ${estado}<span>${count}</span>
      </button>`;
    }).join('')}
  </div>`;
}

function filterBar(): string {
  const eventos = baseEventos();
  const clientes = [...new Set(eventos.map((evento) => getCliente(evento.clienteId)?.nombre))].filter(Boolean).sort();
  const regiones = [...new Set(eventos.map((evento) => getRegion(evento.regionId)?.nombre))].filter(Boolean).sort();
  const organizadores = [...new Set(eventos.map((evento) => getUser(evento.organizadorId)?.nombre))].filter(Boolean).sort();
  return `<div class="filter-bar">
    <label class="search-field">
      ${icon('search', 16)}
      <input id="event-search" type="search" placeholder="Buscar por nombre, cliente o folio" value="${filters.query}" aria-label="Buscar eventos" />
    </label>
    <label class="select-field">
      <span>Tipo</span>
      <select data-filter="tipo" aria-label="Filtrar por tipo">
        ${TIPOS.map((tipo) => `<option ${filters.tipo === tipo ? 'selected' : ''}>${tipo}</option>`).join('')}
      </select>
      ${icon('chevron-down', 14)}
    </label>
    <label class="select-field">
      <span>Región</span>
      <select data-filter="region" aria-label="Filtrar por región">
        <option ${filters.region === 'Todas' ? 'selected' : ''}>Todas</option>
        ${regiones.map((region) => `<option ${filters.region === region ? 'selected' : ''}>${region}</option>`).join('')}
      </select>
      ${icon('chevron-down', 14)}
    </label>
    <label class="select-field">
      <span>Cliente</span>
      <select data-filter="cliente" aria-label="Filtrar por cliente">
        <option ${filters.cliente === 'Todos' ? 'selected' : ''}>Todos</option>
        ${clientes.map((cliente) => `<option ${filters.cliente === cliente ? 'selected' : ''}>${cliente ?? ''}</option>`).join('')}
      </select>
      ${icon('chevron-down', 14)}
    </label>
    ${
      state.role === 'Administrador'
        ? `<label class="select-field">
            <span>Organiza</span>
            <select data-filter="organizador" aria-label="Filtrar por organizador">
              <option ${filters.organizador === 'Todos' ? 'selected' : ''}>Todos</option>
              ${organizadores.map((nombre) => `<option ${filters.organizador === nombre ? 'selected' : ''}>${nombre ?? ''}</option>`).join('')}
            </select>
            ${icon('chevron-down', 14)}
          </label>`
        : ''
    }
    <button class="btn btn-ghost btn-sm" data-clear-filters>${icon('refresh', 14)} Limpiar</button>
  </div>`;
}

function summary(eventos: Evento[]): string {
  const activos = eventos.filter((evento) => ['Publicado', 'En curso'].includes(evento.estado)).length;
  const proximos = eventos.filter((evento) => evento.inicio.slice(0, 10) >= HOY && evento.estado === 'Publicado').length;
  const registros = eventos.reduce((total, evento) => total + ocupacion(evento), 0);
  return `<div class="list-summary">
    <span><strong>${eventos.length}</strong> eventos en tu alcance</span>
    <span><strong>${activos}</strong> activos</span>
    <span><strong>${proximos}</strong> próximos</span>
    <span><strong>${new Intl.NumberFormat('es-MX').format(registros)}</strong> lugares ocupados</span>
    ${state.role === 'Miembro de equipo' ? `<span class="readonly-flag">${icon('eye', 13)} Vista de solo lectura</span>` : ''}
  </div>`;
}

export function renderEventos(): string {
  const eventos = filteredEventos();
  const canCreate = state.role !== 'Miembro de equipo';

  return `
    ${pageHead(
      'Eventos',
      'La agenda completa de GCS, del borrador al cierre operativo.',
      canCreate ? `<a class="btn btn-primary" href="#/eventos/nuevo">${icon('plus', 16)} Crear evento</a>` : '',
    )}
    <div class="panel panel-flush">
      <div class="panel-toolbar">
        ${statusTabs()}
      </div>
      <div class="panel-toolbar panel-toolbar-filters">
        ${filterBar()}
      </div>
      <div id="events-summary">${summary(eventos)}</div>
      <div id="events-results">${tableBlock(eventos)}</div>
      <div class="table-foot">
        <span id="events-count">Mostrando ${eventos.length} de ${baseEventos().length} eventos</span>
        <span class="table-foot-note">${icon('lock', 13)} Los organizadores solo ven sus propios eventos.</span>
      </div>
    </div>
  `;
}

function paint(root: HTMLElement): void {
  const eventos = filteredEventos();
  const results = root.querySelector<HTMLElement>('#events-results');
  if (results) results.innerHTML = tableBlock(eventos);
  const count = root.querySelector<HTMLElement>('#events-count');
  if (count) count.textContent = `Mostrando ${eventos.length} de ${baseEventos().length} eventos`;
  const summaryEl = root.querySelector<HTMLElement>('#events-summary');
  if (summaryEl) summaryEl.innerHTML = summary(eventos);
  bindRows(root);
  root.querySelectorAll<HTMLElement>('[data-clear-filters]').forEach((button) => {
    button.addEventListener('click', () => clear());
  });
}

function clear(): void {
  filters.query = '';
  filters.estado = 'Todos';
  filters.tipo = 'Todos';
  filters.region = 'Todas';
  filters.cliente = 'Todos';
  filters.organizador = 'Todos';
  const input = document.querySelector<HTMLInputElement>('#event-search');
  if (input) input.value = '';
  document.querySelectorAll<HTMLSelectElement>('[data-filter]').forEach((select) => {
    select.value = 'Todos';
  });
  const root = document.querySelector<HTMLElement>('#contenido');
  if (root) paint(root);
  document.querySelectorAll<HTMLElement>('[data-status]').forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.status === 'Todos');
  });
}

function bindRows(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('tr[data-href]').forEach((row) => {
    const go = () => {
      const href = row.dataset.href;
      if (href) window.location.hash = href.replace('#', '');
    };
    row.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('a, button')) return;
      go();
    });
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') go();
    });
  });
}

export function mountEventos(root: HTMLElement): void {
  bindRows(root);
  root.querySelector<HTMLInputElement>('#event-search')?.addEventListener('input', (event) => {
    filters.query = (event.target as HTMLInputElement).value;
    paint(root);
    const input = root.querySelector<HTMLInputElement>('#event-search');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
  root.querySelectorAll<HTMLSelectElement>('[data-filter]').forEach((select) => {
    select.addEventListener('change', () => {
      const key = select.dataset.filter as keyof typeof filters;
      (filters as Record<string, string>)[key] = select.value;
      paint(root);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-status]').forEach((tab) => {
    tab.addEventListener('click', () => {
      filters.estado = (tab.dataset.status ?? 'Todos') as EventStatus | 'Todos';
      root.querySelectorAll<HTMLElement>('[data-status]').forEach((item) => {
        item.classList.toggle('is-active', item === tab);
        item.setAttribute('aria-selected', String(item === tab));
      });
      paint(root);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-clear-filters]').forEach((button) => {
    button.addEventListener('click', clear);
  });
}

export const eventsNotes: Note[] = [
  {
    title: 'Lista con filtros de servidor',
    body: 'P_Eventos usa una consulta por rango con filtros de estado, tipo, región, cliente y organizador. En Mendix los filtros deben viajar al data source, no aplicarse en el navegador; la paginación debe ser explícita.',
    refs: ['P_Eventos', 'DS_EventosFiltrados', 'Evento'],
  },
  {
    title: 'Aislamiento por organizador',
    body: 'La regla XPath del rol Organizador restringe Evento y sus entidades relacionadas por Organizador = [%CurrentUser%]. La página oculta acciones, pero el backend vuelve a validar la propiedad del evento.',
    refs: ['XPath: Organizador/Usuario', 'UserRole Organizador', 'MF_Evento_ValidarPermiso'],
  },
  {
    title: 'Ocupación y lista de espera',
    body: 'La columna de ocupación cuenta Registrado + Confirmado + Asistió. Si hay lista de espera se muestra aparte; no ocupa plaza hasta ser promovida.',
    refs: ['Registro', 'MF_Registro_PlazasDisponibles'],
  },
  {
    title: 'Acciones por estado',
    body: 'Crear y editar solo se muestran a roles con permiso y a eventos editables. Un evento finalizado o cancelado no se republica; se clona como borrador.',
    refs: ['EstadoEvento', 'MF_Evento_Clonar', 'MF_Evento_Publicar'],
  },
  {
    title: 'Datos demo',
    body: 'Los folios EVT-1042 y posteriores son ficticios. El listado mantiene 11 eventos para mostrar todos los estados, tipos y modalidades del MVP.',
    refs: ['MF_CargarDatosDemo'],
  },
];
