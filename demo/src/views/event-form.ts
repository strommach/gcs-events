import {
  crearEvento,
  currentUser,
  getCliente,
  getEvento,
  getRegion,
  puedeEditar,
  state,
  updateEvento,
} from '../store';
import type { Evento, Modality, Note } from '../types';
import {
  emptyState,
  esc,
  eventChip,
  fmtDate,
  icon,
  normalize,
  pageHead,
  toast,
} from '../ui';

const TIPOS: Evento['tipo'][] = ['Conferencia', 'Capacitación', 'Webinar', 'Reunión ejecutiva'];
const MODALIDADES: Modality[] = ['Presencial', 'Virtual', 'Híbrido'];

function inputValue(value?: string): string {
  if (!value) return '';
  return value.length > 16 ? value.slice(0, 16) : value;
}

export function renderEventoForm(id?: string): string {
  const evento = id ? getEvento(id) : undefined;
  if (id && !evento) {
    return `${pageHead('Evento no encontrado', 'El folio que intentas editar no existe.')}<div class="panel">${emptyState('No encontramos el evento', 'Vuelve a la lista y elige un evento válido.', '<a class="btn btn-secondary" href="#/eventos">Volver a eventos</a>')}</div>`;
  }
  if (evento && !puedeEditar(evento)) {
    return `${pageHead('Acceso restringido', 'No tienes permiso para editar este evento.')}<div class="panel">${emptyState('Este evento no es editable para tu rol', 'Solo el organizador responsable o un administrador pueden modificarlo.', '<a class="btn btn-secondary" href="#/eventos">Volver a eventos</a>')}</div>`;
  }

  const user = currentUser();
  const organizadorId =
    evento?.organizadorId ?? (state.role === 'Organizador' ? user?.id : 'u-mariana') ?? 'u-mariana';
  const regionId = evento?.regionId ?? 'r-cdmx';
  const zona = evento?.zona ?? getRegion(regionId)?.zona ?? 'America/Mexico_City';
  const clientes = [...state.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const organizadores = state.usuarios.filter((usuario) => ['Organizador', 'Administrador'].includes(usuario.rol));
  const isEdit = Boolean(evento);
  const publicado = evento && ['Publicado', 'En curso'].includes(evento.estado);

  return `
    <a class="back-link" href="${evento ? `#/eventos/${evento.id}` : '#/eventos'}">${icon('arrow-left', 15)} ${evento ? 'Volver al evento' : 'Todos los eventos'}</a>
    ${pageHead(
      isEdit ? 'Editar evento' : 'Crear evento',
      isEdit
        ? 'Ajusta los datos generales. Los cambios conservan registros, tareas e historial.'
        : 'Captura los datos base. El evento se guarda como borrador hasta que lo publiques.',
      evento ? eventChip(evento.estado) : '<span class="chip chip-neutral">Se guarda como Borrador</span>',
    )}

    <div class="form-layout">
      <form id="event-form" class="form-main" novalidate>
        <div id="form-errors" class="callout callout-danger form-errors" hidden>${icon('alert', 17)}<div><strong>Revisa los campos marcados</strong><ul id="form-error-list"></ul></div></div>

        <section class="form-section">
          <div class="form-section-head">
            <span class="form-step">01</span>
            <div><h2>Información general</h2><p>Qué es el evento y cómo se presenta al asistente.</p></div>
          </div>
          <div class="form-grid">
            <label class="field span-2" data-field="nombre">
              <span class="field-label">Nombre del evento <em>*</em></span>
              <input class="input input-lg" name="nombre" required maxlength="120" placeholder="Ej. Encuentro de Líderes GCS 2027" value="${esc(evento?.nombre ?? '')}" />
              <span class="field-hint">Se muestra en el enlace público y en los correos.</span>
            </label>
            <label class="field span-2" data-field="descripcion">
              <span class="field-label">Descripción</span>
              <textarea class="textarea" name="descripcion" rows="4" placeholder="Describe el objetivo, la audiencia y lo que incluye el evento.">${esc(evento?.descripcion ?? '')}</textarea>
              <span class="field-hint">Máximo 500 caracteres. Aparece en el formulario público.</span>
            </label>
            <label class="field" data-field="tipo">
              <span class="field-label">Tipo de evento <em>*</em></span>
              <select class="select" name="tipo">
                ${TIPOS.map((tipo) => `<option ${evento?.tipo === tipo ? 'selected' : ''}>${tipo}</option>`).join('')}
              </select>
            </label>
            <div class="field" data-field="modalidad">
              <span class="field-label">Modalidad <em>*</em></span>
              <div class="segmented">
                ${MODALIDADES.map(
                  (modalidad) => `<label class="segment-radio">
                    <input type="radio" name="modalidad" value="${modalidad}" ${(evento?.modalidad ?? 'Presencial') === modalidad ? 'checked' : ''} />
                    <span>${modalidad}</span>
                  </label>`,
                ).join('')}
              </div>
              <span class="field-hint" id="modalidad-hint">La ubicación es obligatoria para eventos presenciales o híbridos.</span>
            </div>
          </div>
        </section>

        <section class="form-section">
          <div class="form-section-head">
            <span class="form-step">02</span>
            <div><h2>Fechas y ubicación</h2><p>La zona horaria se propone desde la región y puede ajustarse.</p></div>
          </div>
          <div class="form-grid">
            <label class="field" data-field="inicio">
              <span class="field-label">Fecha y hora de inicio <em>*</em></span>
              <input class="input" type="datetime-local" name="inicio" value="${inputValue(evento?.inicio)}" />
            </label>
            <label class="field" data-field="fin">
              <span class="field-label">Fecha y hora de fin <em>*</em></span>
              <input class="input" type="datetime-local" name="fin" value="${inputValue(evento?.fin)}" />
              <span class="field-hint">Debe ser posterior al inicio.</span>
            </label>
            <label class="field" data-field="region">
              <span class="field-label">Región <em>*</em></span>
              <select class="select" name="region" id="region-select">
                ${state.regiones
                  .map((region) => `<option value="${region.id}" ${region.id === regionId ? 'selected' : ''}>${region.nombre} — ${region.ciudades.split(',')[0]}</option>`)
                  .join('')}
              </select>
            </label>
            <label class="field" data-field="zona">
              <span class="field-label">Zona horaria <em>*</em></span>
              <input class="input" name="zona" id="zona-input" value="${esc(zona)}" />
              <span class="field-hint" id="zona-hint">Propuesta desde la región seleccionada.</span>
            </label>
            <label class="field span-2" data-field="ubicacion">
              <span class="field-label">Ubicación <em id="ubicacion-required">*</em></span>
              <input class="input" name="ubicacion" placeholder="Recinto, salón y ciudad" value="${esc(evento?.ubicacion ?? '')}" />
              <span class="field-hint">Obligatoria para modalidad presencial o híbrida. El solape se valida por ubicación escrita.</span>
            </label>
            <label class="field span-2" data-field="enlaceVirtual">
              <span class="field-label">Enlace virtual <em id="enlace-required">*</em></span>
              <input class="input" name="enlaceVirtual" type="url" placeholder="https://" value="${esc(evento?.enlaceVirtual ?? '')}" />
              <span class="field-hint">Obligatorio para modalidad virtual. Se comparte en la confirmación y los recordatorios.</span>
            </label>
          </div>
        </section>

        <section class="form-section">
          <div class="form-section-head">
            <span class="form-step">03</span>
            <div><h2>Capacidad y operación</h2><p>El aforo y el presupuesto se validan en el dominio, no solo en el formulario.</p></div>
          </div>
          <div class="form-grid">
            <label class="field" data-field="aforo">
              <span class="field-label">Aforo máximo <em>*</em></span>
              <div class="input-suffix"><input class="input" type="number" name="aforo" min="1" step="1" value="${evento?.aforo ?? 50}" /><span>personas</span></div>
              <span class="field-hint">Debe ser mayor que cero. Las plazas se calculan con los registros activos.</span>
            </label>
            <label class="field" data-field="presupuesto">
              <span class="field-label">Presupuesto</span>
              <div class="input-suffix"><span>$</span><input class="input" type="number" name="presupuesto" min="0" step="100" value="${evento?.presupuesto ?? 0}" /><span>MXN</span></div>
              <span class="field-hint">Informativo. No puede ser negativo.</span>
            </label>
            <label class="field" data-field="cliente">
              <span class="field-label">Cliente <em>*</em></span>
              <select class="select" name="cliente">
                ${clientes.map((cliente) => `<option value="${cliente.id}" ${evento?.clienteId === cliente.id ? 'selected' : ''}>${cliente.nombre}</option>`).join('')}
              </select>
            </label>
            <label class="field" data-field="organizador">
              <span class="field-label">Organizador responsable <em>*</em></span>
              <select class="select" name="organizador" ${state.role === 'Organizador' ? 'disabled' : ''}>
                ${organizadores
                  .map((organizador) => `<option value="${organizador.id}" ${organizador.id === organizadorId ? 'selected' : ''}>${organizador.nombre} — ${organizador.rol}</option>`)
                  .join('')}
              </select>
              <span class="field-hint">${state.role === 'Organizador' ? 'Un organizador siempre crea eventos a su nombre.' : 'Determina quién ve y administra el evento.'}</span>
            </label>
          </div>
        </section>

        ${
          publicado
            ? `<div class="form-section form-section-compact">
                <label class="checkbox-row">
                  <input type="checkbox" name="notificar" checked />
                  <span><strong>Notificar cambios a los asistentes</strong><em>Al guardar se encola un correo de tipo Cambio. Los cambios en Borrador no notifican.</em></span>
                </label>
              </div>`
            : ''
        }

        <div class="form-actions">
          <a class="btn btn-secondary" href="${evento ? `#/eventos/${evento.id}` : '#/eventos'}">Cancelar</a>
          <button type="submit" class="btn btn-primary" data-save>${icon('check', 15)} ${isEdit ? 'Guardar cambios' : 'Guardar borrador'}</button>
        </div>
        <p class="form-footnote">${icon('lock', 13)} ${isEdit ? 'Los cambios de estado se realizan desde el detalle del evento.' : 'Al guardar no se publica ni se genera el enlace público.'}</p>
      </form>

      <aside class="form-side">
        <div class="preview-label">Vista previa del borrador</div>
        <div class="event-preview type-${normalize(evento?.tipo ?? 'Conferencia')}" id="event-preview">
          <div class="preview-top">
            <span class="preview-type" id="preview-type">Conferencia</span>
            <span class="chip chip-neutral">Borrador</span>
          </div>
          <h2 id="preview-name">${esc(evento?.nombre || 'Nombre del evento')}</h2>
          <p id="preview-date">${evento ? fmtDate(evento.inicio, 'medium') : 'Fecha por definir'}</p>
          <div class="preview-meta">
            <span id="preview-client">${getCliente(evento?.clienteId ?? 'c-altamira')?.nombre ?? 'Cliente'}</span>
            <span id="preview-modality">${evento?.modalidad ?? 'Presencial'}</span>
          </div>
          <div class="preview-occ"><span id="preview-aforo">${evento?.aforo ?? 50}</span> personas de aforo</div>
        </div>

        <section class="panel side-checklist">
          <h3>Listo para guardar</h3>
          <ul id="live-checks" class="check-list live-checks"></ul>
          <p class="hint">Publicar requiere además validar solapes de organizador y ubicación.</p>
        </section>

        <section class="panel side-note">
          <h3>Qué pasa después</h3>
          <ol class="side-steps">
            <li><span>1</span>Guardas el evento como borrador.</li>
            <li><span>2</span>Completas tareas y revisas el enlace.</li>
            <li><span>3</span>Publicas desde el detalle y se genera el token.</li>
          </ol>
          <p>${icon('info', 13)} El enlace público solo existe cuando el evento está publicado.</p>
        </section>
      </aside>
    </div>
  `;
}

function readForm(form: HTMLFormElement): Record<string, string> {
  const data = new FormData(form);
  const values = Object.fromEntries([...data.entries()].map(([key, value]) => [key, String(value)]));
  if (!values.organizador && state.role === 'Organizador') {
    values.organizador = currentUser()?.id ?? '';
  }
  return values;
}

function clearFieldErrors(form: HTMLFormElement): void {
  form.querySelectorAll('.field').forEach((field) => {
    field.classList.remove('is-invalid');
    field.querySelector('.field-error')?.remove();
  });
}

function markField(form: HTMLFormElement, name: string, message: string): void {
  const field = form.querySelector<HTMLElement>(`[data-field="${name}"]`);
  if (!field) return;
  field.classList.add('is-invalid');
  const error = document.createElement('p');
  error.className = 'field-error';
  error.textContent = message;
  field.appendChild(error);
}

function validate(values: Record<string, string>): Array<{ field: string; message: string }> {
  const errors: Array<{ field: string; message: string }> = [];
  if (!values.nombre?.trim()) errors.push({ field: 'nombre', message: 'El nombre es obligatorio.' });
  if (!values.tipo) errors.push({ field: 'tipo', message: 'Selecciona el tipo de evento.' });
  if (!values.modalidad) errors.push({ field: 'modalidad', message: 'Selecciona la modalidad.' });
  if (!values.inicio) errors.push({ field: 'inicio', message: 'La fecha de inicio es obligatoria.' });
  if (!values.fin) errors.push({ field: 'fin', message: 'La fecha de fin es obligatoria.' });
  if (values.inicio && values.fin && new Date(values.fin) <= new Date(values.inicio)) {
    errors.push({ field: 'fin', message: 'La fecha de fin debe ser posterior al inicio.' });
  }
  if (!values.region) errors.push({ field: 'region', message: 'Selecciona una región.' });
  if (!values.organizador) errors.push({ field: 'organizador', message: 'Selecciona un organizador.' });
  if (!values.aforo || Number(values.aforo) <= 0) errors.push({ field: 'aforo', message: 'El aforo debe ser mayor que cero.' });
  if (values.presupuesto !== '' && Number(values.presupuesto) < 0) errors.push({ field: 'presupuesto', message: 'El presupuesto no puede ser negativo.' });
  if (values.modalidad === 'Virtual' && !values.enlaceVirtual?.trim()) {
    errors.push({ field: 'enlaceVirtual', message: 'La modalidad virtual exige un enlace.' });
  }
  if (values.modalidad !== 'Virtual' && !values.ubicacion?.trim()) {
    errors.push({ field: 'ubicacion', message: 'La modalidad presencial o híbrida exige una ubicación.' });
  }
  return errors;
}

function updateChecks(form: HTMLFormElement): void {
  const values = readForm(form);
  const checks = [
    { ok: Boolean(values.nombre?.trim()), label: 'Nombre capturado' },
    {
      ok: Boolean(values.inicio && values.fin && new Date(values.fin) > new Date(values.inicio)),
      label: 'Fechas coherentes',
    },
    { ok: Number(values.aforo) > 0, label: 'Aforo mayor que cero' },
    {
      ok: values.modalidad === 'Virtual' ? Boolean(values.enlaceVirtual?.trim()) : Boolean(values.ubicacion?.trim()),
      label: values.modalidad === 'Virtual' ? 'Enlace virtual capturado' : 'Ubicación capturada',
    },
    { ok: Boolean(values.cliente), label: 'Cliente asignado' },
    { ok: Boolean(values.region), label: 'Región asignada' },
    { ok: Boolean(values.organizador), label: 'Organizador asignado' },
    { ok: Number(values.presupuesto) >= 0, label: 'Presupuesto válido' },
  ];
  const list = form.parentElement?.querySelector<HTMLElement>('#live-checks');
  if (list) {
    list.innerHTML = checks
      .map(
        (check) => `<li class="${check.ok ? 'is-ok' : 'is-pending'}"><span>${icon(check.ok ? 'check' : 'more', 12)}</span>${check.label}</li>`,
      )
      .join('');
  }
  const preview = form.parentElement?.querySelector<HTMLElement>('#event-preview');
  if (preview) preview.className = `event-preview type-${normalize(values.tipo || 'Conferencia')}`;
  const previewName = form.parentElement?.querySelector<HTMLElement>('#preview-name');
  if (previewName) previewName.textContent = values.nombre?.trim() || 'Nombre del evento';
  const previewDate = form.parentElement?.querySelector<HTMLElement>('#preview-date');
  if (previewDate) {
    previewDate.textContent = values.inicio
      ? `${fmtDate(values.inicio, 'medium')}${values.fin ? ` – ${fmtDate(values.fin, 'medium')}` : ''}`
      : 'Fecha por definir';
  }
  const previewType = form.parentElement?.querySelector<HTMLElement>('#preview-type');
  if (previewType) previewType.textContent = values.tipo || 'Conferencia';
  const previewAforo = form.parentElement?.querySelector<HTMLElement>('#preview-aforo');
  if (previewAforo) previewAforo.textContent = values.aforo || '0';
  const previewModality = form.parentElement?.querySelector<HTMLElement>('#preview-modality');
  if (previewModality) previewModality.textContent = values.modalidad || 'Presencial';
  const previewClient = form.parentElement?.querySelector<HTMLElement>('#preview-client');
  if (previewClient) previewClient.textContent = getCliente(values.cliente ?? '')?.nombre ?? 'Cliente';
}

function syncModality(form: HTMLFormElement): void {
  const values = readForm(form);
  const virtual = values.modalidad === 'Virtual';
  const ubicacionReq = form.querySelector<HTMLElement>('#ubicacion-required');
  const enlaceReq = form.querySelector<HTMLElement>('#enlace-required');
  const hint = form.querySelector<HTMLElement>('#modalidad-hint');
  if (ubicacionReq) ubicacionReq.style.visibility = virtual ? 'hidden' : 'visible';
  if (enlaceReq) enlaceReq.style.visibility = virtual ? 'visible' : 'hidden';
  if (hint) {
    hint.textContent = virtual
      ? 'La modalidad virtual exige un enlace de acceso.'
      : 'La ubicación es obligatoria para eventos presenciales o híbridos.';
  }
}

export function mountEventoForm(root: HTMLElement, id?: string): void {
  const form = root.querySelector<HTMLFormElement>('#event-form');
  if (!form) return;
  const evento = id ? getEvento(id) : undefined;
  const publicado = Boolean(evento && ['Publicado', 'En curso'].includes(evento.estado));
  const regionSelect = root.querySelector<HTMLSelectElement>('#region-select');
  const zonaInput = root.querySelector<HTMLInputElement>('#zona-input');

  regionSelect?.addEventListener('change', () => {
    const region = getRegion(regionSelect.value);
    if (region && zonaInput) {
      zonaInput.value = region.zona;
      const hint = root.querySelector<HTMLElement>('#zona-hint');
      if (hint) hint.textContent = `Propuesta desde ${region.nombre}; puedes cambiarla.`;
    }
  });

  form.querySelectorAll<HTMLInputElement>('input[name="modalidad"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      syncModality(form);
      updateChecks(form);
    });
  });
  form.addEventListener('input', () => updateChecks(form));
  syncModality(form);
  updateChecks(form);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = readForm(form);
    const errors = validate(values);
    clearFieldErrors(form);
    const summary = root.querySelector<HTMLElement>('#form-errors');
    const list = root.querySelector<HTMLElement>('#form-error-list');
    if (errors.length) {
      errors.forEach((error) => markField(form, error.field, error.message));
      if (summary && list) {
        summary.hidden = false;
        list.innerHTML = errors.map((error) => `<li>${esc(error.message)}</li>`).join('');
        summary.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    if (summary) summary.hidden = true;

    const organizadorId =
      state.role === 'Organizador' ? (currentUser()?.id ?? 'u-mariana') : values.organizador;

    const patch = {
      nombre: values.nombre.trim(),
      descripcion: values.descripcion?.trim() ?? '',
      tipo: values.tipo as Evento['tipo'],
      modalidad: values.modalidad as Modality,
      inicio: values.inicio,
      fin: values.fin,
      zona: values.zona,
      ubicacion: values.modalidad === 'Virtual' ? '' : values.ubicacion?.trim() ?? '',
      enlaceVirtual: values.modalidad === 'Virtual' || values.modalidad === 'Híbrido' ? values.enlaceVirtual?.trim() ?? '' : '',
      aforo: Number(values.aforo),
      presupuesto: Number(values.presupuesto || 0),
      clienteId: values.cliente,
      regionId: values.region,
      organizadorId,
    };

    if (evento) {
      updateEvento(evento.id, patch);
      if (publicado) {
        toast('Cambios guardados. Se encolará el aviso a los asistentes.');
      } else {
        toast('Cambios guardados');
      }
      window.location.hash = `/eventos/${evento.id}`;
    } else {
      const nuevo = crearEvento({
        ...patch,
        estado: 'Borrador',
        enlacePublico: '',
        registrados: 0,
        confirmados: 0,
        asistieron: 0,
        listaEspera: 0,
      });
      toast('Evento guardado como borrador');
      window.location.hash = `/eventos/${nuevo.id}`;
    }
  });
}

export const eventFormNotes: Note[] = [
  {
    title: 'Un formulario, dos modos',
    body: 'P_EventoEditar sirve para alta y edición. Al crear, el evento nace en Borrador; al editar, conserva estado, registros y notificaciones. La zona horaria se propone desde la región y queda editable.',
    refs: ['P_EventoEditar', 'Evento', 'Region.ZonaHorariaPorDefecto'],
  },
  {
    title: 'Validaciones de dominio',
    body: 'Las reglas de fechas, aforo, presupuesto, ubicación y enlace se repiten en MF_Evento_Guardar y en reglas before commit. El formulario solo da retroalimentación temprana; nunca es la única defensa.',
    refs: ['MF_Evento_Guardar', 'VAL_FechasEvento', 'VAL_CamposEvento'],
  },
  {
    title: 'Campos condicionales',
    body: 'Virtual exige EnlaceVirtual; Presencial e Híbrido exigen Ubicacion. La visibilidad y obligatoriedad del campo se controlan con nanoflows de página, pero el microflow vuelve a validar.',
    refs: ['ModalidadEvento', 'Nanoflow P_EventoEditar', 'MF_Evento_Guardar'],
  },
  {
    title: 'Notificar cambios publicados',
    body: 'Si el evento está Publicado o En curso, guardar cambios encola una Notificacion de tipo Cambio a los asistentes activos. En Borrador no se notifica.',
    refs: ['TipoNotificacion.Cambio', 'MF_Notificacion_Encolar'],
  },
  {
    title: 'Solape fuera de este formulario',
    body: 'El solape de organizador y ubicación se valida al publicar (GCSEVE-16), no al guardar el borrador. Así se puede preparar un evento sin bloquear la edición.',
    refs: ['MF_Evento_Publicar', 'Regla de solape'],
  },
];
