import { HOY, initialState } from './data';
import type {
  AppState,
  Cliente,
  Evento,
  Notificacion,
  Plantilla,
  Region,
  Registro,
  Role,
  Tarea,
  TaskStatus,
} from './types';

export const state: AppState = initialState();

export type PublicScenario = 'normal' | 'lleno' | 'duplicado' | 'invalido';
export let publicScenario: PublicScenario = 'normal';

const listeners = new Set<() => void>();

export function subscribe(listener: () => void): void {
  listeners.add(listener);
}

export function notify(): void {
  listeners.forEach((listener) => listener());
}

export function currentUser() {
  if (state.role === 'Administrador') return state.usuarios.find((user) => user.id === 'u-angie')!;
  if (state.role === 'Organizador') return state.usuarios.find((user) => user.id === 'u-mariana')!;
  if (state.role === 'Miembro de equipo') return state.usuarios.find((user) => user.id === 'u-orlando')!;
  return undefined;
}

export function setRole(role: Role): void {
  state.role = role;
  notify();
}

export function toggleAnnotations(): void {
  state.annotations = !state.annotations;
  notify();
}

export function setPublicScenario(scenario: PublicScenario): void {
  publicScenario = scenario;
  notify();
}

export function getUser(id: string) {
  return state.usuarios.find((usuario) => usuario.id === id);
}

export function getCliente(id: string) {
  return state.clientes.find((cliente) => cliente.id === id);
}

export function getRegion(id: string) {
  return state.regiones.find((region) => region.id === id);
}

export function getEvento(id: string) {
  return state.eventos.find((evento) => evento.id === id);
}

export function getRegistros(eventoId: string): Registro[] {
  return state.registros.filter((registro) => registro.eventoId === eventoId);
}

export function getTareas(eventoId?: string): Tarea[] {
  return eventoId ? state.tareas.filter((tarea) => tarea.eventoId === eventoId) : state.tareas;
}

export function getNotificaciones(eventoId?: string): Notificacion[] {
  return eventoId
    ? state.notificaciones.filter((notificacion) => notificacion.eventoId === eventoId)
    : state.notificaciones;
}

export function isAdmin(): boolean {
  return state.role === 'Administrador';
}

export function puedeVerPresupuesto(evento: Evento): boolean {
  if (state.role === 'Administrador') return true;
  if (state.role === 'Organizador') return evento.organizadorId === currentUser()?.id;
  return false;
}

export function puedeEditar(evento: Evento): boolean {
  if (state.role === 'Administrador') return true;
  if (state.role === 'Organizador') return evento.organizadorId === currentUser()?.id;
  return false;
}

export function visibleEventos(): Evento[] {
  if (state.role === 'Administrador') return state.eventos;
  if (state.role === 'Organizador') {
    return state.eventos.filter((evento) => evento.organizadorId === currentUser()?.id);
  }
  if (state.role === 'Miembro de equipo') {
    return state.eventos.filter((evento) =>
      ['Publicado', 'En curso', 'Finalizado'].includes(evento.estado),
    );
  }
  return [];
}

export function visibleTareas(): Tarea[] {
  if (state.role === 'Administrador') return state.tareas;
  if (state.role === 'Miembro de equipo') {
    return state.tareas.filter((tarea) => tarea.responsableId === currentUser()?.id);
  }
  if (state.role === 'Organizador') {
    const ids = new Set(visibleEventos().map((evento) => evento.id));
    return state.tareas.filter((tarea) => ids.has(tarea.eventoId));
  }
  return [];
}

export function visibleNotificaciones(): Notificacion[] {
  if (state.role === 'Administrador') return state.notificaciones;
  const ids = new Set(visibleEventos().map((evento) => evento.id));
  return state.notificaciones.filter((notificacion) => ids.has(notificacion.eventoId));
}

export function tareasVencidas(tareas: Tarea[] = visibleTareas()): Tarea[] {
  return tareas.filter(
    (tarea) => tarea.estado !== 'Completada' && tarea.fechaLimite.slice(0, 10) < HOY,
  );
}

export function puedeEntrar(section: string): boolean {
  if (state.role === 'Invitado') return false;
  if (state.role === 'Administrador') return true;
  if (state.role === 'Miembro de equipo') {
    return ['inicio', 'eventos', 'calendario', 'tareas'].includes(section);
  }
  if (state.role === 'Organizador') {
    return ['inicio', 'eventos', 'calendario', 'tareas', 'plantillas', 'envios', 'tablero'].includes(section);
  }
  return false;
}

export function updateEvento(id: string, patch: Partial<Evento>): void {
  const evento = getEvento(id);
  if (!evento) return;
  Object.assign(evento, patch, { actualizado: new Date().toISOString() });
  notify();
}

export function crearEvento(patch: Omit<Evento, 'id' | 'creado' | 'actualizado'>): Evento {
  const max = state.eventos.reduce((acc, evento) => Math.max(acc, Number(evento.id.replace('EVT-', ''))), 1000);
  const evento: Evento = {
    ...patch,
    id: `EVT-${max + 1}`,
    creado: new Date().toISOString(),
    actualizado: new Date().toISOString(),
  };
  state.eventos.unshift(evento);
  notify();
  return evento;
}

export function clonarEvento(id: string): Evento | undefined {
  const original = getEvento(id);
  if (!original) return undefined;
  const max = state.eventos.reduce((acc, evento) => Math.max(acc, Number(evento.id.replace('EVT-', ''))), 1000);
  const clon: Evento = {
    ...original,
    id: `EVT-${max + 1}`,
    nombre: `${original.nombre} (copia)`,
    estado: 'Borrador',
    enlacePublico: '',
    fechaPublicacion: undefined,
    motivoCancelacion: undefined,
    registrados: 0,
    confirmados: 0,
    asistieron: 0,
    listaEspera: 0,
    creado: new Date().toISOString(),
    actualizado: new Date().toISOString(),
  };
  state.eventos.unshift(clon);
  notify();
  return clon;
}

export function marcarAsistio(registroId: string, fecha = new Date().toISOString()): Registro | undefined {
  const registro = state.registros.find((item) => item.id === registroId);
  if (!registro) return undefined;
  if (!['Registrado', 'Confirmado'].includes(registro.estado)) return registro;
  if (registro.estado === 'Confirmado') {
    const evento = getEvento(registro.eventoId);
    if (evento) evento.confirmados = Math.max(0, evento.confirmados - 1);
  } else {
    const evento = getEvento(registro.eventoId);
    if (evento) evento.registrados = Math.max(0, evento.registrados - 1);
  }
  const evento = getEvento(registro.eventoId);
  if (evento) evento.asistieron += 1;
  registro.estado = 'Asistió';
  registro.checkIn = true;
  registro.fechaCheckIn = fecha;
  notify();
  return registro;
}

export function promoverRegistro(registroId: string): boolean {
  const eventoId = state.registros.find((item) => item.id === registroId)?.eventoId;
  if (!eventoId) return false;
  const evento = getEvento(eventoId);
  if (!evento) return false;
  const ocupados = evento.registrados + evento.confirmados + evento.asistieron;
  if (ocupados >= evento.aforo) return false;
  const registro = state.registros.find((item) => item.id === registroId);
  if (!registro || registro.estado !== 'Lista de espera') return false;
  registro.estado = 'Registrado';
  evento.listaEspera = Math.max(0, evento.listaEspera - 1);
  evento.registrados += 1;
  notify();
  return true;
}

export function agregarRegistro(
  eventoId: string,
  asistente: Registro['asistente'],
  estado: Registro['estado'],
): Registro {
  const evento = getEvento(eventoId);
  const total = state.registros.filter((registro) => registro.eventoId === eventoId).length + 1;
  const registro: Registro = {
    id: `REG-${eventoId.replace('EVT-', '')}-${String(total + 100).padStart(3, '0')}`,
    eventoId,
    asistente,
    fechaRegistro: new Date().toISOString(),
    estado,
    codigoQR: `GCS-${eventoId.replace('EVT-', '')}-${String(total + 100).padStart(4, '0')}`,
    checkIn: false,
  };
  state.registros.push(registro);
  if (evento) {
    if (estado === 'Lista de espera') evento.listaEspera += 1;
    else if (estado === 'Registrado') evento.registrados += 1;
    else if (estado === 'Confirmado') evento.confirmados += 1;
    else if (estado === 'Asistió') evento.asistieron += 1;
  }
  notify();
  return registro;
}

export function cambiarEstadoRegistro(registroId: string, estado: Registro['estado']): void {
  const registro = state.registros.find((item) => item.id === registroId);
  if (!registro) return;
  const evento = getEvento(registro.eventoId);
  if (!evento) return;
  if (registro.estado === estado) return;
  const ocupa = ['Registrado', 'Confirmado', 'Asistió'];
  if (ocupa.includes(registro.estado)) {
    if (registro.estado === 'Registrado') evento.registrados = Math.max(0, evento.registrados - 1);
    if (registro.estado === 'Confirmado') evento.confirmados = Math.max(0, evento.confirmados - 1);
    if (registro.estado === 'Asistió') evento.asistieron = Math.max(0, evento.asistieron - 1);
  }
  if (registro.estado === 'Lista de espera') evento.listaEspera = Math.max(0, evento.listaEspera - 1);
  if (estado === 'Registrado') evento.registrados += 1;
  if (estado === 'Confirmado') evento.confirmados += 1;
  if (estado === 'Asistió') evento.asistieron += 1;
  if (estado === 'Lista de espera') evento.listaEspera += 1;
  registro.estado = estado;
  registro.checkIn = estado === 'Asistió';
  registro.fechaCheckIn = estado === 'Asistió' ? new Date().toISOString() : undefined;
  notify();
}

export function moverTarea(id: string, estado: TaskStatus): void {
  const tarea = state.tareas.find((item) => item.id === id);
  if (!tarea || tarea.estado === estado) return;
  tarea.estado = estado;
  tarea.fechaCompletada = estado === 'Completada' ? new Date().toISOString() : undefined;
  notify();
}

export function agregarComentario(tareaId: string, texto: string): void {
  const tarea = state.tareas.find((item) => item.id === tareaId);
  const autor = currentUser();
  if (!tarea || !texto.trim() || !autor) return;
  const max = state.tareas.reduce((acc, item) => acc + item.comentarios.length, 0);
  tarea.comentarios.push({
    id: `COM-${max + 20}`,
    autorId: autor.id,
    texto: texto.trim(),
    fecha: new Date().toISOString(),
  });
  notify();
}

export function crearTarea(patch: Pick<Tarea, 'titulo' | 'descripcion' | 'eventoId' | 'prioridad' | 'fechaLimite' | 'responsableId'>): Tarea {
  const max = state.tareas.reduce((acc, tarea) => Math.max(acc, Number(tarea.id.replace('TAR-', ''))), 300);
  const tarea: Tarea = {
    ...patch,
    id: `TAR-${max + 1}`,
    estado: 'Pendiente',
    asignadoPorId: currentUser()?.id ?? 'u-mariana',
    comentarios: [],
  };
  state.tareas.unshift(tarea);
  notify();
  return tarea;
}

export function reenviarNotificacion(id: string): Notificacion | undefined {
  const original = state.notificaciones.find((item) => item.id === id);
  if (!original) return undefined;
  const max = state.notificaciones.reduce(
    (acc, notificacion) => Math.max(acc, Number(notificacion.id.replace('NOT-', ''))),
    9000,
  );
  const nueva: Notificacion = {
    ...original,
    id: `NOT-${max + 1}`,
    estado: 'Enviado',
    intentos: 1,
    error: undefined,
    fechaProgramada: new Date().toISOString(),
    fechaEnvio: new Date().toISOString(),
  };
  state.notificaciones.unshift(nueva);
  notify();
  return nueva;
}

export function guardarPlantilla(id: string, patch: Partial<Plantilla>): void {
  const plantilla = state.plantillas.find((item) => item.id === id);
  if (!plantilla) return;
  Object.assign(plantilla, patch, { actualizada: new Date().toISOString() });
  notify();
}

export function togglePlantilla(id: string): void {
  const plantilla = state.plantillas.find((item) => item.id === id);
  if (!plantilla) return;
  plantilla.activa = !plantilla.activa;
  plantilla.actualizada = new Date().toISOString();
  notify();
}

export function crearPlantilla(patch: Omit<Plantilla, 'id' | 'actualizada' | 'activa'>): Plantilla {
  const max = state.plantillas.reduce(
    (acc, plantilla) => Math.max(acc, Number(plantilla.id.replace('PLA-', ''))),
    0,
  );
  const plantilla: Plantilla = {
    ...patch,
    id: `PLA-${String(max + 1).padStart(2, '0')}`,
    activa: true,
    actualizada: new Date().toISOString(),
  };
  state.plantillas.push(plantilla);
  notify();
  return plantilla;
}

export function crearCliente(nombre: string, sector: string, pais: string, contacto: string, emailContacto: string): void {
  const max = state.clientes.length + 1;
  state.clientes.push({
    id: `c-nuevo-${max}`,
    nombre,
    sector,
    pais,
    contacto,
    emailContacto,
  });
  notify();
}

export function actualizarCliente(id: string, patch: Partial<Cliente>): void {
  const cliente = state.clientes.find((item) => item.id === id);
  if (!cliente) return;
  Object.assign(cliente, patch);
  notify();
}

export function actualizarRegion(id: string, patch: Partial<Region>): void {
  const region = state.regiones.find((item) => item.id === id);
  if (!region) return;
  Object.assign(region, patch);
  notify();
}

export function crearRegion(nombre: string, zona: string, ciudades: string): void {
  state.regiones.push({
    id: `r-nueva-${state.regiones.length + 1}`,
    nombre,
    zona,
    ciudades,
  });
  notify();
}
