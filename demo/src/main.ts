import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import './styles/views.css';
import './styles/public.css';

import { closeDrawer, closeModal } from './ui';
import { parseRoute } from './router';
import { subscribe, state } from './store';
import type { Note, Route } from './types';
import { mountShell, renderShell } from './shell';
import { renderGuest, renderNotFound, renderRestricted } from './views/access';
import { renderHome, mountHome, homeNotes } from './views/home';
import { renderEventos, mountEventos, eventsNotes } from './views/events';
import { renderEventoDetalle, mountEventoDetalle, eventDetailNotes } from './views/event-detail';
import { renderEventoForm, mountEventoForm, eventFormNotes } from './views/event-form';
import { renderPublico, mountPublico } from './views/public';
import { renderCheckin, mountCheckin, checkinNotes } from './views/checkin';
import { renderTareas, mountTareas, tasksNotes } from './views/tasks';
import { renderCalendario, mountCalendario, calendarNotes } from './views/calendar';
import { renderTablero, mountTablero, dashboardNotes } from './views/dashboard';
import { renderPlantillas, mountPlantillas, renderEnvios, mountEnvios, templateNotes, historyNotes } from './views/comms';
import { renderCatalogos, mountCatalogos, catalogNotes } from './views/catalogs';
import { renderAdmin, mountAdmin, adminNotes } from './views/admin';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('No app root');

let lastHash = '__init__';

function sectionOf(route: Route): string {
  if (route.name === 'evento-detalle' || route.name === 'evento-form') return 'eventos';
  if (route.name === 'publico') return 'publico';
  return route.name;
}

function allowed(route: Route): boolean {
  if (route.name === 'publico') return true;
  if (state.role === 'Invitado') return false;
  const section = sectionOf(route);
  if (route.name === 'evento-form') {
    return state.role === 'Administrador' || state.role === 'Organizador';
  }
  if (route.name === 'checkin') {
    return state.role === 'Administrador' || state.role === 'Organizador';
  }
  if (state.role === 'Administrador') return true;
  if (state.role === 'Miembro de equipo') {
    return ['inicio', 'eventos', 'calendario', 'tareas'].includes(section);
  }
  if (state.role === 'Organizador') {
    return ['inicio', 'eventos', 'calendario', 'tareas', 'plantillas', 'envios', 'tablero'].includes(section);
  }
  return false;
}

function pageFor(route: Route): { html: string; notes: Note[] } {
  switch (route.name) {
    case 'inicio':
      return { html: renderHome(), notes: homeNotes };
    case 'eventos':
      return { html: renderEventos(), notes: eventsNotes };
    case 'evento-detalle':
      return { html: renderEventoDetalle(route.id ?? ''), notes: eventDetailNotes };
    case 'evento-form':
      return { html: renderEventoForm(route.id), notes: eventFormNotes };
    case 'checkin':
      return { html: renderCheckin(route.id), notes: checkinNotes };
    case 'tareas':
      return { html: renderTareas(), notes: tasksNotes };
    case 'calendario':
      return { html: renderCalendario(), notes: calendarNotes };
    case 'tablero':
      return { html: renderTablero(), notes: dashboardNotes };
    case 'plantillas':
      return { html: renderPlantillas(), notes: templateNotes };
    case 'envios':
      return { html: renderEnvios(), notes: historyNotes };
    case 'catalogos':
      return { html: renderCatalogos(), notes: catalogNotes };
    case 'admin':
      return { html: renderAdmin(), notes: adminNotes };
    default:
      return { html: renderNotFound(), notes: [] };
  }
}

function mountView(route: Route): void {
  if (!root) return;
  switch (route.name) {
    case 'inicio':
      mountHome(root);
      break;
    case 'eventos':
      mountEventos(root);
      break;
    case 'evento-detalle':
      mountEventoDetalle(root, route.id ?? '');
      break;
    case 'evento-form':
      mountEventoForm(root, route.id);
      break;
    case 'checkin':
      mountCheckin(root);
      break;
    case 'tareas':
      mountTareas(root);
      break;
    case 'calendario':
      mountCalendario(root);
      break;
    case 'tablero':
      mountTablero(root);
      break;
    case 'plantillas':
      mountPlantillas(root);
      break;
    case 'envios':
      mountEnvios(root);
      break;
    case 'catalogos':
      mountCatalogos(root);
      break;
    case 'admin':
      mountAdmin(root);
      break;
    default:
      break;
  }
}

function titleFor(route: Route): string {
  const titles: Record<string, string> = {
    inicio: 'Inicio',
    eventos: 'Eventos',
    'evento-detalle': 'Detalle del evento',
    'evento-form': 'Evento',
    checkin: 'Check-in',
    tareas: 'Tareas',
    calendario: 'Calendario',
    tablero: 'Tablero',
    plantillas: 'Plantillas de correo',
    envios: 'Historial de envíos',
    catalogos: 'Clientes y regiones',
    admin: 'Administración',
    publico: 'Registro',
  };
  return `${titles[route.name] ?? 'Página'} · GCS Eventos`;
}

function render(): void {
  if (!root) return;
  const route = parseRoute();
  const changed = route.hash !== lastHash;
  if (changed) {
    lastHash = route.hash;
    closeDrawer();
    closeModal();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  document.title = titleFor(route);
  document.body.classList.toggle('public-route', route.name === 'publico');

  try {
    if (route.name === 'publico') {
      root.innerHTML = renderPublico(route.id ?? '');
      mountPublico(root, route.id ?? '');
      return;
    }

    let page: { html: string; notes: Note[] };
    if (state.role === 'Invitado') {
      page = { html: renderGuest(), notes: [] };
    } else if (!allowed(route)) {
      page = { html: renderRestricted(sectionOf(route)), notes: [] };
    } else {
      page = pageFor(route);
    }

    root.innerHTML = renderShell(route, page.html, page.notes);
    mountShell(root, render);
    if (state.role !== 'Invitado' && allowed(route)) {
      mountView(route);
    }
  } catch (error) {
    console.error(error);
    root.innerHTML = `<div class="fatal-error">
      <h1>Algo se rompió en el prototipo</h1>
      <p>La pantalla no pudo renderizarse. Vuelve al inicio o recarga la página.</p>
      <a class="btn btn-primary" href="#/inicio">Volver al inicio</a>
    </div>`;
  }
}

subscribe(render);
window.addEventListener('hashchange', render);
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.querySelector<HTMLElement>('[data-open-search]')?.click();
  }
});

if (!window.location.hash) {
  window.location.hash = '/inicio';
} else {
  render();
}
