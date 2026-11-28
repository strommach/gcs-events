import { getEvento, reenviarNotificacion, state } from './store';
import {
  esc,
  fmtDateTime,
  icon,
  notificationPreview,
  openDrawer,
  sendChip,
  toast,
} from './ui';

export function openNotificationDrawer(notificacionId: string): void {
  const notificacion = state.notificaciones.find((item) => item.id === notificacionId);
  if (!notificacion) return;
  const evento = getEvento(notificacion.eventoId);

  openDrawer(`
    <div class="drawer-head">
      <p class="drawer-kicker">Envío ${notificacion.id}</p>
      <h2>${esc(notificacion.asunto)}</h2>
      <div class="drawer-tags">${sendChip(notificacion.estado)}<span class="chip chip-neutral">${esc(notificacion.tipo)}</span></div>
    </div>

    <a class="drawer-link-card" href="#/eventos/${notificacion.eventoId}" data-close-drawer>
      ${icon('events', 17)}
      <span><strong>${esc(evento?.nombre ?? 'Evento')}</strong><em>${evento ? evento.id : ''}</em></span>
      ${icon('arrowRight', 15)}
    </a>

    <div class="drawer-facts">
      <div><span>Destinatario</span><strong>${esc(notificacion.destinatarioNombre)}</strong></div>
      <div><span>Correo</span><strong class="fact-email">${esc(notificacion.destinatarioEmail)}</strong></div>
      <div><span>Programada</span><strong>${fmtDateTime(notificacion.fechaProgramada)}</strong></div>
      <div><span>Enviada</span><strong>${notificacion.fechaEnvio ? fmtDateTime(notificacion.fechaEnvio) : 'Aún no'}</strong></div>
      <div><span>Intentos</span><strong>${notificacion.intentos}</strong></div>
      <div><span>Canal</span><strong>${esc(notificacion.canal)}</strong></div>
    </div>

    ${
      notificacion.error
        ? `<div class="callout callout-danger">${icon('alert', 17)}<div><strong>El último intento falló</strong><p>${esc(notificacion.error)}</p></div></div>`
        : ''
    }

    <section class="drawer-section">
      <h3>Vista previa del correo</h3>
      ${notificationPreview(notificacion)}
      <p class="hint">${icon('lock', 12)} El cuerpo usa la plantilla activa al momento de encolar. Los cambios posteriores no modifican este registro.</p>
    </section>

    <div class="drawer-actions">
      <button class="btn btn-secondary btn-block" data-resend="${notificacion.id}">${icon('refresh', 15)} Reenviar correo</button>
      <p class="hint center">El reenvío crea un nuevo registro; no sobrescribe este historial.</p>
    </div>
  `);

  const drawer = document.querySelector<HTMLElement>('#drawer-root .drawer-body');
  drawer?.querySelector<HTMLElement>('[data-resend]')?.addEventListener('click', () => {
    const nueva = reenviarNotificacion(notificacion.id);
    if (!nueva) return;
    toast('Reenvío creado y enviado');
    openNotificationDrawer(nueva.id);
  });
}
