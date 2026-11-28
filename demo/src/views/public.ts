import { HOY } from '../data';
import {
  agregarRegistro,
  getCliente,
  getEvento,
  getRegion,
  getRegistros,
  getUser,
  notify,
  publicScenario,
  setPublicScenario,
} from '../store';
import type { Evento, Registro } from '../types';
import {
  esc,
  fmtDay,
  fmtMonth,
  fmtRange,
  fmtTime,
  icon,
  normalize,
  ocupacion,
  plazas,
  progress,
  qrMarkup,
  toast,
} from '../ui';

type Mode = 'form' | 'success' | 'waitlist' | 'duplicate';

let mode: Mode = 'form';
let lastKey = '';
let success: { code: string; name: string; email: string; position: number } = {
  code: '',
  name: '',
  email: '',
  position: 0,
};

function brand(): string {
  return `<span class="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
      <rect width="40" height="40" rx="11" fill="#0C3B33"/>
      <path d="M28.6 15.2a9.2 9.2 0 1 0 .1 9.4" stroke="#F4EFE4" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M20.2 20h9.4" stroke="#F4EFE4" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="30.4" cy="10.2" r="3.1" fill="#E9B949"/>
    </svg>
  </span>`;
}

function resetIfNeeded(key: string): void {
  if (lastKey !== key) {
    lastKey = key;
    mode = 'form';
    success = { code: '', name: '', email: '', position: 0 };
  }
}

function publicHeader(): string {
  return `<header class="public-top">
    <a class="brand" href="#/publico/EVT-1042" aria-label="GCS Eventos">
      ${brand()}
      <span class="brand-copy"><strong>GCS</strong><span>Eventos</span></span>
    </a>
    <span class="public-top-label">Registro a un evento</span>
    <a class="public-internal" href="#/inicio">${icon('shield', 14)} Acceso del equipo</a>
  </header>`;
}

function eventStory(evento: Evento, full: boolean): string {
  const cliente = getCliente(evento.clienteId);
  const organizador = getUser(evento.organizadorId);
  const disponibles = plazas(evento);
  const usado = full ? evento.aforo : ocupacion(evento);
  return `<section class="public-story type-${normalize(evento.tipo)}">
    <div class="public-story-glow" aria-hidden="true"></div>
    <div class="public-story-inner">
      <div class="public-kicker">
        <span class="public-type">${esc(evento.tipo)}</span>
        <span class="public-modality">${icon(evento.modalidad === 'Virtual' ? 'video' : 'pins', 13)} ${evento.modalidad}</span>
      </div>
      <div class="public-date">
        <strong>${fmtDay(evento.inicio)}</strong>
        <div><span>${fmtMonth(new Date(evento.inicio))} ${new Date(evento.inicio).getFullYear()}</span><em>${fmtTime(evento.inicio)} h</em></div>
      </div>
      <h1>${esc(evento.nombre)}</h1>
      <p class="public-desc">${esc(evento.descripcion)}</p>
      <div class="public-facts">
        <div>${icon('calendar', 16)}<span><em>Fecha</em>${fmtRange(evento.inicio, evento.fin)}</span></div>
        <div>${icon(evento.modalidad === 'Virtual' ? 'video' : 'pins', 16)}<span><em>${evento.modalidad === 'Virtual' ? 'Acceso' : 'Lugar'}</em>${evento.modalidad === 'Virtual' ? 'Evento en línea' : esc(evento.ubicacion)}</span></div>
        <div>${icon('building', 16)}<span><em>Organiza</em>${esc(cliente?.nombre ?? 'GCS')} · ${esc(organizador?.nombre ?? 'Equipo GCS')}</span></div>
      </div>
      <div class="public-capacity">
        <div class="public-capacity-head">
          <span>${full ? 'Aforo completo' : `${disponibles} lugares disponibles`}</span>
          <em>${usado} de ${evento.aforo}</em>
        </div>
        ${progress(usado, evento.aforo, full ? 'red' : disponibles < 10 ? 'amber' : 'green')}
        ${full ? `<p>Al registrarte entrarás a la lista de espera. Te avisaremos si se libera un lugar.</p>` : ''}
      </div>
    </div>
    <div class="public-story-foot">
      <span>${icon('globe', 14)} ${getRegion(evento.regionId)?.nombre ?? 'Nacional'} · ${evento.zona}</span>
      <span>${icon('lock', 14)} Registro seguro, sin crear cuenta</span>
    </div>
  </section>`;
}

function formCard(full: boolean): string {
  return `<div class="public-card">
    <div class="public-card-head">
      <span class="form-eyebrow">${full ? 'Lista de espera' : 'Registro'}</span>
      <h2>${full ? 'Solicita un lugar' : 'Reserva tu lugar'}</h2>
      <p>${full ? 'El evento llegó a su aforo. Déjanos tus datos y te avisaremos si se libera un lugar.' : 'Completa tus datos. Toma menos de dos minutos y recibirás un código de acceso.'}</p>
    </div>
    <form id="public-form" class="public-form" novalidate>
      <div class="form-grid">
        <label class="field" data-pub="nombre">
          <span class="field-label">Nombre <em>*</em></span>
          <input class="input" name="nombre" autocomplete="given-name" required />
        </label>
        <label class="field" data-pub="apellidos">
          <span class="field-label">Apellidos <em>*</em></span>
          <input class="input" name="apellidos" autocomplete="family-name" required />
        </label>
        <label class="field span-2" data-pub="email">
          <span class="field-label">Correo electrónico <em>*</em></span>
          <input class="input" name="email" type="email" autocomplete="email" placeholder="tu@empresa.mx" required />
          <span class="field-hint">Aquí recibirás la confirmación y los recordatorios.</span>
        </label>
        <label class="field" data-pub="telefono">
          <span class="field-label">Teléfono</span>
          <input class="input" name="telefono" type="tel" autocomplete="tel" placeholder="+52 55 0000 0000" />
        </label>
        <label class="field" data-pub="empresa">
          <span class="field-label">Empresa</span>
          <input class="input" name="empresa" autocomplete="organization" />
        </label>
        <label class="field" data-pub="cargo">
          <span class="field-label">Cargo</span>
          <input class="input" name="cargo" autocomplete="organization-title" />
        </label>
        <label class="field" data-pub="pais">
          <span class="field-label">País</span>
          <select class="select" name="pais">
            ${['México', 'Colombia', 'Estados Unidos', 'Guatemala', 'Otro'].map((pais) => `<option>${pais}</option>`).join('')}
          </select>
        </label>
      </div>
      <p class="public-error" id="public-error" hidden></p>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${full ? 'Unirme a la lista de espera' : 'Confirmar mi registro'} ${icon('arrowRight', 16)}</button>
      <p class="public-privacy">${icon('lock', 13)} Usaremos tus datos solo para operar este evento. No compartimos tu información con terceros.</p>
    </form>
  </div>`;
}

function successCard(evento: Evento): string {
  return `<div class="public-card success-card">
    <div class="success-mark">${icon('check', 26)}</div>
    <p class="form-eyebrow">Registro confirmado</p>
    <h2>Tu lugar está reservado</h2>
    <p class="success-lead">Te esperamos, ${esc(success.name.split(' ')[0])}. Enviamos la confirmación a <strong>${esc(success.email)}</strong>.</p>
    <div class="code-panel">
      <div class="code-copy">
        <span>Tu código de acceso</span>
        <strong>${esc(success.code)}</strong>
        <p>Preséntalo en el acceso. También puedes mostrar el QR desde tu correo.</p>
      </div>
      <div class="code-qr">${qrMarkup(success.code, 128)}</div>
    </div>
    <div class="success-event">
      <div class="success-date"><strong>${fmtDay(evento.inicio)}</strong><span>${fmtMonth(new Date(evento.inicio))}</span></div>
      <div><strong>${esc(evento.nombre)}</strong><span>${fmtTime(evento.inicio)} h · ${evento.modalidad === 'Virtual' ? 'En línea' : esc(evento.ubicacion.split(',')[0] ?? '')}</span></div>
      <a class="btn btn-secondary btn-sm" href="#/publico/${evento.id}" data-reset-public>${icon('user', 14)} Otro registro</a>
    </div>
    <div class="success-next">
      <h3>Qué sigue</h3>
      <ul>
        <li>${icon('mail', 15)} Recibirás la confirmación por correo en minutos.</li>
        <li>${icon('bell', 15)} Te enviaremos un recordatorio 7 días y 24 horas antes.</li>
        <li>${icon('qr', 15)} Guarda tu código: lo necesitas para el check-in.</li>
      </ul>
    </div>
  </div>`;
}

function waitlistCard(evento: Evento): string {
  return `<div class="public-card success-card waitlist-card">
    <div class="success-mark is-amber">${icon('clock', 26)}</div>
    <p class="form-eyebrow">Lista de espera</p>
    <h2>Estás en la lista</h2>
    <p class="success-lead">El evento está completo. Te avisaremos a <strong>${esc(success.email)}</strong> si se libera un lugar.</p>
    <div class="waitlist-position">
      <span>Posición estimada</span>
      <strong>#${success.position}</strong>
      <em>La promoción es automática por orden de registro.</em>
    </div>
    <div class="success-event">
      <div class="success-date"><strong>${fmtDay(evento.inicio)}</strong><span>${fmtMonth(new Date(evento.inicio))}</span></div>
      <div><strong>${esc(evento.nombre)}</strong><span>${fmtTime(evento.inicio)} h · ${evento.modalidad === 'Virtual' ? 'En línea' : esc(evento.ubicacion.split(',')[0] ?? '')}</span></div>
      <a class="btn btn-secondary btn-sm" href="#/publico/${evento.id}" data-reset-public>${icon('user', 14)} Otro registro</a>
    </div>
    <p class="public-privacy">${icon('info', 13)} No necesitas hacer nada más. Si un lugar se libera, recibirás un nuevo correo con tu código.</p>
  </div>`;
}

function duplicateCard(registro: Registro, evento: Evento): string {
  return `<div class="public-card success-card duplicate-card">
    <div class="success-mark is-blue">${icon('info', 26)}</div>
    <p class="form-eyebrow">Ya estabas registrado</p>
    <h2>Tu registro ya existe</h2>
    <p class="success-lead">Encontramos un registro activo con ese correo. No creamos un duplicado.</p>
    <div class="code-panel">
      <div class="code-copy">
        <span>Código de acceso</span>
        <strong>${esc(registro.codigoQR)}</strong>
        <p>Usa este código el día del evento. Si necesitas cambiar tus datos, responde al correo de confirmación.</p>
      </div>
      <div class="code-qr">${qrMarkup(registro.codigoQR, 128)}</div>
    </div>
    <div class="success-event">
      <div class="success-date"><strong>${fmtDay(evento.inicio)}</strong><span>${fmtMonth(new Date(evento.inicio))}</span></div>
      <div><strong>${esc(evento.nombre)}</strong><span>${fmtTime(evento.inicio)} h · ${registro.estado}</span></div>
      <a class="btn btn-secondary btn-sm" href="#/publico/${evento.id}" data-reset-public>${icon('user', 14)} Otro registro</a>
    </div>
  </div>`;
}

function errorCard(title: string, message: string, hint = ''): string {
  return `<div class="public-card error-card">
    <div class="success-mark is-error">${icon('alert', 26)}</div>
    <p class="form-eyebrow">No disponible</p>
    <h2>${esc(title)}</h2>
    <p class="success-lead">${esc(message)}</p>
    ${hint ? `<div class="callout callout-warn">${icon('info', 16)}<div><p>${esc(hint)}</p></div></div>` : ''}
    <a class="btn btn-secondary btn-block" href="#/publico/EVT-1042">${icon('arrow-left', 15)} Volver al enlace de ejemplo</a>
    <p class="public-privacy">${icon('lock', 13)} Por seguridad no mostramos datos de otros registros ni detalles técnicos.</p>
  </div>`;
}

function assurance(evento: Evento): string {
  const organizador = getUser(evento.organizadorId);
  const cliente = getCliente(evento.clienteId);
  return `<aside class="public-assurance">
    <div class="assurance-block">
      <p class="form-eyebrow">Tu registro incluye</p>
      <ul>
        <li>${icon('mail', 14)} Confirmación por correo con tu código.</li>
        <li>${icon('qr', 14)} Acceso con QR o código manual el día del evento.</li>
        <li>${icon('bell', 14)} Recordatorios 7 días y 24 horas antes.</li>
      </ul>
    </div>
    <div class="assurance-contact">
      <span>${icon('user', 14)} ¿Tienes dudas?</span>
      <strong>${esc(organizador?.nombre ?? 'Equipo GCS')}</strong>
      <a href="mailto:${esc(organizador?.email ?? 'eventos@gcs.mx')}">${esc(organizador?.email ?? 'eventos@gcs.mx')}</a>
      <em>${esc(cliente?.nombre ?? 'GCS')} · Operación de eventos</em>
    </div>
  </aside>`;
}

function scenarioBar(): string {
  const scenarios: Array<{ id: typeof publicScenario; label: string }> = [
    { id: 'normal', label: 'Con plazas' },
    { id: 'lleno', label: 'Aforo lleno' },
    { id: 'duplicado', label: 'Correo duplicado' },
    { id: 'invalido', label: 'Enlace inválido' },
  ];
  return `<aside class="scenario-bar" aria-label="Escenarios de demostración">
    <div class="scenario-copy"><span>Demo</span><strong>Prueba los estados del registro</strong></div>
    <div class="scenario-options">
      ${scenarios.map((scenario) => `<button class="${publicScenario === scenario.id ? 'is-active' : ''}" data-scenario="${scenario.id}">${scenario.label}</button>`).join('')}
    </div>
    <span class="scenario-hint">Herramienta de referencia, no parte del producto</span>
  </aside>`;
}

function publicFooter(): string {
  return `<footer class="public-foot">
    <span>GCS Eventos · Registro operado por el equipo de GCS</span>
    <span>${icon('shield', 13)} Tus datos se usan solo para este evento</span>
  </footer>`;
}

export function renderPublico(id: string): string {
  const evento = getEvento(id);
  resetIfNeeded(`${id}:${publicScenario}`);
  const scenarioFull = publicScenario === 'lleno';

  let body = '';
  let invalid = false;
  if (publicScenario === 'invalido') {
    invalid = true;
    body = errorCard(
      'Este enlace no es válido',
      'El enlace que abriste no corresponde a un evento activo. Puede haber expirado o estar incompleto.',
      'Solicita al organizador un enlace actualizado. No compartas enlaces reenviados que no reconozcas.',
    );
  } else if (!evento) {
    invalid = true;
    body = errorCard(
      'No encontramos el evento',
      'El evento al que intentas registrarte no existe o ya no está disponible.',
      'Revisa el enlace que recibiste o contacta a la persona que te invitó.',
    );
  } else if (!['Publicado', 'En curso'].includes(evento.estado)) {
    invalid = true;
    const message =
      evento.estado === 'Cancelado'
        ? 'Este evento fue cancelado. No es posible registrarse.'
        : evento.estado === 'Finalizado'
          ? 'Este evento ya terminó. El registro está cerrado.'
          : 'Este evento aún no está abierto al público.';
    body = errorCard('El registro está cerrado', message, 'Si crees que es un error, contacta al organizador del evento.');
  } else if (mode === 'success') {
    body = successCard(evento);
  } else if (mode === 'waitlist') {
    body = waitlistCard(evento);
  } else if (mode === 'duplicate') {
    const registro =
      getRegistros(evento.id).find((item) => ['Registrado', 'Confirmado', 'Asistió'].includes(item.estado)) ??
      getRegistros(evento.id)[0];
    body = duplicateCard(registro, evento);
  } else {
    const full = scenarioFull || plazas(evento) <= 0;
    body = formCard(full);
  }

  const story =
    evento && !invalid
      ? eventStory(evento, scenarioFull || plazas(evento) <= 0)
      : `<section class="public-story public-story-generic">
          <div class="public-story-inner">
            <div class="public-kicker"><span class="public-type">GCS Eventos</span></div>
            <h1>Experiencias que se recuerdan.</h1>
            <p class="public-desc">Cada evento de GCS reúne a las personas correctas, con la logística resuelta y una operación impecable.</p>
            <div class="public-facts">
              <div>${icon('calendar', 16)}<span><em>Agenda</em>Eventos corporativos durante todo el año</span></div>
              <div>${icon('users', 16)}<span><em>Registro</em>Sin cuentas ni descargas</span></div>
              <div>${icon('shield', 16)}<span><em>Privacidad</em>Tus datos se usan solo para el evento</span></div>
            </div>
          </div>
          <div class="public-story-foot"><span>${icon('spark', 14)} GCS Eventos</span><span>${icon('lock', 14)} Registro seguro</span></div>
        </section>`;

  return `<div class="public-page" data-public-scenario="${publicScenario}">
    ${publicHeader()}
    <main class="public-main">
      ${story}
      <section class="public-form-col">
        ${body}
        ${evento && !invalid && mode === 'form' ? assurance(evento) : ''}
      </section>
    </main>
    ${publicFooter()}
    ${scenarioBar()}
  </div>`;
}

function setError(form: HTMLFormElement, message: string, field?: string): void {
  form.querySelectorAll('.field').forEach((element) => element.classList.remove('is-invalid'));
  const error = document.querySelector<HTMLElement>('#public-error');
  if (error) {
    error.hidden = false;
    error.textContent = message;
  }
  if (field) {
    const target = form.querySelector<HTMLElement>(`[data-pub="${field}"]`);
    target?.classList.add('is-invalid');
    (target?.querySelector('input') as HTMLInputElement | null)?.focus();
  }
}

export function mountPublico(root: HTMLElement, id: string): void {
  const form = root.querySelector<HTMLFormElement>('#public-form');
  const evento = getEvento(id);

  root.querySelectorAll<HTMLElement>('[data-scenario]').forEach((button) => {
    button.addEventListener('click', () => {
      setPublicScenario(button.dataset.scenario as typeof publicScenario);
    });
  });
  root.querySelectorAll<HTMLElement>('[data-reset-public]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      mode = 'form';
      notify();
    });
  });

  if (!form || !evento) return;
  form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      const wrapper = field.closest('.field');
      wrapper?.classList.remove('is-invalid');
      const error = document.querySelector<HTMLElement>('#public-error');
      if (error) error.hidden = true;
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const nombre = String(data.get('nombre') ?? '').trim();
    const apellidos = String(data.get('apellidos') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const telefono = String(data.get('telefono') ?? '').trim();
    const empresa = String(data.get('empresa') ?? '').trim();
    const cargo = String(data.get('cargo') ?? '').trim();
    const pais = String(data.get('pais') ?? 'México');

    if (!nombre) return setError(form, 'Escribe tu nombre para continuar.', 'nombre');
    if (!apellidos) return setError(form, 'Escribe tus apellidos para continuar.', 'apellidos');
    if (!email) return setError(form, 'El correo electrónico es obligatorio.', 'email');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError(form, 'Escribe un correo electrónico válido, por ejemplo nombre@empresa.mx.', 'email');
    }

    if (publicScenario === 'duplicado') {
      const existente = getRegistros(evento.id).find((item) => item.estado !== 'Cancelado');
      success = {
        code: existente?.codigoQR ?? 'GCS-1042-0001',
        name: existente?.asistente.nombre ?? nombre,
        email: email,
        position: 0,
      };
      mode = 'duplicate';
      notify();
      return;
    }

    const activos = getRegistros(evento.id).filter((item) =>
      ['Registrado', 'Confirmado', 'Asistió', 'Lista de espera'].includes(item.estado),
    );
    const duplicado = activos.find((item) => item.asistente.email.toLowerCase() === email.toLowerCase());
    if (duplicado) {
      success = { code: duplicado.codigoQR, name: duplicado.asistente.nombre, email, position: 0 };
      mode = 'duplicate';
      notify();
      return;
    }

    const full = publicScenario === 'lleno' || plazas(evento) <= 0;
    const total = getRegistros(evento.id).length;
    const code = `GCS-${evento.id.replace('EVT-', '')}-${String(total + 100).padStart(4, '0')}`;
    success = {
      code,
      name: `${nombre} ${apellidos}`,
      email,
      position: evento.listaEspera + 1,
    };
    mode = full ? 'waitlist' : 'success';

    agregarRegistro(
      evento.id,
      {
        id: `AS-PUB-${Date.now()}`,
        nombre,
        apellidos,
        email,
        telefono,
        empresa,
        cargo,
        pais,
        idioma: 'Español',
      },
      full ? 'Lista de espera' : 'Registrado',
    );
    toast(full ? 'Te agregamos a la lista de espera' : 'Registro confirmado', full ? 'info' : 'success');
  });

  if (evento.estado === 'En curso' && evento.inicio.slice(0, 10) === HOY) {
    const hint = root.querySelector<HTMLElement>('.public-card-head p');
    if (hint) hint.textContent = 'El evento está en curso. Si aún no te registras, pide apoyo en el acceso.';
  }
}
