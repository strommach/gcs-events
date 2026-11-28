import {
  crearTarea,
  currentUser,
  getEvento,
  getUser,
  moverTarea,
  notify,
  state,
  tareasVencidas,
  visibleEventos,
  visibleTareas,
} from '../store';
import type { Note, Tarea, TaskStatus } from '../types';
import {
  avatar,
  emptyState,
  esc,
  fmtDate,
  fold,
  icon,
  openModal,
  pageHead,
  priorityChip,
  taskChip,
  toast,
} from '../ui';
import { openTaskDrawer } from '../task-drawer';
import { HOY } from '../data';

const COLUMNS: Array<{ id: TaskStatus; label: string; hint: string }> = [
  { id: 'Pendiente', label: 'Pendiente', hint: 'Listas para tomar' },
  { id: 'En progreso', label: 'En progreso', hint: 'Trabajo activo' },
  { id: 'Bloqueada', label: 'Bloqueada', hint: 'Necesitan desbloqueo' },
  { id: 'Completada', label: 'Completada', hint: 'Cerradas' },
];

const filters = {
  query: '',
  evento: 'Todos',
  responsable: 'Todos',
  prioridad: 'Todas',
  vencidas: false,
  mias: state.role === 'Miembro de equipo',
};

let view: 'kanban' | 'lista' = 'kanban';

function baseTasks(): Tarea[] {
  return visibleTareas();
}

function filteredTasks(): Tarea[] {
  return baseTasks()
    .filter((tarea) => filters.evento === 'Todos' || tarea.eventoId === filters.evento)
    .filter((tarea) => filters.responsable === 'Todos' || tarea.responsableId === filters.responsable)
    .filter((tarea) => filters.prioridad === 'Todas' || tarea.prioridad === filters.prioridad)
    .filter((tarea) => !filters.vencidas || (tarea.estado !== 'Completada' && tarea.fechaLimite.slice(0, 10) < HOY))
    .filter((tarea) => !filters.mias || tarea.responsableId === (currentUser()?.id ?? 'u-orlando'))
    .filter((tarea) => {
      if (!filters.query.trim()) return true;
      const evento = getEvento(tarea.eventoId)?.nombre ?? '';
      return fold(`${tarea.titulo} ${tarea.descripcion} ${evento} ${tarea.id}`).includes(
        fold(filters.query.trim()),
      );
    })
    .sort((a, b) => {
      const aLate = isOverdue(a) ? 0 : 1;
      const bLate = isOverdue(b) ? 0 : 1;
      return aLate - bLate || a.fechaLimite.localeCompare(b.fechaLimite);
    });
}

function isOverdue(tarea: Tarea): boolean {
  return tarea.estado !== 'Completada' && tarea.fechaLimite.slice(0, 10) < HOY;
}

function card(tarea: Tarea): string {
  const evento = getEvento(tarea.eventoId);
  const responsable = getUser(tarea.responsableId);
  const overdue = isOverdue(tarea);
  return `<article class="kanban-card priority-${tarea.prioridad.toLowerCase()} ${overdue ? 'is-overdue' : ''} ${tarea.estado === 'Completada' ? 'is-done' : ''}" draggable="true" data-task-id="${tarea.id}" tabindex="0" aria-label="${esc(tarea.titulo)}">
    <div class="kanban-card-top">
      ${priorityChip(tarea.prioridad)}
      <span class="task-id">${tarea.id.replace('TAR-', '')}</span>
    </div>
    <h3>${esc(tarea.titulo)}</h3>
    <p class="kanban-event">${icon('events', 12)} ${esc(evento?.nombre ?? 'Sin evento')}</p>
    <div class="kanban-card-foot">
      ${responsable ? avatar(responsable.nombre, 'sm', responsable.color) : '<span class="avatar avatar-sm">?</span>'}
      <span class="kanban-due ${overdue ? 'is-late' : ''}">${icon('clock', 12)} ${overdue ? 'Venció' : 'Vence'} ${fmtDate(tarea.fechaLimite, 'short')}</span>
      ${tarea.comentarios.length ? `<span class="kanban-comments">${icon('mail', 11)} ${tarea.comentarios.length}</span>` : ''}
    </div>
  </article>`;
}

function kanban(): string {
  const tareas = filteredTasks();
  return `<div class="kanban">
    ${COLUMNS.map((column) => {
      const items = tareas.filter((tarea) => tarea.estado === column.id);
      return `<section class="kanban-col" data-drop="${column.id}">
        <header class="kanban-head">
          <div><span class="kanban-dot state-${column.id.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}"></span><h2>${column.label}</h2><span class="kanban-count">${items.length}</span></div>
          ${state.role !== 'Miembro de equipo' ? `<button class="icon-btn" data-add-task="${column.id}" aria-label="Nueva tarea en ${column.label}">${icon('plus', 16)}</button>` : ''}
        </header>
        <p class="kanban-hint">${column.hint}</p>
        <div class="kanban-cards" data-cards="${column.id}">
          ${items.map(card).join('') || `<div class="kanban-empty">${icon('more', 18)}<span>Sin tareas</span></div>`}
        </div>
      </section>`;
    }).join('')}
  </div>`;
}

function lista(): string {
  const tareas = filteredTasks().sort((a, b) => a.fechaLimite.localeCompare(b.fechaLimite));
  if (!tareas.length) {
    return emptyState('Sin tareas con esos filtros', 'Cambia el evento, el responsable o limpia la búsqueda.', '<button class="btn btn-secondary" data-clear-task-filters>Limpiar filtros</button>');
  }
  return `<div class="table-wrap"><table class="table">
    <thead><tr><th>Tarea</th><th>Evento</th><th>Responsable</th><th>Prioridad</th><th>Estado</th><th>Fecha límite</th><th></th></tr></thead>
    <tbody>${tareas
      .map((tarea) => {
        const evento = getEvento(tarea.eventoId);
        const responsable = getUser(tarea.responsableId);
        return `<tr data-task-row="${tarea.id}" tabindex="0" class="${isOverdue(tarea) ? 'is-overdue-row' : ''}">
          <td><strong class="cell-strong">${esc(tarea.titulo)}</strong><span class="cell-sub">${tarea.id}${tarea.comentarios.length ? ` · ${tarea.comentarios.length} comentarios` : ''}</span></td>
          <td><span class="cell-sub">${esc(evento?.nombre ?? '')}</span></td>
          <td><div class="person-cell">${responsable ? avatar(responsable.nombre, 'sm', responsable.color) : ''}<span>${esc(responsable?.nombre.split(' ')[0] ?? 'Sin asignar')}</span></div></td>
          <td>${priorityChip(tarea.prioridad)}</td>
          <td>${taskChip(tarea.estado)}</td>
          <td><span class="cell-sub ${isOverdue(tarea) ? 'text-danger' : ''}">${fmtDate(tarea.fechaLimite, 'short')}${isOverdue(tarea) ? ' · vencida' : ''}</span></td>
          <td class="row-arrow">${icon('chevron-right', 15)}</td>
        </tr>`;
      })
      .join('')}</tbody>
  </table></div>`;
}

function summary(): string {
  const tareas = baseTasks();
  const counts = [
    { label: 'Pendientes', value: tareas.filter((tarea) => tarea.estado === 'Pendiente').length, tone: '' },
    { label: 'En progreso', value: tareas.filter((tarea) => tarea.estado === 'En progreso').length, tone: '' },
    { label: 'Bloqueadas', value: tareas.filter((tarea) => tarea.estado === 'Bloqueada').length, tone: 'warn' },
    { label: 'Completadas', value: tareas.filter((tarea) => tarea.estado === 'Completada').length, tone: 'ok' },
    { label: 'Vencidas', value: tareasVencidas(tareas).length, tone: 'danger' },
  ];
  return `<div class="task-stats">${counts
    .map((count) => `<div class="task-stat ${count.tone ? `task-stat-${count.tone}` : ''}"><strong>${count.value}</strong><span>${count.label}</span></div>`)
    .join('')}</div>`;
}

export function renderTareas(): string {
  const eventos = visibleEventos();
  const responsables = [...new Map(baseTasks().map((tarea) => [tarea.responsableId, getUser(tarea.responsableId)])).values()].filter(Boolean);
  const total = baseTasks().length;
  const canCreate = state.role !== 'Miembro de equipo';

  return `
    ${pageHead(
      'Tareas',
      `${total} tareas en tu alcance. Lo vencido se marca en rojo y se puede filtrar.`,
      canCreate ? `<button class="btn btn-primary" data-new-task>${icon('plus', 16)} Nueva tarea</button>` : '',
    )}
    ${summary()}

    <div class="panel panel-flush">
      <div class="tasks-toolbar">
        <label class="search-field compact">${icon('search', 15)}<input id="task-search" type="search" placeholder="Buscar tarea o evento" value="${esc(filters.query)}" aria-label="Buscar tareas" /></label>
        <label class="select-field compact">
          <span>Evento</span>
          <select data-task-filter="evento" aria-label="Filtrar por evento">
            <option value="Todos" ${filters.evento === 'Todos' ? 'selected' : ''}>Todos</option>
            ${eventos.map((evento) => `<option value="${evento.id}" ${filters.evento === evento.id ? 'selected' : ''}>${esc(evento.nombre)}</option>`).join('')}
          </select>
          ${icon('chevron-down', 13)}
        </label>
        <label class="select-field compact">
          <span>Responsable</span>
          <select data-task-filter="responsable" aria-label="Filtrar por responsable">
            <option value="Todos" ${filters.responsable === 'Todos' ? 'selected' : ''}>Todos</option>
            ${responsables.map((responsable) => `<option value="${responsable?.id}" ${filters.responsable === responsable?.id ? 'selected' : ''}>${esc(responsable?.nombre ?? '')}</option>`).join('')}
          </select>
          ${icon('chevron-down', 13)}
        </label>
        <label class="select-field compact">
          <span>Prioridad</span>
          <select data-task-filter="prioridad" aria-label="Filtrar por prioridad">
            ${['Todas', 'Alta', 'Media', 'Baja'].map((prioridad) => `<option ${filters.prioridad === prioridad ? 'selected' : ''}>${prioridad}</option>`).join('')}
          </select>
          ${icon('chevron-down', 13)}
        </label>
        <button class="filter-chip ${filters.vencidas ? 'is-active' : ''}" data-filter-overdue>${icon('clock', 13)} Vencidas</button>
        ${state.role !== 'Miembro de equipo' ? `<button class="filter-chip ${filters.mias ? 'is-active' : ''}" data-filter-mine>${icon('user', 13)} Solo mías</button>` : ''}
        <div class="toolbar-spacer"></div>
        <div class="segmented segmented-sm" role="tablist" aria-label="Vista de tareas">
          <button class="segment ${view === 'kanban' ? 'is-active' : ''}" data-task-view="kanban" role="tab" aria-selected="${view === 'kanban'}">${icon('kanban', 14)} Tablero</button>
          <button class="segment ${view === 'lista' ? 'is-active' : ''}" data-task-view="lista" role="tab" aria-selected="${view === 'lista'}">${icon('list', 14)} Lista</button>
        </div>
      </div>
      <div id="tasks-content">${view === 'kanban' ? kanban() : lista()}</div>
      <div class="table-foot">
        <span id="tasks-count">${filteredTasks().length} tareas visibles de ${total}</span>
        <span class="table-foot-note">${icon('info', 13)} Arrastra una tarjeta para cambiar su estado o ábrela para ver comentarios.</span>
      </div>
    </div>
  `;
}

function paint(root: HTMLElement): void {
  const content = root.querySelector<HTMLElement>('#tasks-content');
  if (content) content.innerHTML = view === 'kanban' ? kanban() : lista();
  const count = root.querySelector<HTMLElement>('#tasks-count');
  if (count) count.textContent = `${filteredTasks().length} tareas visibles de ${baseTasks().length}`;
  bindContent(root);
}

function bindContent(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-task-id]').forEach((element) => {
    element.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('[data-credit]')) return;
      const id = element.dataset.taskId;
      if (id) openTaskDrawer(id);
    });
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        const id = element.dataset.taskId;
        if (id) openTaskDrawer(id);
      }
    });
    element.addEventListener('dragstart', (event) => {
      const id = element.dataset.taskId;
      if (!id) return;
      event.dataTransfer?.setData('text/plain', id);
      element.classList.add('is-dragging');
    });
    element.addEventListener('dragend', () => element.classList.remove('is-dragging'));
  });
  root.querySelectorAll<HTMLElement>('[data-task-row]').forEach((row) => {
    row.addEventListener('click', () => {
      const id = row.dataset.taskRow;
      if (id) openTaskDrawer(id);
    });
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        const id = row.dataset.taskRow;
        if (id) openTaskDrawer(id);
      }
    });
  });
  root.querySelectorAll<HTMLElement>('[data-cards]').forEach((column) => {
    column.addEventListener('dragover', (event) => {
      event.preventDefault();
      column.closest('.kanban-col')?.classList.add('is-dragover');
    });
    column.addEventListener('dragleave', () => {
      column.closest('.kanban-col')?.classList.remove('is-dragover');
    });
    column.addEventListener('drop', (event) => {
      event.preventDefault();
      const target = column.closest<HTMLElement>('.kanban-col');
      target?.classList.remove('is-dragover');
      const id = event.dataTransfer?.getData('text/plain');
      const estado = target?.dataset.drop as TaskStatus | undefined;
      if (!id || !estado) return;
      moverTarea(id, estado);
      toast(`Tarea movida a ${estado.toLowerCase()}`);
    });
  });
}

function newTaskModal(initialStatus?: TaskStatus): void {
  const eventos = visibleEventos();
  const users = state.usuarios.filter((usuario) => usuario.rol !== 'Invitado');
  openModal({
    title: 'Nueva tarea',
    kicker: 'Se crea en estado Pendiente',
    body: `<form id="task-form" class="form-grid">
      <label class="field span-2"><span class="field-label">Título <em>*</em></span><input class="input" name="titulo" required placeholder="Ej. Confirmar proveedor de audio" /></label>
      <label class="field span-2"><span class="field-label">Descripción</span><textarea class="textarea" name="descripcion" rows="3" placeholder="Contexto y criterio de terminado"></textarea></label>
      <label class="field span-2"><span class="field-label">Evento <em>*</em></span>
        <select class="select" name="evento">
          ${eventos.map((evento) => `<option value="${evento.id}">${esc(evento.nombre)}</option>`).join('')}
        </select>
      </label>
      <label class="field"><span class="field-label">Responsable <em>*</em></span>
        <select class="select" name="responsable">
          ${users.map((usuario) => `<option value="${usuario.id}" ${usuario.id === 'u-orlando' ? 'selected' : ''}>${esc(usuario.nombre)}</option>`).join('')}
        </select>
      </label>
      <label class="field"><span class="field-label">Prioridad</span>
        <select class="select" name="prioridad"><option>Alta</option><option selected>Media</option><option>Baja</option></select>
      </label>
      <label class="field"><span class="field-label">Fecha límite <em>*</em></span><input class="input" type="datetime-local" name="fecha" required value="2026-11-06T18:00" /></label>
      <label class="field"><span class="field-label">Estado inicial</span><input class="input" value="${initialStatus ?? 'Pendiente'}" readonly disabled /></label>
      <p class="field-error span-2" id="task-error"></p>
    </form>`,
    footer: `<button class="btn btn-secondary" data-close-modal>Cancelar</button><button class="btn btn-primary" data-save-task>${icon('plus', 14)} Crear tarea</button>`,
  });
  const root = document.getElementById('overlay-root');
  root?.querySelector<HTMLElement>('[data-save-task]')?.addEventListener('click', () => {
    const form = root.querySelector<HTMLFormElement>('#task-form');
    const error = root.querySelector<HTMLElement>('#task-error');
    if (!form || !error) return;
    const data = new FormData(form);
    const titulo = String(data.get('titulo') ?? '').trim();
    const fecha = String(data.get('fecha') ?? '');
    if (!titulo) {
      error.textContent = 'El título es obligatorio.';
      return;
    }
    if (!fecha) {
      error.textContent = 'La fecha límite es obligatoria.';
      return;
    }
    const tarea = crearTarea({
      titulo,
      descripcion: String(data.get('descripcion') ?? '').trim(),
      eventoId: String(data.get('evento') ?? eventos[0]?.id ?? ''),
      prioridad: String(data.get('prioridad') ?? 'Media') as Tarea['prioridad'],
      fechaLimite: fecha,
      responsableId: String(data.get('responsable') ?? 'u-orlando'),
    });
    if (initialStatus && initialStatus !== 'Pendiente') {
      moverTarea(tarea.id, initialStatus);
    }
    const overlay = document.getElementById('overlay-root');
    if (overlay) overlay.innerHTML = '';
    toast('Tarea creada');
  });
}

export function mountTareas(root: HTMLElement): void {
  bindContent(root);

  root.querySelector<HTMLInputElement>('#task-search')?.addEventListener('input', (event) => {
    filters.query = (event.target as HTMLInputElement).value;
    paint(root);
    const input = root.querySelector<HTMLInputElement>('#task-search');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });
  root.querySelectorAll<HTMLSelectElement>('[data-task-filter]').forEach((select) => {
    select.addEventListener('change', () => {
      const key = select.dataset.taskFilter as 'evento' | 'responsable' | 'prioridad';
      filters[key] = select.value;
      paint(root);
    });
  });
  root.querySelector<HTMLElement>('[data-filter-overdue]')?.addEventListener('click', () => {
    filters.vencidas = !filters.vencidas;
    notify();
  });
  root.querySelector<HTMLElement>('[data-filter-mine]')?.addEventListener('click', () => {
    filters.mias = !filters.mias;
    notify();
  });
  root.querySelectorAll<HTMLElement>('[data-task-view]').forEach((button) => {
    button.addEventListener('click', () => {
      view = button.dataset.taskView as 'kanban' | 'lista';
      notify();
    });
  });
  root.querySelectorAll<HTMLElement>('[data-new-task], [data-add-task]').forEach((button) => {
    button.addEventListener('click', () => newTaskModal(button.dataset.addTask as TaskStatus | undefined));
  });
  root.querySelector<HTMLElement>('[data-clear-task-filters]')?.addEventListener('click', () => {
    filters.evento = 'Todos';
    filters.responsable = 'Todos';
    filters.prioridad = 'Todas';
    filters.vencidas = false;
    filters.query = '';
    notify();
  });
}

export const tasksNotes: Note[] = [
  {
    title: 'Tablero operativo por estado',
    body: 'P_TareasKanban muestra cuatro columnas con el enum EstadoTarea. Cambiar de columna ejecuta la misma transición que el detalle de la tarea; no se escribe el estado directamente desde la página.',
    refs: ['P_TareasKanban', 'MF_Tarea_CambiarEstado', 'EstadoTarea'],
  },
  {
    title: 'Permisos por responsable',
    body: 'El miembro de equipo solo ve y mueve sus tareas asignadas. El organizador ve las tareas de sus eventos; el administrador ve todas. La regla XPath de Tarea filtra por Responsable.',
    refs: ['XPath Tarea', 'UserRole Miembro de equipo'],
  },
  {
    title: 'Fechas y vencimiento',
    body: 'Una tarea está vencida si FechaLimite es anterior a hoy y el estado no es Completada. Completar guarda FechaCompletada; reabrir la limpia. El cálculo se usa en el kanban, la lista y el aviso diario.',
    refs: ['Tarea.FechaLimite', 'SE_TareasVencidas', 'MF_Tarea_Completar'],
  },
  {
    title: 'Plantillas y creación',
    body: 'La creación manual valida título, evento, responsable y fecha. Las plantillas generan tareas con fecha = inicio del evento − DiasAntes y evitan duplicados al aplicarse dos veces.',
    refs: ['MF_Tarea_Crear', 'MF_Tarea_CrearDesdePlantilla', 'PlantillaTarea'],
  },
  {
    title: 'Comentarios',
    body: 'El hilo de comentarios es cronológico y no reemplaza una tarea con historial. El autor se toma de la sesión; el comentario se puede agregar en cualquier estado.',
    refs: ['ComentarioTarea', 'P_TareaDetalle'],
  },
];
