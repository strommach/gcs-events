import {
  getEvento,
  getRegistros,
  marcarAsistio,
  notify,
  visibleEventos,
} from '../store';
import type { Note, Registro } from '../types';
import {
  avatar,
  emptyState,
  esc,
  fmtDate,
  fmtTime,
  fold,
  icon,
  pageHead,
  pct,
  progress,
  regChip,
  toast,
} from '../ui';

let selectedId: string | null = null;
let query = '';
let mode: 'buscar' | 'qr' = 'buscar';

function checkinEvents() {
  return visibleEventos().filter((evento) => ['Publicado', 'En curso'].includes(evento.estado));
}

function ensureSelected(id?: string): void {
  if (id) {
    selectedId = id;
    return;
  }
  const eventos = checkinEvents();
  if (!selectedId || !eventos.some((evento) => evento.id === selectedId)) {
    selectedId = eventos.find((evento) => evento.estado === 'En curso')?.id ?? eventos[0]?.id ?? null;
  }
}

function matches(registro: Registro, value: string): boolean {
  if (!value) return true;
  const text = fold(value.trim());
  const asistente = registro.asistente;
  return fold(`${asistente.nombre} ${asistente.apellidos} ${asistente.email} ${registro.codigoQR}`).includes(text);
}

function stats(registros: Registro[]) {
  const esperados = registros.filter((registro) => ['Registrado', 'Confirmado', 'Asistió'].includes(registro.estado)).length;
  const acreditados = registros.filter((registro) => registro.estado === 'Asistió').length;
  const pendientes = Math.max(0, esperados - acreditados);
  return { esperados, acreditados, pendientes };
}

function resultRow(registro: Registro): string {
  const activo = ['Registrado', 'Confirmado'].includes(registro.estado);
  const asistio = registro.estado === 'Asistió';
  return `<li class="checkin-row ${asistio ? 'is-done' : ''}">
    ${avatar(`${registro.asistente.nombre} ${registro.asistente.apellidos}`, 'md')}
    <div class="checkin-copy">
      <strong>${esc(registro.asistente.nombre)} ${esc(registro.asistente.apellidos)}</strong>
      <span>${esc(registro.asistente.email)} · ${esc(registro.asistente.empresa)}</span>
      <span class="checkin-code">${icon('qr', 12)} ${esc(registro.codigoQR)}</span>
    </div>
    <div class="checkin-state">${regChip(registro.estado)}${asistio && registro.fechaCheckIn ? `<em>${fmtTime(registro.fechaCheckIn)} h</em>` : ''}</div>
    ${
      asistio
        ? `<span class="checkin-done">${icon('check-circle', 16)} Acreditado</span>`
        : activo
          ? `<button class="btn btn-primary btn-sm" data-credit="${registro.id}">${icon('check', 14)} Acreditar</button>`
          : `<span class="checkin-blocked">${icon('lock', 13)} No acreditable</span>`
    }
  </li>`;
}

function results(eventoId: string): string {
  const registros = getRegistros(eventoId);
  const filtered = registros.filter((registro) => matches(registro, query));
  const ordered = [...filtered].sort((a, b) => {
    const aDone = a.estado === 'Asistió' ? 1 : 0;
    const bDone = b.estado === 'Asistió' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return a.asistente.nombre.localeCompare(b.asistente.nombre);
  });
  const shown = ordered.slice(0, query ? 12 : 8);
  if (!shown.length) {
    return emptyState('Sin coincidencias', 'Busca por otro nombre, correo o código de registro.');
  }
  return `<ul class="checkin-list">${shown.map(resultRow).join('')}</ul>
    ${ordered.length > shown.length ? `<p class="list-note">Mostrando ${shown.length} de ${ordered.length} coincidencias. Afina la búsqueda para encontrar a alguien específico.</p>` : ''}`;
}

function recent(registros: Registro[]): string {
  const recientes = registros
    .filter((registro) => registro.checkIn && registro.fechaCheckIn)
    .sort((a, b) => (b.fechaCheckIn ?? '').localeCompare(a.fechaCheckIn ?? ''))
    .slice(0, 6);
  if (!recientes.length) {
    return `<p class="muted">Aún no hay acreditaciones. La actividad aparecerá aquí.</p>`;
  }
  return `<ul class="recent-list">
    ${recientes
      .map(
        (registro) => `<li>
          ${avatar(`${registro.asistente.nombre} ${registro.asistente.apellidos}`, 'sm')}
          <div><strong>${esc(registro.asistente.nombre)} ${esc(registro.asistente.apellidos)}</strong><span>${esc(registro.asistente.empresa)}</span></div>
          <em>${fmtTime(registro.fechaCheckIn ?? '')}</em>
        </li>`,
      )
      .join('')}
  </ul>`;
}

export function renderCheckin(id?: string): string {
  ensureSelected(id);
  const eventos = checkinEvents();
  const evento = selectedId ? getEvento(selectedId) : undefined;
  if (!evento) {
    return `${pageHead('Check-in', 'Acredita a los asistentes el día del evento.')}<div class="panel">${emptyState('No hay eventos disponibles', 'Necesitas al menos un evento publicado o en curso para abrir el check-in.', '<a class="btn btn-secondary" href="#/eventos">Volver a eventos</a>')}</div>`;
  }
  const registros = getRegistros(evento.id);
  const { esperados, acreditados, pendientes } = stats(registros);
  const porcentaje = pct(acreditados, esperados);
  const active = registros.filter((registro) => ['Registrado', 'Confirmado'].includes(registro.estado));

  return `
    ${pageHead(
      'Check-in',
      'Acredita asistentes por nombre, correo o código. El escaneo acelera la fila; el código manual es el respaldo.',
      `<label class="select-field">
        <span>Evento</span>
        <select id="checkin-event" aria-label="Seleccionar evento">
          ${eventos
            .map((item) => `<option value="${item.id}" ${item.id === evento.id ? 'selected' : ''}>${esc(item.nombre)} · ${fmtDate(item.inicio, 'short')}</option>`)
            .join('')}
        </select>
        ${icon('chevron-down', 14)}
      </label>
      <a class="btn btn-secondary" href="#/eventos/${evento.id}">${icon('events', 15)} Ver evento</a>`,
    )}

    <section class="checkin-hero type-${evento.tipo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}">
      <div class="checkin-hero-main">
        <div class="checkin-flags">
          <span class="chip chip-neutral">${icon('calendar', 12)} ${fmtDate(evento.inicio, 'long')}</span>
          <span class="chip st-en-curso">${icon('clock', 12)} ${evento.estado === 'En curso' ? 'En curso' : 'Abierto'}</span>
          <span class="chip chip-neutral">${evento.modalidad}</span>
        </div>
        <h2>${esc(evento.nombre)}</h2>
        <p>${evento.ubicacion ? esc(evento.ubicacion) : 'Evento en línea'} · ${evento.zona}</p>
      </div>
      <div class="checkin-progress">
        <div class="checkin-progress-copy"><strong>${acreditados}</strong><span>de ${esperados} acreditados</span></div>
        ${progress(acreditados, esperados, porcentaje >= 80 ? 'green' : 'amber')}
        <em>${porcentaje}% completado · ${pendientes} por acreditar</em>
      </div>
    </section>

    <section class="kpi-band checkin-kpis">
      <div class="kpi"><span class="kpi-label">Esperados</span><strong class="kpi-value">${esperados}</strong><span class="kpi-foot">Registrados y confirmados</span></div>
      <div class="kpi"><span class="kpi-label">Acreditados</span><strong class="kpi-value">${acreditados}</strong><span class="kpi-foot">${porcentaje}% de avance</span></div>
      <div class="kpi ${pendientes ? 'kpi-alert' : ''}"><span class="kpi-label">Pendientes</span><strong class="kpi-value">${pendientes}</strong><span class="kpi-foot">Aún sin check-in</span></div>
      <div class="kpi"><span class="kpi-label">Lista de espera</span><strong class="kpi-value">${evento.listaEspera}</strong><span class="kpi-foot">No acreditables</span></div>
    </section>

    <div class="checkin-layout">
      <section class="panel checkin-panel">
        <div class="checkin-mode">
          <div class="segmented" role="tablist">
            <button class="segment ${mode === 'buscar' ? 'is-active' : ''}" data-checkin-mode="buscar" role="tab" aria-selected="${mode === 'buscar'}">${icon('search', 15)} Buscar persona</button>
            <button class="segment ${mode === 'qr' ? 'is-active' : ''}" data-checkin-mode="qr" role="tab" aria-selected="${mode === 'qr'}">${icon('qr', 15)} Escanear QR</button>
          </div>
          <span class="checkin-time">${icon('clock', 14)} Fila en vivo</span>
        </div>

        ${
          mode === 'buscar'
            ? `<div class="checkin-search">
                <label class="search-field search-lg">${icon('search', 18)}<input id="checkin-query" type="search" placeholder="Nombre, correo o código de registro" value="${esc(query)}" autofocus aria-label="Buscar asistente" />${query ? `<button class="clear-search" data-clear-search aria-label="Limpiar búsqueda">${icon('x', 14)}</button>` : ''}</label>
                <p class="search-hint">${icon('info', 13)} Prueba con “Treviño”, un correo o un código GCS-1041.</p>
              </div>
              <div id="checkin-results">${results(evento.id)}</div>
              <div class="checkin-tools">
                <button class="btn btn-ghost btn-sm" data-focus-search>${icon('search', 14)} Enfocar búsqueda</button>
                <button class="btn btn-ghost btn-sm" data-simulate-scan>${icon('qr', 14)} Simular lectura de QR</button>
                <span class="toolbar-spacer"></span>
                <span class="muted">${active.length} personas por acreditar</span>
              </div>`
            : `<div class="scan-panel">
                <div class="scan-frame">
                  <span class="scan-corner c1"></span><span class="scan-corner c2"></span><span class="scan-corner c3"></span><span class="scan-corner c4"></span>
                  <div class="scan-line"></div>
                  ${icon('qr', 46)}
                  <p>Coloca el código QR dentro del marco</p>
                </div>
                <p class="scan-note">${icon('info', 14)} La cámara no está disponible en este prototipo. En Mendix, el escaneo depende del widget elegido; el ingreso manual del código es obligatorio.</p>
                <div class="manual-code">
                  <label class="field"><span class="field-label">Código de registro</span><input class="input" id="manual-code" placeholder="GCS-1041-0001" /></label>
                  <button class="btn btn-primary" data-manual-code>${icon('search', 15)} Buscar código</button>
                </div>
                <button class="btn btn-secondary btn-block" data-simulate-scan>${icon('spark', 15)} Simular lectura de un código válido</button>
              </div>`
        }
      </section>

      <aside class="stack">
        <section class="panel">
          <div class="section-head"><div><h2>Últimos check-ins</h2><p>Actividad más reciente del evento</p></div></div>
          ${recent(registros)}
        </section>
        <section class="panel">
          <div class="section-head"><div><h2>Resumen operativo</h2><p>Para el equipo en el acceso</p></div></div>
          <div class="checkin-ops">
            <div><span>Registrados</span><strong>${registros.filter((registro) => registro.estado === 'Registrado').length}</strong></div>
            <div><span>Confirmados</span><strong>${registros.filter((registro) => registro.estado === 'Confirmado').length}</strong></div>
            <div><span>Acreditados</span><strong>${acreditados}</strong></div>
            <div><span>No acreditables</span><strong>${registros.filter((registro) => ['Lista de espera', 'Cancelado', 'No asistió'].includes(registro.estado)).length}</strong></div>
          </div>
          <div class="callout callout-info">${icon('info', 15)}<div><p>Solo se acredita a registros en estado Registrado o Confirmado. Un registro ya acreditado muestra la hora y no se duplica.</p></div></div>
        </section>
        <section class="panel">
          <div class="section-head"><div><h2>Cómo continuar</h2></div></div>
          <ol class="side-steps">
            <li><span>1</span>Busca a la persona o escanea el QR.</li>
            <li><span>2</span>Confirma su identidad y acredita.</li>
            <li><span>3</span>Al cierre, marca No asistió desde el evento.</li>
          </ol>
          <a class="btn btn-secondary btn-block btn-sm" href="#/eventos/${evento.id}" data-detail-tab-link>${icon('events', 14)} Volver al evento</a>
        </section>
      </aside>
    </div>
  `;
}

function paintResults(root: HTMLElement, eventoId: string): void {
  const container = root.querySelector<HTMLElement>('#checkin-results');
  if (container) container.innerHTML = results(eventoId);
  bindCredit(root, eventoId);
}

function bindCredit(root: HTMLElement, eventoId: string): void {
  root.querySelectorAll<HTMLElement>('[data-credit]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.credit;
      if (!id) return;
      query = '';
      const registro = marcarAsistio(id);
      if (registro) {
        toast(`${registro.asistente.nombre} acreditado a las ${fmtTime(registro.fechaCheckIn ?? '')}`);
        paintResults(root, eventoId);
      }
    });
  });
}

export function mountCheckin(root: HTMLElement): void {
  ensureSelected();
  const evento = selectedId ? getEvento(selectedId) : undefined;
  if (!evento) return;

  root.querySelector<HTMLSelectElement>('#checkin-event')?.addEventListener('change', (event) => {
    selectedId = (event.target as HTMLSelectElement).value;
    query = '';
    mode = 'buscar';
    notify();
  });

  root.querySelectorAll<HTMLElement>('[data-checkin-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      mode = (button.dataset.checkinMode as 'buscar' | 'qr') ?? 'buscar';
      notify();
    });
  });

  root.querySelector<HTMLInputElement>('#checkin-query')?.addEventListener('input', (event) => {
    query = (event.target as HTMLInputElement).value;
    paintResults(root, evento.id);
  });

  root.querySelectorAll<HTMLElement>('[data-clear-search]').forEach((button) => {
    button.addEventListener('click', () => {
      query = '';
      const input = root.querySelector<HTMLInputElement>('#checkin-query');
      if (input) {
        input.value = '';
        input.focus();
      }
      paintResults(root, evento.id);
    });
  });

  root.querySelector<HTMLElement>('[data-simulate-scan]')?.addEventListener('click', () => {
    const pending = getRegistros(evento.id).find((registro) =>
      ['Registrado', 'Confirmado'].includes(registro.estado),
    );
    if (!pending) {
      toast('No quedan registros por acreditar', 'info');
      return;
    }
    mode = 'buscar';
    query = pending.codigoQR;
    notify();
    toast(`Código leído: ${pending.codigoQR}`, 'info');
  });

  root.querySelector<HTMLElement>('[data-focus-search]')?.addEventListener('click', () => {
    root.querySelector<HTMLInputElement>('#checkin-query')?.focus();
  });

  root.querySelector<HTMLElement>('[data-manual-code]')?.addEventListener('click', () => {
    const input = root.querySelector<HTMLInputElement>('#manual-code');
    if (!input) return;
    query = input.value;
    mode = 'buscar';
    notify();
  });

  root.querySelector<HTMLInputElement>('#manual-code')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const target = event.target as HTMLInputElement;
      query = target.value;
      mode = 'buscar';
      notify();
    }
  });

  bindCredit(root, evento.id);
}

export const checkinNotes: Note[] = [
  {
    title: 'Pantalla operativa del día',
    body: 'P_CheckIn carga un evento publicado o en curso y busca por nombre, correo o código. La misma pantalla sirve en laptop y tableta; el foco inicial va a la búsqueda para reducir pasos.',
    refs: ['P_CheckIn', 'DS_RegistrosEvento', 'Registro'],
  },
  {
    title: 'Acreditación idempotente',
    body: 'MF_Registro_CheckIn solo acepta estados Registrado o Confirmado, cambia a Asistió, guarda FechaCheckIn y actualiza KPIs. Si ya existe check-in, muestra la hora y no duplica la acción.',
    refs: ['MF_Registro_CheckIn', 'EstadoRegistro', 'FechaCheckIn'],
  },
  {
    title: 'QR y respaldo manual',
    body: 'Cada registro activo tiene un CodigoQR único. El escaneo desde cámara es deseable, pero el MVP obliga a poder dictar el código cuando el widget no está disponible.',
    refs: ['CodigoQR', 'Widget QR', 'GCSEVE-24'],
  },
  {
    title: 'Permisos de la pantalla',
    body: 'Solo Administrador y Organizador acceden al check-in. El organizador solo puede operar sus eventos; la validación se repite en el microflow y en la regla XPath.',
    refs: ['XPath Registro', 'UserRole', 'MF_Registro_CheckIn'],
  },
];
