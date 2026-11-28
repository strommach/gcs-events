import {
  crearPlantilla,
  getEvento,
  guardarPlantilla,
  notify,
  state,
  togglePlantilla,
  visibleNotificaciones,
} from '../store';
import type { Note, NotificationType, Plantilla, SendStatus } from '../types';
import {
  esc,
  emptyState,
  fmtDateTime,
  fold,
  icon,
  pageHead,
  sendChip,
  toast,
} from '../ui';
import { openNotificationDrawer } from '../notification-drawer';

const SAMPLE: Record<string, string> = {
  evento: 'Encuentro de Líderes GCS 2027',
  asistente: 'Ana Sofía',
  fecha: '12/02/2027 · 09:00 h',
  lugar: 'Centro de Convenciones Altamira, CDMX',
  codigo: 'GCS-1042-0012',
  motivo: 'Reprogramación solicitada por el cliente',
  responsable: 'Orlando Daniel',
  tarea: 'Confirmar montaje y sala principal',
  fecha_limite: '22/01/2027',
  prioridad: 'Alta',
};

function sampleText(value: string): string {
  return value.replace(/\{\{\s*([\w_]+)\s*\}\}/g, (match, key: string) => SAMPLE[key] ?? match);
}

let selectedId = state.plantillas[0]?.id ?? '';
let editorMode: 'editar' | 'vista' = 'editar';

function templateList(): string {
  return `<div class="template-list">
    ${state.plantillas
      .map(
        (plantilla) => `<button class="template-item ${selectedId === plantilla.id ? 'is-active' : ''}" data-template="${plantilla.id}">
          <span class="template-dot ${plantilla.activa ? 'is-on' : ''}"></span>
          <span class="template-copy">
            <strong>${esc(plantilla.nombre)}</strong>
            <span>${esc(plantilla.tipo)} · ${plantilla.activa ? 'Activa' : 'Inactiva'}</span>
          </span>
          ${icon('chevron-right', 14)}
        </button>`,
      )
      .join('')}
  </div>`;
}

function templateEditor(plantilla: Plantilla): string {
  const canEdit = state.role === 'Administrador';
  return `<section class="template-editor panel">
    <div class="template-editor-head">
      <div>
        <p class="editor-kicker">${esc(plantilla.tipo)} · ${plantilla.id}</p>
        <h2>${esc(plantilla.nombre)}</h2>
        <p>${canEdit ? 'Edita el contenido y revisa la vista previa antes de guardar.' : 'Solo el Administrador puede editar plantillas. Esta es una vista de lectura.'}</p>
      </div>
      <div class="template-head-actions">
        <button class="toggle ${plantilla.activa ? 'is-on' : ''}" data-toggle-template="${plantilla.id}" ${canEdit ? '' : 'disabled'} aria-pressed="${plantilla.activa}">
          <span></span>${plantilla.activa ? 'Activa' : 'Inactiva'}
        </button>
        <div class="segmented segmented-sm">
          <button class="segment ${editorMode === 'editar' ? 'is-active' : ''}" data-editor-mode="editar">Editar</button>
          <button class="segment ${editorMode === 'vista' ? 'is-active' : ''}" data-editor-mode="vista">Vista previa</button>
        </div>
      </div>
    </div>

    ${
      editorMode === 'editar'
        ? `<form id="template-form" class="template-form">
            <div class="form-grid">
              <label class="field"><span class="field-label">Nombre de la plantilla</span><input class="input" name="nombre" value="${esc(plantilla.nombre)}" ${canEdit ? '' : 'disabled'} /></label>
              <label class="field"><span class="field-label">Tipo de notificación</span>
                <select class="select" name="tipo" ${canEdit ? '' : 'disabled'}>
                  ${(['Confirmación', 'Lista de espera', 'Recordatorio', 'Cambio', 'Cancelación', 'Asignación de tarea', 'Tarea vencida'] as NotificationType[])
                    .map((tipo) => `<option ${plantilla.tipo === tipo ? 'selected' : ''}>${tipo}</option>`)
                    .join('')}
                </select>
              </label>
              <label class="field span-2"><span class="field-label">Asunto <em>*</em></span><input class="input" name="asunto" value="${esc(plantilla.asunto)}" ${canEdit ? '' : 'disabled'} required /></label>
              <label class="field span-2"><span class="field-label">Cuerpo del correo <em>*</em></span>
                <textarea class="textarea code-textarea" name="cuerpo" rows="14" ${canEdit ? '' : 'disabled'}>${esc(plantilla.cuerpo)}</textarea>
              </label>
            </div>
            <div class="variables">
              <span class="variables-label">${icon('spark', 13)} Variables disponibles</span>
              <div class="variable-chips">
                ${Object.keys(SAMPLE)
                  .map((variable) => `<button type="button" class="variable-chip" data-var="{{${variable}}}" ${canEdit ? '' : 'disabled'}>{{${variable}}}</button>`)
                  .join('')}
              </div>
              <p>Se reemplazan al momento de encolar la notificación. Si una variable no tiene valor, se conserva el texto original.</p>
            </div>
            ${
              canEdit
                ? `<div class="template-actions">
                    <span class="muted">Última actualización: ${fmtDateTime(plantilla.actualizada)}</span>
                    <span class="toolbar-spacer"></span>
                    <button type="submit" class="btn btn-primary">${icon('check', 15)} Guardar plantilla</button>
                  </div>`
                : `<div class="template-actions"><span class="muted">Última actualización: ${fmtDateTime(plantilla.actualizada)}</span></div>`
            }
          </form>`
        : `<div class="template-preview">
            <div class="mail-preview">
              <div class="mail-meta">
                <p><strong>De</strong><span>GCS Eventos &lt;eventos@gcs.mx&gt;</span></p>
                <p><strong>Para</strong><span>Ana Sofía Treviño &lt;ana.trevino@grupoaltamira.mx&gt;</span></p>
                <p><strong>Asunto</strong><span>${esc(sampleText(plantilla.asunto))}</span></p>
              </div>
              <div class="mail-body">${esc(sampleText(plantilla.cuerpo)).replace(/\n/g, '<br>')}</div>
            </div>
            <div class="callout callout-info">${icon('info', 15)}<div><p>La vista previa usa datos de ejemplo del evento EVT-1042. El envío real resuelve las variables con el registro, la tarea y el evento.</p></div></div>
            <div class="variable-chips">
              ${Object.keys(SAMPLE).map((variable) => `<span class="variable-chip is-static">{{${variable}}}</span>`).join('')}
            </div>
          </div>`
    }
  </section>`;
}

export function renderPlantillas(): string {
  if (!state.plantillas.some((plantilla) => plantilla.id === selectedId)) {
    selectedId = state.plantillas[0]?.id ?? '';
  }
  const selected = state.plantillas.find((plantilla) => plantilla.id === selectedId) ?? state.plantillas[0];
  const canEdit = state.role === 'Administrador';
  return `
    ${pageHead(
      'Plantillas de correo',
      'El contenido de las notificaciones automáticas, sin tocar microflows.',
      canEdit ? `<button class="btn btn-primary" data-new-template>${icon('plus', 16)} Nueva plantilla</button>` : '<span class="readonly-pill">' + icon('eye', 14) + ' Solo lectura</span>',
    )}
    <div class="template-layout">
      <aside class="panel panel-flush template-side">
        <div class="template-side-head">
          <h2>Plantillas</h2>
          <span>${state.plantillas.filter((plantilla) => plantilla.activa).length} activas de ${state.plantillas.length}</span>
        </div>
        ${templateList()}
        <div class="template-side-foot">${icon('info', 13)} Una plantilla inactiva no se usa en envíos automáticos.</div>
      </aside>
      ${selected ? templateEditor(selected) : ''}
    </div>
    <div class="callout callout-info page-callout">${icon('shield', 15)}<div><p>Las plantillas se resuelven en <strong>GCS_Comms</strong>; los otros módulos solo encolan una notificación con tipo, destinatario y datos. El historial conserva el texto enviado aunque luego cambie la plantilla.</p></div></div>
  `;
}

export function mountPlantillas(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-template]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedId = button.dataset.template ?? selectedId;
      notify();
    });
  });
  root.querySelectorAll<HTMLElement>('[data-editor-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      editorMode = button.dataset.editorMode as 'editar' | 'vista';
      notify();
    });
  });
  root.querySelectorAll<HTMLElement>('[data-toggle-template]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.toggleTemplate;
      if (!id) return;
      togglePlantilla(id);
      toast(state.plantillas.find((plantilla) => plantilla.id === id)?.activa ? 'Plantilla activada' : 'Plantilla desactivada');
    });
  });
  const form = root.querySelector<HTMLFormElement>('#template-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.role !== 'Administrador') return;
    const data = new FormData(form);
    const asunto = String(data.get('asunto') ?? '').trim();
    const cuerpo = String(data.get('cuerpo') ?? '').trim();
    if (!asunto || !cuerpo) {
      toast('Asunto y cuerpo son obligatorios', 'error');
      return;
    }
    guardarPlantilla(selectedId, {
      nombre: String(data.get('nombre') ?? '').trim(),
      tipo: String(data.get('tipo') ?? 'Confirmación') as NotificationType,
      asunto,
      cuerpo,
    });
    toast('Plantilla guardada');
  });
  root.querySelectorAll<HTMLElement>('[data-var]').forEach((button) => {
    button.addEventListener('click', () => {
      const textarea = root.querySelector<HTMLTextAreaElement>('textarea[name="cuerpo"]');
      if (!textarea) return;
      const variable = button.dataset.var ?? '';
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = `${textarea.value.slice(0, start)}${variable}${textarea.value.slice(end)}`;
      textarea.focus();
      textarea.setSelectionRange(start + variable.length, start + variable.length);
    });
  });
  root.querySelector<HTMLElement>('[data-new-template]')?.addEventListener('click', newTemplateModal);
}

function newTemplateModal(): void {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  root.innerHTML = `<div class="modal-backdrop" data-modal-backdrop>
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header class="modal-head"><div><p class="modal-kicker">Nueva plantilla</p><h2 id="modal-title">Crear plantilla de correo</h2></div><button class="icon-btn" data-close-modal aria-label="Cerrar">${icon('x', 18)}</button></header>
      <div class="modal-body">
        <form id="new-template-form" class="form-grid">
          <label class="field span-2"><span class="field-label">Nombre <em>*</em></span><input class="input" name="nombre" placeholder="Ej. Recordatorio de último día" required /></label>
          <label class="field span-2"><span class="field-label">Tipo</span><select class="select" name="tipo">${(['Confirmación', 'Lista de espera', 'Recordatorio', 'Cambio', 'Cancelación', 'Asignación de tarea', 'Tarea vencida'] as NotificationType[]).map((tipo) => `<option>${tipo}</option>`).join('')}</select></label>
          <label class="field span-2"><span class="field-label">Asunto <em>*</em></span><input class="input" name="asunto" placeholder="Usa {{evento}} para el nombre" required /></label>
          <label class="field span-2"><span class="field-label">Cuerpo <em>*</em></span><textarea class="textarea" name="cuerpo" rows="6" placeholder="Hola {{asistente}}: ..." required></textarea></label>
          <p class="field-error span-2" id="new-template-error"></p>
        </form>
      </div>
      <footer class="modal-foot"><button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" data-create-template>${icon('plus', 14)} Crear plantilla</button></footer>
    </section>
  </div>`;
  root.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', () => (root.innerHTML = '')));
  root.querySelector<HTMLElement>('[data-create-template]')?.addEventListener('click', () => {
    const form = root.querySelector<HTMLFormElement>('#new-template-form');
    if (!form) return;
    const data = new FormData(form);
    const nombre = String(data.get('nombre') ?? '').trim();
    const asunto = String(data.get('asunto') ?? '').trim();
    const cuerpo = String(data.get('cuerpo') ?? '').trim();
    if (!nombre || !asunto || !cuerpo) {
      const error = root.querySelector<HTMLElement>('#new-template-error');
      if (error) error.textContent = 'Nombre, asunto y cuerpo son obligatorios.';
      return;
    }
    const plantilla = crearPlantilla({
      nombre,
      tipo: String(data.get('tipo') ?? 'Confirmación') as NotificationType,
      asunto,
      cuerpo,
    });
    root.innerHTML = '';
    selectedId = plantilla.id;
    toast('Plantilla creada');
    notify();
  });
}

/* ---------------- Historial de envíos ---------------- */

const historyFilters = {
  query: '',
  evento: 'Todos',
  tipo: 'Todos',
  estado: 'Todos',
};

function historyRows() {
  return [...visibleNotificaciones()]
    .filter((notificacion) => historyFilters.evento === 'Todos' || notificacion.eventoId === historyFilters.evento)
    .filter((notificacion) => historyFilters.tipo === 'Todos' || notificacion.tipo === historyFilters.tipo)
    .filter((notificacion) => historyFilters.estado === 'Todos' || notificacion.estado === historyFilters.estado)
    .filter((notificacion) => {
      if (!historyFilters.query.trim()) return true;
      return fold(
        `${notificacion.asunto} ${notificacion.destinatarioNombre} ${notificacion.destinatarioEmail} ${getEvento(notificacion.eventoId)?.nombre ?? ''}`,
      ).includes(fold(historyFilters.query));
    })
    .sort((a, b) => (b.fechaEnvio ?? b.fechaProgramada).localeCompare(a.fechaEnvio ?? a.fechaProgramada));
}

function historyTable(): string {
  const rows = historyRows();
  if (!rows.length) {
    return emptyState('Sin envíos con esos filtros', 'Prueba con otro estado o limpia la búsqueda.', '<button class="btn btn-secondary" data-clear-history>Limpiar filtros</button>');
  }
  return `<div class="table-wrap"><table class="table">
    <thead><tr><th>Destinatario</th><th>Asunto</th><th>Evento</th><th>Programada</th><th>Envío</th><th>Estado</th><th></th></tr></thead>
    <tbody>${rows
      .map(
        (notificacion) => `<tr data-notification="${notificacion.id}" tabindex="0">
          <td><div class="person-block"><span class="mail-avatar">${icon('mail', 14)}</span><div><strong>${esc(notificacion.destinatarioNombre)}</strong><span>${esc(notificacion.destinatarioEmail)}</span></div></div></td>
          <td><strong class="cell-strong">${esc(notificacion.asunto)}</strong><span class="cell-sub">${esc(notificacion.tipo)}${notificacion.error ? ` · <span class="text-danger">${esc(notificacion.error).slice(0, 52)}…</span>` : ''}</span></td>
          <td><span class="cell-sub">${esc(getEvento(notificacion.eventoId)?.nombre ?? '')}</span></td>
          <td><span class="cell-sub">${fmtDateTime(notificacion.fechaProgramada)}</span></td>
          <td><span class="cell-sub">${notificacion.fechaEnvio ? fmtDateTime(notificacion.fechaEnvio) : '—'}</span></td>
          <td>${sendChip(notificacion.estado)}</td>
          <td class="row-arrow">${icon('chevron-right', 15)}</td>
        </tr>`,
      )
      .join('')}</tbody>
  </table></div>`;
}

export function renderEnvios(): string {
  const all = visibleNotificaciones();
  const rows = historyRows();
  return `
    ${pageHead(
      'Historial de envíos',
      'Qué se envió, a quién y con qué resultado. El reenvío crea un registro nuevo.',
      `<a class="btn btn-secondary" href="#/plantillas">${icon('template', 15)} Ver plantillas</a>`,
    )}
    <div class="task-stats mail-stats">
      <div class="task-stat"><strong>${all.length}</strong><span>Total</span></div>
      <div class="task-stat task-stat-ok"><strong>${all.filter((item) => item.estado === 'Enviado').length}</strong><span>Enviados</span></div>
      <div class="task-stat"><strong>${all.filter((item) => item.estado === 'Pendiente').length}</strong><span>Pendientes</span></div>
      <div class="task-stat task-stat-danger"><strong>${all.filter((item) => item.estado === 'Fallido').length}</strong><span>Fallidos</span></div>
    </div>
    <div class="panel panel-flush">
      <div class="tasks-toolbar">
        <label class="search-field compact">${icon('search', 15)}<input id="history-search" type="search" placeholder="Buscar destinatario, asunto o evento" value="${esc(historyFilters.query)}" aria-label="Buscar envíos" /></label>
        <label class="select-field compact"><span>Evento</span>
          <select data-history-filter="evento"><option value="Todos" ${historyFilters.evento === 'Todos' ? 'selected' : ''}>Todos</option>${visibleNotificaciones()
            .map((item) => getEvento(item.eventoId))
            .filter((evento, index, list) => evento && list.findIndex((otro) => otro?.id === evento.id) === index)
            .map((evento) => `<option value="${evento?.id}" ${historyFilters.evento === evento?.id ? 'selected' : ''}>${esc(evento?.nombre ?? '')}</option>`)
            .join('')}</select>${icon('chevron-down', 13)}
        </label>
        <label class="select-field compact"><span>Tipo</span>
          <select data-history-filter="tipo">${['Todos', 'Confirmación', 'Lista de espera', 'Recordatorio', 'Cambio', 'Cancelación', 'Asignación de tarea', 'Tarea vencida'].map((tipo) => `<option ${historyFilters.tipo === tipo ? 'selected' : ''}>${tipo}</option>`).join('')}</select>${icon('chevron-down', 13)}
        </label>
        <label class="select-field compact"><span>Estado</span>
          <select data-history-filter="estado">${(['Todos', 'Enviado', 'Pendiente', 'Fallido'] as Array<SendStatus | 'Todos'>).map((estado) => `<option ${historyFilters.estado === estado ? 'selected' : ''}>${estado}</option>`).join('')}</select>${icon('chevron-down', 13)}
        </label>
        <button class="btn btn-ghost btn-sm" data-clear-history>${icon('refresh', 13)} Limpiar</button>
        <div class="toolbar-spacer"></div>
        <span class="muted" id="history-toolbar-count">${rows.length} envíos</span>
      </div>
      <div id="history-results">${historyTable()}</div>
      <div class="table-foot">
        <span id="history-foot-count">${rows.length} de ${all.length} notificaciones</span>
        <span class="table-foot-note">${icon('lock', 13)} El historial conserva el asunto y el cuerpo originales.</span>
      </div>
    </div>
  `;
}

function bindHistoryRows(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-notification]').forEach((row) => {
    const open = () => {
      const id = row.dataset.notification;
      if (id) openNotificationDrawer(id);
    };
    row.addEventListener('click', open);
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') open();
    });
  });
}

function paintHistory(root: HTMLElement): void {
  const results = root.querySelector<HTMLElement>('#history-results');
  if (results) results.innerHTML = historyTable();
  const total = historyRows().length;
  const toolbarCount = root.querySelector<HTMLElement>('#history-toolbar-count');
  if (toolbarCount) toolbarCount.textContent = `${total} envíos`;
  const footCount = root.querySelector<HTMLElement>('#history-foot-count');
  if (footCount) footCount.textContent = `${total} de ${visibleNotificaciones().length} notificaciones`;
  bindHistoryRows(root);
  root.querySelectorAll<HTMLElement>('[data-clear-history]').forEach((button) => {
    button.addEventListener('click', clearHistory);
  });
}

function clearHistory(): void {
  historyFilters.query = '';
  historyFilters.evento = 'Todos';
  historyFilters.tipo = 'Todos';
  historyFilters.estado = 'Todos';
  const input = document.querySelector<HTMLInputElement>('#history-search');
  if (input) input.value = '';
  document.querySelectorAll<HTMLSelectElement>('[data-history-filter]').forEach((select) => {
    select.value = 'Todos';
  });
  const root = document.querySelector<HTMLElement>('#contenido');
  if (root) paintHistory(root);
}

export function mountEnvios(root: HTMLElement): void {
  bindHistoryRows(root);
  root.querySelector<HTMLInputElement>('#history-search')?.addEventListener('input', (event) => {
    historyFilters.query = (event.target as HTMLInputElement).value;
    paintHistory(root);
    const input = root.querySelector<HTMLInputElement>('#history-search');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
  root.querySelectorAll<HTMLSelectElement>('[data-history-filter]').forEach((select) => {
    select.addEventListener('change', () => {
      const keyName = select.dataset.historyFilter as keyof typeof historyFilters;
      (historyFilters as Record<string, string>)[keyName] = select.value;
      paintHistory(root);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-clear-history]').forEach((button) => {
    button.addEventListener('click', clearHistory);
  });
}

export const templateNotes: Note[] = [
  {
    title: 'Contenido administrable',
    body: 'P_PlantillasCorreo permite crear, editar, duplicar y desactivar plantillas. Solo plantillas activas se usan en envíos automáticos; una inactiva permanece visible para consulta.',
    refs: ['P_PlantillasCorreo', 'PlantillaNotificacion', 'UserRole Administrador'],
  },
  {
    title: 'Variables y vista previa',
    body: 'El cuerpo admite variables de evento, asistente, tarea y fecha. La vista previa resuelve datos de ejemplo antes de guardar; el envío real usa los valores del registro.',
    refs: ['PlantillaNotificacion.Cuerpo', 'MF_Notificacion_Renderizar'],
  },
  {
    title: 'Asunto y cuerpo obligatorios',
    body: 'La validación se aplica en la página y en el microflow de guardado. El tipo de notificación debe ser uno de los valores del enum; no se aceptan textos libres.',
    refs: ['TipoNotificacion', 'MF_Plantilla_Guardar'],
  },
  {
    title: 'Aislamiento en GCS_Comms',
    body: 'GCS_Comms no navega a Evento ni Tarea. Recibe un payload con IDs y datos, renderiza la plantilla y guarda la notificación para trazabilidad.',
    refs: ['GCS_Comms', 'MF_Notificacion_Encolar', 'Regla de dependencia'],
  },
];

export const historyNotes: Note[] = [
  {
    title: 'Trazabilidad de negocio',
    body: 'P_HistorialEnvios es la vista de negocio; no reemplaza los logs técnicos. Filtra por evento, tipo, estado y fecha, y muestra destinatario, asunto, programación y envío.',
    refs: ['P_HistorialEnvios', 'Notificacion', 'DS_NotificacionesFiltradas'],
  },
  {
    title: 'Reenvío sin sobrescribir',
    body: 'Reenviar crea una nueva Notificacion con su propia clave, fecha e intentos. El registro original permanece intacto para auditoría.',
    refs: ['MF_Notificacion_Reenviar', 'ClaveIdempotencia', 'Notificacion.Intentos'],
  },
  {
    title: 'Errores visibles',
    body: 'Un envío fallido guarda el último error y el número de intentos. El scheduled event reintenta con la misma clave para no duplicar correos.',
    refs: ['EstadoEnvio', 'SE_RecordatoriosEventos', 'MF_Notificacion_Enviar'],
  },
  {
    title: 'Permisos',
    body: 'Administrador ve todo; el organizador solo notificaciones asociadas a sus eventos. La pantalla nunca muestra correos de eventos ajenos.',
    refs: ['XPath Notificacion', 'UserRole Organizador'],
  },
];
