import {
  agregarComentario,
  getEvento,
  getUser,
  moverTarea,
  state,
} from './store';
import type { TaskStatus } from './types';
import {
  avatar,
  esc,
  fmtDate,
  fmtDateTime,
  icon,
  openDrawer,
  priorityChip,
  taskChip,
  toast,
} from './ui';

const STATUSES: TaskStatus[] = ['Pendiente', 'En progreso', 'Bloqueada', 'Completada'];

export function openTaskDrawer(tareaId: string): void {
  const paint = (): void => {
    const tarea = state.tareas.find((item) => item.id === tareaId);
    if (!tarea) {
      openDrawer(`<p>La tarea ya no existe.</p>`);
      return;
    }
    const evento = getEvento(tarea.eventoId);
    const responsable = getUser(tarea.responsableId);
    const autor = getUser(tarea.asignadoPorId);
    const vencida = tarea.estado !== 'Completada' && tarea.fechaLimite.slice(0, 10) < '2026-10-27';
    openDrawer(`
      <div class="drawer-head">
        <p class="drawer-kicker">Tarea ${tarea.id} ${vencida ? '<span class="late-tag">Vencida</span>' : ''}</p>
        <h2>${esc(tarea.titulo)}</h2>
        <div class="drawer-tags">${taskChip(tarea.estado)} ${priorityChip(tarea.prioridad)}</div>
      </div>

      <a class="drawer-link-card" href="#/eventos/${tarea.eventoId}" data-close-drawer>
        ${icon('events', 17)}
        <span><strong>${esc(evento?.nombre ?? 'Evento eliminado')}</strong><em>${evento ? fmtDate(evento.inicio, 'medium') : ''}</em></span>
        ${icon('arrowRight', 15)}
      </a>

      <div class="drawer-facts">
        <div><span>Responsable</span><strong>${responsable ? `${avatar(responsable.nombre, 'sm', responsable.color)} ${esc(responsable.nombre)}` : 'Sin asignar'}</strong></div>
        <div><span>Fecha límite</span><strong class="${vencida ? 'text-danger' : ''}">${fmtDate(tarea.fechaLimite, 'medium')}</strong></div>
        <div><span>Asignó</span><strong>${esc(autor?.nombre ?? '—')}</strong></div>
        <div><span>Completada</span><strong>${tarea.fechaCompletada ? fmtDate(tarea.fechaCompletada, 'short') : 'Pendiente'}</strong></div>
      </div>

      <section class="drawer-section">
        <h3>Descripción</h3>
        <p>${esc(tarea.descripcion)}</p>
      </section>

      <section class="drawer-section">
        <h3>Mover a</h3>
        <div class="segmented segmented-full">
          ${STATUSES.map(
            (estado) => `<button class="segment ${tarea.estado === estado ? 'is-active' : ''}" data-task-status="${estado}">
              ${taskChip(estado)}
            </button>`,
          ).join('')}
        </div>
        <p class="hint">${icon('lock', 12)} Solo el responsable, el organizador o un administrador pueden cambiar el estado.</p>
      </section>

      <section class="drawer-section">
        <h3>Comentarios <span class="count-badge">${tarea.comentarios.length}</span></h3>
        ${
          tarea.comentarios.length
            ? `<ul class="comment-list">${tarea.comentarios
                .map((comentario) => {
                  const comentarista = getUser(comentario.autorId);
                  return `<li>
                    ${avatar(comentarista?.nombre ?? '?', 'sm', comentarista?.color)}
                    <div><p><strong>${esc(comentarista?.nombre ?? 'Usuario')}</strong><em>${fmtDateTime(comentario.fecha)}</em></p><span>${esc(comentario.texto)}</span></div>
                  </li>`;
                })
                .join('')}</ul>`
            : `<p class="muted">Aún no hay comentarios. Usa este espacio para dejar contexto o registrar un bloqueo.</p>`
        }
        <form id="comment-form" class="comment-form">
          <textarea name="comentario" rows="2" placeholder="Escribe un comentario…" aria-label="Nuevo comentario"></textarea>
          <button class="btn btn-secondary btn-sm" type="submit">${icon('send', 14)} Comentar</button>
        </form>
      </section>

      <div class="drawer-foot">
        <span>${icon('user', 13)} Última actualización por ${esc(autor?.nombre ?? 'GCS')}</span>
      </div>
    `);

    const drawer = document.querySelector<HTMLElement>('#drawer-root .drawer-body');
    drawer?.querySelectorAll<HTMLElement>('[data-task-status]').forEach((button) => {
      button.addEventListener('click', () => {
        const estado = button.dataset.taskStatus as TaskStatus;
        moverTarea(tareaId, estado);
        toast(estado === 'Completada' ? 'Tarea completada' : `Tarea movida a ${estado.toLowerCase()}`);
        paint();
      });
    });
    drawer?.querySelector<HTMLFormElement>('#comment-form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.currentTarget as HTMLFormElement;
      const textarea = form.querySelector<HTMLTextAreaElement>('textarea');
      if (!textarea || !textarea.value.trim()) return;
      agregarComentario(tareaId, textarea.value);
      toast('Comentario agregado');
      paint();
    });
  };

  paint();
}
