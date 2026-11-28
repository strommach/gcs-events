import {
  actualizarCliente,
  actualizarRegion,
  crearCliente,
  crearRegion,
  notify,
  state,
} from '../store';
import type { Note } from '../types';
import {
  esc,
  emptyState,
  fold,
  icon,
  openModal,
  pageHead,
  toast,
} from '../ui';

let tab: 'clientes' | 'regiones' = 'clientes';
let query = '';

function eventsFor(type: 'cliente' | 'region', id: string): number {
  return state.eventos.filter((evento) =>
    type === 'cliente' ? evento.clienteId === id : evento.regionId === id,
  ).length;
}

function clientsTable(): string {
  const rows = state.clientes
    .filter((cliente) => fold(`${cliente.nombre} ${cliente.sector} ${cliente.contacto}`).includes(fold(query)))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  if (!rows.length) {
    return emptyState('Sin clientes con ese filtro', 'Agrega un cliente o cambia la búsqueda.', '<button class="btn btn-secondary" data-new-client>Nuevo cliente</button>');
  }
  return `<div class="table-wrap"><table class="table">
    <thead><tr><th>Cliente</th><th>Sector</th><th>País</th><th>Contacto principal</th><th>Eventos</th><th></th></tr></thead>
    <tbody>${rows
      .map(
        (cliente) => `<tr>
          <td><div class="person-block"><span class="entity-avatar">${icon('building', 15)}</span><div><strong>${esc(cliente.nombre)}</strong><span>${cliente.id}</span></div></div></td>
          <td><span class="cell-sub">${esc(cliente.sector)}</span></td>
          <td><span class="cell-sub">${esc(cliente.pais)}</span></td>
          <td><span class="cell-sub">${esc(cliente.contacto)}<br>${esc(cliente.emailContacto)}</span></td>
          <td><span class="count-pill">${eventsFor('cliente', cliente.id)}</span></td>
          <td class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-client="${cliente.id}">${icon('edit', 13)} Editar</button></td>
        </tr>`,
      )
      .join('')}</tbody>
  </table></div>`;
}

function regionsTable(): string {
  const rows = state.regiones
    .filter((region) => fold(`${region.nombre} ${region.ciudades} ${region.zona}`).includes(fold(query)))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
  if (!rows.length) {
    return emptyState('Sin regiones con ese filtro', 'Agrega una región o cambia la búsqueda.', '<button class="btn btn-secondary" data-new-region>Nueva región</button>');
  }
  return `<div class="table-wrap"><table class="table">
    <thead><tr><th>Región</th><th>Zona horaria</th><th>Ciudades</th><th>Eventos</th><th></th></tr></thead>
    <tbody>${rows
      .map(
        (region) => `<tr>
          <td><div class="person-block"><span class="entity-avatar">${icon('globe', 15)}</span><div><strong>${esc(region.nombre)}</strong><span>${region.id}</span></div></div></td>
          <td><span class="cell-sub code-inline">${esc(region.zona)}</span></td>
          <td><span class="cell-sub">${esc(region.ciudades)}</span></td>
          <td><span class="count-pill">${eventsFor('region', region.id)}</span></td>
          <td class="row-actions"><button class="btn btn-ghost btn-sm" data-edit-region="${region.id}">${icon('edit', 13)} Editar</button></td>
        </tr>`,
      )
      .join('')}</tbody>
  </table></div>`;
}

export function renderCatalogos(): string {
  const isClientes = tab === 'clientes';
  return `
    ${pageHead(
      'Clientes y regiones',
      'Catálogos base para clasificar eventos, filtrar la agenda y proponer la zona horaria.',
      `<button class="btn btn-primary" data-new-entity="${tab}">${icon('plus', 16)} ${isClientes ? 'Nuevo cliente' : 'Nueva región'}</button>`,
    )}
    <div class="catalog-tabs">
      <button class="catalog-tab ${isClientes ? 'is-active' : ''}" data-catalog-tab="clientes">${icon('building', 16)} Clientes <span>${state.clientes.length}</span></button>
      <button class="catalog-tab ${!isClientes ? 'is-active' : ''}" data-catalog-tab="regiones">${icon('globe', 16)} Regiones <span>${state.regiones.length}</span></button>
    </div>
    <div class="panel panel-flush">
      <div class="tasks-toolbar">
        <label class="search-field">${icon('search', 15)}<input id="catalog-search" type="search" placeholder="Buscar ${isClientes ? 'cliente, sector o contacto' : 'región, ciudad o zona'}" value="${esc(query)}" aria-label="Buscar en el catálogo" /></label>
        <div class="toolbar-spacer"></div>
        <span class="muted">${isClientes ? state.clientes.length : state.regiones.length} registros</span>
      </div>
      <div id="catalog-results">${isClientes ? clientsTable() : regionsTable()}</div>
      <div class="table-foot">
        <span>Catálogo administrado solo por el rol Administrador.</span>
        <span class="table-foot-note">${icon('lock', 13)} Los organizadores pueden seleccionar estos valores, no modificarlos.</span>
      </div>
    </div>
    <div class="callout callout-info page-callout">${icon('info', 15)}<div><p>La región propone la zona horaria del evento. El cliente agrupa eventos para filtros y reportes. Ninguno de los dos se elimina si tiene eventos asociados.</p></div></div>
  `;
}

function bindTable(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-edit-client]').forEach((button) => {
    button.addEventListener('click', () => editClient(button.dataset.editClient ?? ''));
  });
  root.querySelectorAll<HTMLElement>('[data-edit-region]').forEach((button) => {
    button.addEventListener('click', () => editRegion(button.dataset.editRegion ?? ''));
  });
  root.querySelectorAll<HTMLElement>('[data-new-client]').forEach((button) => button.addEventListener('click', () => editClient()));
  root.querySelectorAll<HTMLElement>('[data-new-region]').forEach((button) => button.addEventListener('click', () => editRegion()));
}

function editClient(id?: string): void {
  const cliente = state.clientes.find((item) => item.id === id);
  openModal({
    title: cliente ? 'Editar cliente' : 'Nuevo cliente',
    kicker: cliente?.id ?? 'Catálogo de clientes',
    body: `<form id="client-form" class="form-grid">
      <label class="field span-2"><span class="field-label">Nombre <em>*</em></span><input class="input" name="nombre" value="${esc(cliente?.nombre ?? '')}" required /></label>
      <label class="field"><span class="field-label">Sector</span><input class="input" name="sector" value="${esc(cliente?.sector ?? '')}" placeholder="Ej. Servicios financieros" /></label>
      <label class="field"><span class="field-label">País</span><input class="input" name="pais" value="${esc(cliente?.pais ?? 'México')}" /></label>
      <label class="field"><span class="field-label">Contacto principal</span><input class="input" name="contacto" value="${esc(cliente?.contacto ?? '')}" /></label>
      <label class="field"><span class="field-label">Correo del contacto</span><input class="input" name="email" type="email" value="${esc(cliente?.emailContacto ?? '')}" /></label>
      <p class="field-error span-2" id="client-error"></p>
    </form>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" data-save-client>${icon('check', 14)} Guardar cliente</button>`,
  });
  const root = document.getElementById('overlay-root');
  root?.querySelector<HTMLElement>('[data-save-client]')?.addEventListener('click', () => {
    const form = root.querySelector<HTMLFormElement>('#client-form');
    if (!form) return;
    const data = new FormData(form);
    const nombre = String(data.get('nombre') ?? '').trim();
    if (!nombre) {
      const error = root.querySelector<HTMLElement>('#client-error');
      if (error) error.textContent = 'El nombre del cliente es obligatorio.';
      return;
    }
    const patch = {
      nombre,
      sector: String(data.get('sector') ?? '').trim(),
      pais: String(data.get('pais') ?? '').trim(),
      contacto: String(data.get('contacto') ?? '').trim(),
      emailContacto: String(data.get('email') ?? '').trim(),
    };
    if (cliente) {
      actualizarCliente(cliente.id, patch);
    } else {
      crearCliente(patch.nombre, patch.sector, patch.pais, patch.contacto, patch.emailContacto);
    }
    root.innerHTML = '';
    toast(cliente ? 'Cliente actualizado' : 'Cliente creado');
  });
}

function editRegion(id?: string): void {
  const region = state.regiones.find((item) => item.id === id);
  openModal({
    title: region ? 'Editar región' : 'Nueva región',
    kicker: region?.id ?? 'Catálogo de regiones',
    body: `<form id="region-form" class="form-grid">
      <label class="field span-2"><span class="field-label">Nombre <em>*</em></span><input class="input" name="nombre" value="${esc(region?.nombre ?? '')}" required /></label>
      <label class="field span-2"><span class="field-label">Zona horaria por defecto <em>*</em></span><input class="input" name="zona" value="${esc(region?.zona ?? 'America/Mexico_City')}" placeholder="America/Mexico_City" /><span class="field-hint">Formato IANA. Se propone al crear un evento de esta región.</span></label>
      <label class="field span-2"><span class="field-label">Ciudades</span><input class="input" name="ciudades" value="${esc(region?.ciudades ?? '')}" placeholder="Ciudad de México, Puebla" /></label>
      <p class="field-error span-2" id="region-error"></p>
    </form>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" data-save-region>${icon('check', 14)} Guardar región</button>`,
  });
  const root = document.getElementById('overlay-root');
  root?.querySelector<HTMLElement>('[data-save-region]')?.addEventListener('click', () => {
    const form = root.querySelector<HTMLFormElement>('#region-form');
    if (!form) return;
    const data = new FormData(form);
    const nombre = String(data.get('nombre') ?? '').trim();
    const zona = String(data.get('zona') ?? '').trim();
    if (!nombre || !zona) {
      const error = root.querySelector<HTMLElement>('#region-error');
      if (error) error.textContent = 'Nombre y zona horaria son obligatorios.';
      return;
    }
    if (region) {
      actualizarRegion(region.id, { nombre, zona, ciudades: String(data.get('ciudades') ?? '').trim() });
    } else {
      crearRegion(nombre, zona, String(data.get('ciudades') ?? '').trim());
    }
    root.innerHTML = '';
    toast(region ? 'Región actualizada' : 'Región creada');
  });
}

export function mountCatalogos(root: HTMLElement): void {
  bindTable(root);
  root.querySelectorAll<HTMLElement>('[data-catalog-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      tab = button.dataset.catalogTab as 'clientes' | 'regiones';
      query = '';
      notify();
    });
  });
  root.querySelector<HTMLElement>('[data-new-entity]')?.addEventListener('click', () => {
    if (tab === 'clientes') editClient();
    else editRegion();
  });
  root.querySelector<HTMLInputElement>('#catalog-search')?.addEventListener('input', (event) => {
    query = (event.target as HTMLInputElement).value;
    const results = root.querySelector<HTMLElement>('#catalog-results');
    if (results) results.innerHTML = tab === 'clientes' ? clientsTable() : regionsTable();
    bindTable(root);
    const input = root.querySelector<HTMLInputElement>('#catalog-search');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
}

export const catalogNotes: Note[] = [
  {
    title: 'Catálogos administrados',
    body: 'Solo el Administrador crea y edita Cliente y Region. Los organizadores los usan como listas de selección; no pueden modificarlos. El nombre de cada catálogo es obligatorio y único.',
    refs: ['Cliente', 'Region', 'UserRole Administrador'],
  },
  {
    title: 'Región y zona horaria',
    body: 'Region.ZonaHorariaPorDefecto propone la zona del evento al elegir la región. El evento puede ajustarla; las fechas se guardan en UTC y se muestran en la zona del evento.',
    refs: ['Region.ZonaHorariaPorDefecto', 'Evento.ZonaHoraria', 'ADR-05'],
  },
  {
    title: 'Sin borrado con historial',
    body: 'Un cliente o una región con eventos asociados no se elimina; se desactiva o se conserva. Así no se rompen reportes históricos ni KPIs.',
    refs: ['Cliente', 'Region', 'Retención de datos'],
  },
];
