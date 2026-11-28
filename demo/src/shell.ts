import { navigate, parseRoute, routeActive } from './router';
import {
  currentUser,
  getCliente,
  getEvento,
  setRole,
  state,
  toggleAnnotations,
  visibleEventos,
  visibleNotificaciones,
  visibleTareas,
} from './store';
import type { Note, Role, Route } from './types';
import {
  avatar,
  copyText,
  esc,
  fmtDateTime,
  fold,
  icon,
  notePanel,
  openDrawer,
  sendChip,
} from './ui';

interface NavItem {
  section: string;
  label: string;
  href: string;
  icon: string;
  badge?: string;
}

const NAV: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Operación',
    items: [
      { section: 'inicio', label: 'Inicio', href: '#/inicio', icon: 'home' },
      { section: 'eventos', label: 'Eventos', href: '#/eventos', icon: 'events' },
      { section: 'calendario', label: 'Calendario', href: '#/calendario', icon: 'calendar' },
      { section: 'tareas', label: 'Tareas', href: '#/tareas', icon: 'tasks' },
      { section: 'tablero', label: 'Tablero de indicadores', href: '#/tablero', icon: 'chart' },
    ],
  },
  {
    title: 'Comunicación',
    items: [
      { section: 'plantillas', label: 'Plantillas de correo', href: '#/plantillas', icon: 'template' },
      { section: 'envios', label: 'Historial de envíos', href: '#/envios', icon: 'history' },
    ],
  },
  {
    title: 'Configuración',
    items: [
      { section: 'catalogos', label: 'Clientes y regiones', href: '#/catalogos', icon: 'building' },
      { section: 'admin', label: 'Administración', href: '#/admin', icon: 'shield' },
    ],
  },
];

const ROLE_ACCESS: Record<Role, string[]> = {
  Administrador: ['inicio', 'eventos', 'calendario', 'tareas', 'plantillas', 'envios', 'catalogos', 'admin'],
  Organizador: ['inicio', 'eventos', 'calendario', 'tareas', 'plantillas', 'envios', 'tablero'],
  'Miembro de equipo': ['inicio', 'eventos', 'calendario', 'tareas'],
  Invitado: [],
};

const ROUTE_LABELS: Record<string, string> = {
  inicio: 'Inicio',
  eventos: 'Eventos',
  'evento-detalle': 'Detalle del evento',
  'evento-form': 'Evento',
  calendario: 'Calendario',
  tareas: 'Tareas',
  checkin: 'Check-in',
  plantillas: 'Plantillas de correo',
  envios: 'Historial de envíos',
  catalogos: 'Clientes y regiones',
  admin: 'Administración',
  tablero: 'Tablero de indicadores',
  publico: 'Registro público',
};

function brandMark(): string {
  return `<span class="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
      <rect width="40" height="40" rx="11" fill="#0C3B33"/>
      <path d="M28.6 15.2a9.2 9.2 0 1 0 .1 9.4" stroke="#F4EFE4" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M20.2 20h9.4" stroke="#F4EFE4" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="30.4" cy="10.2" r="3.1" fill="#E9B949"/>
    </svg>
  </span>`;
}

function navBadge(section: string): string {
  if (section === 'tareas') {
    const abiertas = visibleTareas().filter((tarea) => tarea.estado !== 'Completada').length;
    return abiertas ? `<span class="nav-badge">${abiertas}</span>` : '';
  }
  if (section === 'envios') {
    const fallidos = visibleNotificaciones().filter((notificacion) => notificacion.estado === 'Fallido').length;
    return fallidos ? `<span class="nav-badge nav-badge-warn">${fallidos}</span>` : '';
  }
  return '';
}

function breadcrumb(route: Route): string {
  const section = route.name === 'evento-detalle' || route.name === 'evento-form' ? 'eventos' : route.name;
  const sectionLabel = ROUTE_LABELS[section] ?? 'Inicio';
  if (route.name === 'evento-detalle') {
    const evento = route.id ? getEvento(route.id) : undefined;
    return `<a href="#/inicio">Inicio</a><span class="crumb-sep">/</span><a href="#/eventos">Eventos</a><span class="crumb-sep">/</span><span class="crumb-current">${esc(evento?.nombre ?? route.id ?? '')}</span>`;
  }
  if (route.name === 'evento-form') {
    const label = route.id ? 'Editar evento' : 'Nuevo evento';
    return `<a href="#/inicio">Inicio</a><span class="crumb-sep">/</span><a href="#/eventos">Eventos</a><span class="crumb-sep">/</span><span class="crumb-current">${label}</span>`;
  }
  if (section === 'inicio') {
    return `<span class="crumb-current">Inicio</span>`;
  }
  return `<a href="#/inicio">Inicio</a><span class="crumb-sep">/</span><span class="crumb-current">${sectionLabel}</span>`;
}

export function renderShell(route: Route, page: string, notes: Note[]): string {
  const user = currentUser();
  const pending = visibleNotificaciones().filter((notificacion) => notificacion.estado !== 'Enviado').length;
  const annotationPanel = state.annotations ? notePanel(notes) : '';
  const nav = NAV.map((group) => {
    const items = group.items.filter((item) => ROLE_ACCESS[state.role].includes(item.section));
    if (!items.length) return '';
    return `<div class="nav-group">
      <p class="nav-title">${group.title}</p>
      <nav aria-label="${group.title}">
        ${items
          .map(
            (item) => `<a class="nav-link ${routeActive(route, item.section) ? 'is-active' : ''}" href="${item.href}">
              ${icon(item.icon, 18)}<span>${item.label}</span>${navBadge(item.section)}
            </a>`,
          )
          .join('')}
      </nav>
    </div>`;
  }).join('');

  return `<div class="app ${state.annotations ? 'annotations-on' : ''}" id="app-shell">
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-top">
        <a class="brand" href="#/inicio" aria-label="GCS Eventos, ir al inicio">
          ${brandMark()}
          <span class="brand-copy"><strong>GCS</strong><span>Eventos</span></span>
        </a>
        <button class="icon-btn sidebar-close" data-close-nav aria-label="Cerrar menú">${icon('x', 18)}</button>
      </div>
      <div class="sidebar-nav">
        ${nav}
        ${
          state.role === 'Invitado'
            ? `<div class="guest-nav">
                <span>${icon('lock', 14)} Acceso de invitado</span>
                <p>Solo está disponible el formulario público. Cambia <strong>Vista</strong> para explorar la consola interna.</p>
                <a class="link-btn" href="#/publico/EVT-1042">Abrir formulario ${icon('arrowRight', 13)}</a>
              </div>`
            : ''
        }
      </div>
      <div class="sidebar-foot">
        ${
          user
            ? `<div class="user-card">
                ${avatar(user.nombre, 'md', user.color)}
                <div class="user-copy">
                  <strong>${esc(user.nombre)}</strong>
                  <span>${esc(state.role)}</span>
                </div>
              </div>`
            : `<div class="user-card"><span class="avatar avatar-md">?</span><div class="user-copy"><strong>Invitado</strong><span>Acceso público</span></div></div>`
        }
        <div class="version"><span class="version-dot"></span>Prototipo de referencia · v0.1</div>
      </div>
    </aside>

    <div class="nav-scrim" data-close-nav></div>

    <div class="main">
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn menu-btn" data-menu-toggle aria-label="Abrir menú">${icon('menu', 20)}</button>
          <div class="crumbs">${breadcrumb(route)}</div>
        </div>
        <div class="topbar-actions">
          ${
            state.role !== 'Invitado'
              ? `<button class="search-trigger" data-open-search>
                  ${icon('search', 16)}
                  <span>Buscar eventos, tareas o páginas</span>
                  <kbd>⌘K</kbd>
                </button>
                <button class="notes-toggle ${state.annotations ? 'is-on' : ''}" data-toggle-annotations aria-pressed="${state.annotations}" title="Mostrar notas de implementación Mendix">
                  ${icon('spark', 16)}<span>Notas Mendix</span>
                </button>
                <button class="icon-btn bell-btn" data-open-notifications aria-label="Notificaciones y envíos">
                  ${icon('bell', 18)}
                  ${pending ? `<span class="bell-dot">${pending}</span>` : ''}
                </button>`
              : ''
          }
          <div class="role-switch">
            <span class="role-label">Vista</span>
            <select id="role-select" aria-label="Cambiar rol de la vista">
              ${(['Administrador', 'Organizador', 'Miembro de equipo', 'Invitado'] as Role[])
                .map((role) => `<option value="${role}" ${state.role === role ? 'selected' : ''}>${role}</option>`)
                .join('')}
            </select>
            ${icon('chevron-down', 14, 'select-caret')}
          </div>
          ${user ? avatar(user.nombre, 'md', user.color) : '<span class="avatar avatar-md">?</span>'}
        </div>
      </header>

      <main id="contenido" class="content">
        <div class="content-grid ${state.annotations ? 'with-notes' : ''}">
          <div class="page">${page}</div>
          ${annotationPanel}
        </div>
      </main>

      <footer class="app-foot">
        <span>GCSEvents · Datos ficticios para demostración</span>
        <span class="app-foot-right">Referencia de interfaz para la construcción en Mendix <span class="foot-sep">·</span> 27/10/2026</span>
      </footer>
    </div>
  </div>`;
}

interface SearchItem {
  kind: 'Página' | 'Evento' | 'Tarea' | 'Asistente';
  title: string;
  detail: string;
  href: string;
}

function searchItems(): SearchItem[] {
  const pages: SearchItem[] = [
    { kind: 'Página', title: 'Inicio', detail: 'Resumen y accesos rápidos', href: '#/inicio' },
    { kind: 'Página', title: 'Eventos', detail: 'Lista, filtros y detalle', href: '#/eventos' },
    { kind: 'Página', title: 'Calendario', detail: 'Vista mensual, semanal y agenda', href: '#/calendario' },
    { kind: 'Página', title: 'Tareas', detail: 'Tablero kanban y vencidas', href: '#/tareas' },
  ];
  if (ROLE_ACCESS[state.role].includes('tablero')) {
    pages.push({ kind: 'Página', title: 'Tablero de indicadores', detail: 'KPIs de operación', href: '#/tablero' });
  }
  if (ROLE_ACCESS[state.role].includes('plantillas')) {
    pages.push({ kind: 'Página', title: 'Plantillas de correo', detail: 'Contenido de notificaciones', href: '#/plantillas' });
    pages.push({ kind: 'Página', title: 'Historial de envíos', detail: 'Trazabilidad de correos', href: '#/envios' });
  }
  if (ROLE_ACCESS[state.role].includes('catalogos')) {
    pages.push({ kind: 'Página', title: 'Clientes y regiones', detail: 'Catálogos administrativos', href: '#/catalogos' });
    pages.push({ kind: 'Página', title: 'Administración', detail: 'Usuarios, roles y modelo', href: '#/admin' });
  }
  const eventos = visibleEventos().map((evento) => ({
    kind: 'Evento' as const,
    title: evento.nombre,
    detail: `${evento.id} · ${evento.estado} · ${getCliente(evento.clienteId)?.nombre ?? ''}`,
    href: `#/eventos/${evento.id}`,
  }));
  const tareas = state.tareas
    .filter((tarea) => visibleEventos().some((evento) => evento.id === tarea.eventoId))
    .slice(0, 40)
    .map((tarea) => ({
      kind: 'Tarea' as const,
      title: tarea.titulo,
      detail: `${tarea.id} · ${tarea.estado} · ${getEvento(tarea.eventoId)?.nombre ?? ''}`,
      href: '#/tareas',
    }));
  return [...pages, ...eventos, ...tareas];
}

function openSearch(): void {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  const all = searchItems();
  root.innerHTML = `<div class="palette-backdrop" data-palette-close>
    <div class="palette" role="dialog" aria-modal="true" aria-label="Buscar en GCSEvents">
      <div class="palette-input">
        ${icon('search', 18)}
        <input id="palette-query" type="search" placeholder="Escribe un evento, tarea o página…" autocomplete="off" />
        <button class="palette-esc" data-palette-close>Esc</button>
      </div>
      <div class="palette-results" id="palette-results"></div>
      <div class="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>↵</kbd> abrir</span><span>Los resultados respetan el rol activo</span></div>
    </div>
  </div>`;

  const input = root.querySelector<HTMLInputElement>('#palette-query');
  const results = root.querySelector<HTMLElement>('#palette-results');
  let active = 0;
  let filtered: SearchItem[] = all;

  const draw = (): void => {
    if (!results) return;
    if (!filtered.length) {
      results.innerHTML = `<div class="palette-empty">${icon('search', 22)}<p>Sin resultados. Prueba con otra palabra.</p></div>`;
      return;
    }
    const visible = filtered.slice(0, 8);
    results.innerHTML = visible
      .map(
        (item, index) => `<button class="palette-item ${index === active ? 'is-active' : ''}" data-href="${item.href}" data-index="${index}">
          <span class="palette-kind">${item.kind}</span>
          <span class="palette-copy"><strong>${esc(item.title)}</strong><span>${esc(item.detail)}</span></span>
          ${icon('arrowRight', 15)}
        </button>`,
      )
      .join('');
    results.querySelectorAll<HTMLElement>('.palette-item').forEach((button) => {
      button.addEventListener('click', () => {
        const href = button.dataset.href;
        if (href) {
          closePalette();
          navigate(href);
        }
      });
    });
  };

  const closePalette = (): void => {
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey);
  };

  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') closePalette();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      active = Math.min(active + 1, Math.min(filtered.length, 8) - 1);
      draw();
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      active = Math.max(active - 1, 0);
      draw();
    }
    if (event.key === 'Enter') {
      const item = filtered[active];
      if (item) {
        closePalette();
        navigate(item.href);
      }
    }
  };

  input?.addEventListener('input', () => {
    const query = fold(input.value.trim());
    filtered = all.filter((item) =>
      fold(`${item.title} ${item.detail} ${item.kind}`).includes(query),
    );
    active = 0;
    draw();
  });
  root.querySelectorAll('[data-palette-close]').forEach((element) => {
    element.addEventListener('click', (event) => {
      if (event.target === element) closePalette();
    });
  });
  document.addEventListener('keydown', onKey);
  draw();
  window.setTimeout(() => input?.focus(), 30);
}

function openNotifications(): void {
  const notifications = [...visibleNotificaciones()].sort((a, b) => {
    const weight = { Fallido: 0, Pendiente: 1, Enviado: 2 } as const;
    return weight[a.estado] - weight[b.estado] || b.fechaProgramada.localeCompare(a.fechaProgramada);
  });
  const failed = notifications.filter((item) => item.estado === 'Fallido');
  const pending = notifications.filter((item) => item.estado === 'Pendiente');
  openDrawer(`
    <div class="drawer-head">
      <p class="drawer-kicker">Bandeja de operación</p>
      <h2>Notificaciones</h2>
      <p>${failed.length} fallidas y ${pending.length} pendientes en tu alcance.</p>
    </div>
    <div class="drawer-list">
      ${notifications
        .slice(0, 8)
        .map(
          (notificacion) => `<a class="notif-row" href="#/envios" data-close-drawer>
            <span class="notif-icon ${notificacion.estado === 'Fallido' ? 'is-error' : notificacion.estado === 'Pendiente' ? 'is-pending' : ''}">${icon(notificacion.estado === 'Fallido' ? 'alert' : notificacion.estado === 'Pendiente' ? 'clock' : 'check', 15)}</span>
            <span class="notif-copy">
              <strong>${esc(notificacion.asunto)}</strong>
              <span>${esc(notificacion.destinatarioNombre)} · ${getEvento(notificacion.eventoId)?.nombre ?? ''}</span>
              <span class="notif-meta">${sendChip(notificacion.estado)} <em>${fmtDateTime(notificacion.fechaProgramada)}</em></span>
            </span>
          </a>`,
        )
        .join('')}
    </div>
    <a class="btn btn-secondary btn-block" href="#/envios" data-close-drawer>Ver todo el historial</a>
  `);
}

export function mountShell(root: HTMLElement, rerender: () => void): void {
  root.querySelector<HTMLElement>('[data-menu-toggle]')?.addEventListener('click', () => {
    root.querySelector('.app')?.classList.add('nav-open');
  });
  root.querySelectorAll('[data-close-nav]').forEach((element) => {
    element.addEventListener('click', () => {
      root.querySelector('.app')?.classList.remove('nav-open');
    });
  });
  root.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      root.querySelector('.app')?.classList.remove('nav-open');
    });
  });
  root.querySelector<HTMLSelectElement>('#role-select')?.addEventListener('change', (event) => {
    const role = (event.target as HTMLSelectElement).value as Role;
    setRole(role);
    const route = parseRoute();
    const section = route.name === 'evento-detalle' || route.name === 'evento-form' ? 'eventos' : route.name;
    if (!ROLE_ACCESS[role].includes(section)) navigate('/inicio');
    else rerender();
  });
  root.querySelectorAll('[data-toggle-annotations]').forEach((button) => {
    button.addEventListener('click', () => toggleAnnotations());
  });
  root.querySelector('[data-open-search]')?.addEventListener('click', openSearch);
  root.querySelector('[data-open-notifications]')?.addEventListener('click', openNotifications);
  root.querySelectorAll<HTMLElement>('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => {
      const text = button.dataset.copy ?? '';
      void copyText(text);
    });
  });

  if (state.annotations) {
    document.documentElement.classList.add('notes-on');
  } else {
    document.documentElement.classList.remove('notes-on');
  }
}
