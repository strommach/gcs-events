import { state } from '../store';
import { icon, pageHead } from '../ui';

export function renderGuest(): string {
  return `<div class="guest-page">
    <div class="guest-card">
      <div class="guest-mark">${icon('shield', 30)}</div>
      <p class="guest-kicker">Vista de Invitado</p>
      <h1>El acceso interno no está disponible</h1>
      <p class="guest-lead">El rol Invitado solo puede usar el formulario público de un evento. No ve listas, presupuestos, tareas ni datos de otros asistentes.</p>
      <div class="guest-actions">
        <a class="btn btn-primary btn-lg" href="#/publico/EVT-1042">${icon('external', 16)} Abrir formulario público</a>
      </div>
      <div class="guest-note">${icon('info', 15)} <span>Para recorrer la consola interna, cambia <strong>Vista</strong> a Administrador, Organizador o Miembro de equipo en la barra superior.</span></div>
    </div>
    <div class="guest-context">
      <h2>Qué ve el invitado</h2>
      <ul>
        <li>${icon('check', 14)} Formulario de registro del evento publicado.</li>
        <li>${icon('check', 14)} Confirmación con código de acceso y QR.</li>
        <li>${icon('check', 14)} Aviso de lista de espera si el aforo está lleno.</li>
        <li>${icon('x', 14)} Listas de asistentes o datos de otras personas.</li>
        <li>${icon('x', 14)} Cualquier página interna o catálogo.</li>
      </ul>
    </div>
  </div>`;
}

export function renderRestricted(section: string): string {
  return `
    ${pageHead('Acceso restringido', `Tu rol actual (${state.role}) no puede abrir esta sección.`)}
    <div class="panel restricted-panel">
      <div class="restricted-mark">${icon('lock', 26)}</div>
      <h2>Esta vista no está disponible para tu rol</h2>
      <p>En Mendix el menú oculta la opción y las reglas XPath bloquean los datos. Cambia <strong>Vista</strong> en la barra superior para revisar la sección con otro rol.</p>
      <div class="restricted-actions">
        <a class="btn btn-primary" href="#/inicio">Volver al inicio</a>
        <a class="btn btn-secondary" href="#/eventos">Ver eventos</a>
      </div>
      <p class="restricted-hint">${icon('info', 13)} Sección solicitada: <code>${section}</code></p>
    </div>
  `;
}

export function renderNotFound(): string {
  return `
    ${pageHead('Página no encontrada', 'La ruta solicitada no existe en este prototipo.')}
    <div class="panel restricted-panel">
      <div class="restricted-mark">${icon('search', 26)}</div>
      <h2>No encontramos esa página</h2>
      <p>Revisa el enlace o vuelve al inicio para seguir explorando la referencia de GCSEvents.</p>
      <div class="restricted-actions"><a class="btn btn-primary" href="#/inicio">Ir al inicio</a><a class="btn btn-secondary" href="#/eventos">Ver eventos</a></div>
    </div>
  `;
}
