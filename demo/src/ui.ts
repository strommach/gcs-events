import type {
  Evento,
  EventStatus,
  EventType,
  Notificacion,
  Note,
  Priority,
  RegistrationStatus,
  SendStatus,
  Tarea,
  TaskStatus,
} from './types';

const ICONS: Record<string, string> = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  events: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 9h18"/><path d="m9 15 2 2 4-4"/>',
  tasks: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 2v4M16 2v4"/><path d="m8.5 12 1.6 1.6L14 10M8.5 17.5h7"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  building: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M2 21h20"/><path d="M8 8h3M8 12h3M8 16h3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 18h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v3M14 21h3M21 21h.01"/>',
  'arrow-left': '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
  filter: '<path d="M4 5h16l-6 8v6l-4 2v-8L4 5Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10 21h4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  kanban: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  template: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  spark: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  pins: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  import: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
};

export function icon(name: string, size = 18, cls = ''): string {
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ICONS.spark}</svg>`;
}

export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ñ/g, 'n')
    .replace(/\s+/g, '-');
}

export function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function parseISO(value: string): Date {
  return new Date(value.length <= 10 ? `${value}T12:00:00` : value);
}

export function fmtDate(value: string, style: 'long' | 'medium' | 'short' = 'long'): string {
  const date = parseISO(value);
  const opts: Intl.DateTimeFormatOptions =
    style === 'long'
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : style === 'medium'
        ? { day: '2-digit', month: 'short', year: 'numeric' }
        : { day: '2-digit', month: '2-digit', year: 'numeric' };
  return new Intl.DateTimeFormat('es-MX', opts).format(date);
}

export function fmtMonthYear(value: Date): string {
  return new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' }).format(value);
}

export function fmtMonth(value: Date): string {
  return new Intl.DateTimeFormat('es-MX', { month: 'short' }).format(value).replace('.', '');
}

export function fmtDay(value: string): string {
  return new Intl.DateTimeFormat('es-MX', { day: '2-digit' }).format(parseISO(value));
}

export function fmtTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false }).format(parseISO(value));
}

export function fmtDateTime(value: string): string {
  return `${fmtDate(value, 'short')} · ${fmtTime(value)}`;
}

export function fmtRange(startISO: string, endISO: string): string {
  const start = parseISO(startISO);
  const end = parseISO(endISO);
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) return `${fmtDate(startISO, 'long')} · ${fmtTime(startISO)}–${fmtTime(endISO)}`;
  return `${fmtDate(startISO, 'medium')} ${fmtTime(startISO)} – ${fmtDate(endISO, 'medium')} ${fmtTime(endISO)}`;
}

export function money(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(value);
}

export function number(value: number): string {
  return new Intl.NumberFormat('es-MX').format(value);
}

export function pct(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const AVATAR_COLORS = ['#0c6b57', '#2d5b8e', '#a9662f', '#6b4a6e', '#3b6352', '#7a4b32'];

export function avatarColor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function avatar(name: string, size: 'sm' | 'md' | 'lg' = 'md', color?: string): string {
  const cls = size === 'sm' ? 'avatar avatar-sm' : size === 'lg' ? 'avatar avatar-lg' : 'avatar';
  return `<span class="${cls}" style="--av-color:${color ?? avatarColor(name)}" title="${esc(name)}">${esc(initials(name))}</span>`;
}

export function statusClass(value: string): string {
  return `st-${normalize(value)}`;
}

export function eventChip(estado: EventStatus): string {
  return `<span class="chip ${statusClass(estado)}"><span class="chip-dot"></span>${esc(estado)}</span>`;
}

export function regChip(estado: RegistrationStatus): string {
  return `<span class="chip ${statusClass(estado)}">${esc(estado)}</span>`;
}

export function taskChip(estado: TaskStatus): string {
  return `<span class="chip ${statusClass(estado)}">${esc(estado)}</span>`;
}

export function priorityChip(prioridad: Priority): string {
  return `<span class="priority priority-${normalize(prioridad)}"><span class="priority-dot"></span>${esc(prioridad)}</span>`;
}

export function sendChip(estado: SendStatus): string {
  return `<span class="chip ${statusClass(estado)}"><span class="chip-dot"></span>${esc(estado)}</span>`;
}

export function typeDot(tipo: EventType): string {
  return `<span class="type-dot type-${normalize(tipo)}" title="${esc(tipo)}"></span>`;
}

export function typePill(tipo: EventType): string {
  return `<span class="type-pill type-${normalize(tipo)}">${esc(tipo)}</span>`;
}

export function ocupacion(evento: Evento): number {
  return evento.registrados + evento.confirmados + evento.asistieron;
}

export function plazas(evento: Evento): number {
  return Math.max(0, evento.aforo - ocupacion(evento));
}

export function progress(value: number, total: number, tone = 'green'): string {
  const width = Math.min(100, pct(value, total));
  return `<div class="progress progress-${tone}" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${width}%"></span></div>`;
}

export function occupancyArc(evento: Evento, size = 148): string {
  const total = evento.aforo;
  const used = ocupacion(evento);
  const percent = Math.min(100, pct(used, total));
  const radius = size / 2 - 11;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * percent) / 100;
  const tone = percent >= 100 ? 'full' : percent >= 80 ? 'high' : 'ok';
  return `<div class="occ-arc occ-${tone}" style="--size:${size}px">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" class="occ-track" fill="none" stroke-width="9"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" class="occ-value" fill="none" stroke-width="9" stroke-linecap="round"
        stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
        transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg>
    <div class="occ-label"><strong>${used}</strong><span>de ${total}</span><em>${percent}% ocupado</em></div>
  </div>`;
}

export function qrMarkup(code: string, size = 132): string {
  const cells = 21;
  const cell = size / cells;
  let seed = 0;
  for (const char of code) seed = (seed * 31 + char.charCodeAt(0)) % 2147483647;
  const isFinder = (row: number, col: number): boolean => {
    const zones = [
      [0, 0],
      [0, cells - 7],
      [cells - 7, 0],
    ];
    return zones.some(([r, c]) => row >= r && row < r + 7 && col >= c && col < c + 7);
  };
  const finderFill = (row: number, col: number): boolean => {
    for (const [r, c] of [
      [0, 0],
      [0, cells - 7],
      [cells - 7, 0],
    ]) {
      if (row >= r && row < r + 7 && col >= c && col < c + 7) {
        const rr = row - r;
        const cc = col - c;
        const edge = rr === 0 || rr === 6 || cc === 0 || cc === 6;
        const core = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4;
        return edge || core;
      }
    }
    return false;
  };
  let rects = '';
  for (let row = 0; row < cells; row += 1) {
    for (let col = 0; col < cells; col += 1) {
      let filled: boolean;
      if (isFinder(row, col)) {
        filled = finderFill(row, col);
      } else {
        seed = (seed * 1103515245 + 12345) % 2147483647;
        filled = seed % 3 !== 0 && !(row === 6 || col === 6);
      }
      if (filled) {
        rects += `<rect x="${(col * cell).toFixed(2)}" y="${(row * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" rx="0.6"/>`;
      }
    }
  }
  return `<svg class="qr-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Código QR ${esc(code)}">
    <rect width="${size}" height="${size}" fill="#fff"/>
    <g fill="#0F1F1C">${rects}</g>
  </svg>`;
}

export function fieldError(message?: string): string {
  return message ? `<p class="field-error">${esc(message)}</p>` : '';
}

export function emptyState(title: string, body: string, action = ''): string {
  return `<div class="empty">
    <div class="empty-mark">${icon('spark', 22)}</div>
    <h3>${esc(title)}</h3>
    <p>${esc(body)}</p>
    ${action}
  </div>`;
}

export function pageHead(title: string, subtitle: string, actions = ''): string {
  return `<header class="page-head">
    <div>
      <h1>${esc(title)}</h1>
      <p class="page-sub">${subtitle}</p>
    </div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ''}
  </header>`;
}

export function sectionHead(title: string, actions = '', sub = ''): string {
  return `<div class="section-head">
    <div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
    ${actions}
  </div>`;
}

export function notePanel(notes: Note[]): string {
  if (!notes.length) return '';
  return `<aside class="annotation-panel" aria-label="Notas de construcción">
    <div class="annotation-head">
      <div>
        <p class="annotation-eyebrow">Referencia Mendix</p>
        <h2>Notas de esta pantalla</h2>
      </div>
      <button class="icon-btn" data-toggle-annotations aria-label="Cerrar notas">${icon('x', 16)}</button>
    </div>
    <p class="annotation-intro">Qué debe existir en el modelo y en la lógica para que esta pantalla funcione.</p>
    <ol class="annotation-list">
      ${notes
        .map(
          (note) => `<li>
        <h3>${esc(note.title)}</h3>
        <p>${esc(note.body)}</p>
        <div class="annotation-refs">${note.refs.map((ref) => `<span>${esc(ref)}</span>`).join('')}</div>
      </li>`,
        )
        .join('')}
    </ol>
    <p class="annotation-foot">Los nombres siguen las convenciones del plan: <code>MF_</code> microflows, <code>SE_</code> scheduled events, <code>P_</code> páginas.</p>
  </aside>`;
}

export function openModal(content: {
  title: string;
  body: string;
  footer?: string;
  wide?: boolean;
  kicker?: string;
}): HTMLElement {
  const root = document.getElementById('overlay-root');
  if (!root) throw new Error('No overlay root');
  root.innerHTML = `<div class="modal-backdrop" data-modal-backdrop>
    <section class="modal ${content.wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header class="modal-head">
        <div>${content.kicker ? `<p class="modal-kicker">${esc(content.kicker)}</p>` : ''}<h2 id="modal-title">${esc(content.title)}</h2></div>
        <button class="icon-btn" type="button" data-close-modal aria-label="Cerrar">${icon('x', 18)}</button>
      </header>
      <div class="modal-body">${content.body}</div>
      ${content.footer ? `<footer class="modal-foot">${content.footer}</footer>` : ''}
    </section>
  </div>`;
  const backdrop = root.querySelector<HTMLElement>('[data-modal-backdrop]');
  backdrop?.addEventListener('click', (event) => {
    if (event.target === backdrop) closeModal();
  });
  root.querySelectorAll('[data-close-modal]').forEach((button) => {
    button.addEventListener('click', closeModal);
  });
  document.addEventListener('keydown', escClose);
  const focusTarget = root.querySelector<HTMLElement>('input, textarea, select, button:not([data-close-modal])');
  window.setTimeout(() => focusTarget?.focus(), 40);
  return root;
}

function escClose(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    closeModal();
    closeDrawer();
  }
}

export function closeModal(): void {
  const root = document.getElementById('overlay-root');
  if (root) root.innerHTML = '';
  document.removeEventListener('keydown', escClose);
}

export function openDrawer(content: string): void {
  const root = document.getElementById('drawer-root');
  if (!root) return;
  root.innerHTML = `<div class="drawer-backdrop" data-drawer-backdrop></div>
    <aside class="drawer" role="dialog" aria-modal="true">
      <button class="icon-btn drawer-close" data-close-drawer aria-label="Cerrar panel">${icon('x', 18)}</button>
      <div class="drawer-body">${content}</div>
    </aside>`;
  root.classList.add('is-open');
  const backdrop = root.querySelector<HTMLElement>('[data-drawer-backdrop]');
  backdrop?.addEventListener('click', closeDrawer);
  root.querySelectorAll('[data-close-drawer]').forEach((button) => {
    button.addEventListener('click', closeDrawer);
  });
  document.addEventListener('keydown', escClose);
}

export function closeDrawer(): void {
  const root = document.getElementById('drawer-root');
  if (!root) return;
  root.classList.remove('is-open');
  root.innerHTML = '';
}

export function toast(message: string, kind: 'success' | 'error' | 'info' = 'success'): void {
  const host = document.getElementById('toasts');
  if (!host) return;
  const item = document.createElement('div');
  item.className = `toast toast-${kind}`;
  item.setAttribute('role', 'status');
  item.innerHTML = `<span class="toast-icon">${icon(kind === 'error' ? 'alert' : kind === 'info' ? 'spark' : 'check', 16)}</span><span>${esc(message)}</span>`;
  host.appendChild(item);
  window.setTimeout(() => item.classList.add('is-leaving'), 3600);
  window.setTimeout(() => item.remove(), 4100);
}

export async function copyText(text: string, message = 'Enlace copiado al portapapeles'): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast(message);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    toast(message);
  }
}

export function downloadCSV(filename: string, rows: string[][]): void {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function notificationPreview(notificacion: Notificacion): string {
  return `<div class="mail-preview">
    <div class="mail-meta">
      <p><strong>Para</strong><span>${esc(notificacion.destinatarioNombre)} &lt;${esc(notificacion.destinatarioEmail)}&gt;</span></p>
      <p><strong>Asunto</strong><span>${esc(notificacion.asunto)}</span></p>
    </div>
    <div class="mail-body">${esc(notificacion.mensaje).replace(/\n/g, '<br>')}</div>
  </div>`;
}

export function tareaCardMeta(tarea: Tarea, eventoNombre: string): string {
  return `<div class="task-meta"><span>${esc(eventoNombre)}</span><span>${fmtDate(tarea.fechaLimite, 'short')}</span></div>`;
}
