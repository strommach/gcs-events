export type Role = 'Administrador' | 'Organizador' | 'Miembro de equipo' | 'Invitado';

export type EventType = 'Conferencia' | 'Capacitación' | 'Webinar' | 'Reunión ejecutiva';
export type Modality = 'Presencial' | 'Virtual' | 'Híbrido';
export type EventStatus = 'Borrador' | 'Publicado' | 'En curso' | 'Finalizado' | 'Cancelado';

export type RegistrationStatus =
  | 'Invitado'
  | 'Registrado'
  | 'Confirmado'
  | 'Lista de espera'
  | 'Asistió'
  | 'No asistió'
  | 'Cancelado';

export type TaskStatus = 'Pendiente' | 'En progreso' | 'Bloqueada' | 'Completada';
export type Priority = 'Alta' | 'Media' | 'Baja';
export type SendStatus = 'Pendiente' | 'Enviado' | 'Fallido';
export type NotificationType =
  | 'Confirmación'
  | 'Lista de espera'
  | 'Recordatorio'
  | 'Cambio'
  | 'Cancelación'
  | 'Asignación de tarea'
  | 'Tarea vencida';

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Role;
  region: string;
  ultimoAcceso: string;
  color: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  sector: string;
  pais: string;
  contacto: string;
  emailContacto: string;
}

export interface Region {
  id: string;
  nombre: string;
  zona: string;
  ciudades: string;
}

export interface Evento {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: EventType;
  modalidad: Modality;
  inicio: string;
  fin: string;
  zona: string;
  ubicacion: string;
  enlaceVirtual: string;
  aforo: number;
  estado: EventStatus;
  presupuesto: number;
  enlacePublico: string;
  motivoCancelacion?: string;
  fechaPublicacion?: string;
  clienteId: string;
  regionId: string;
  organizadorId: string;
  registrados: number;
  confirmados: number;
  asistieron: number;
  listaEspera: number;
  creado: string;
  actualizado: string;
}

export interface Asistente {
  id: string;
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  empresa: string;
  cargo: string;
  pais: string;
  idioma: string;
}

export interface Registro {
  id: string;
  eventoId: string;
  asistente: Asistente;
  fechaRegistro: string;
  estado: RegistrationStatus;
  codigoQR: string;
  checkIn: boolean;
  fechaCheckIn?: string;
  observaciones?: string;
}

export interface Comentario {
  id: string;
  autorId: string;
  texto: string;
  fecha: string;
}

export interface Tarea {
  id: string;
  titulo: string;
  descripcion: string;
  eventoId: string;
  prioridad: Priority;
  estado: TaskStatus;
  fechaLimite: string;
  fechaCompletada?: string;
  responsableId: string;
  asignadoPorId: string;
  comentarios: Comentario[];
  plantillaId?: string;
}

export interface Notificacion {
  id: string;
  eventoId: string;
  tipo: NotificationType;
  asunto: string;
  mensaje: string;
  destinatarioEmail: string;
  destinatarioNombre: string;
  fechaProgramada: string;
  fechaEnvio?: string;
  estado: SendStatus;
  error?: string;
  intentos: number;
  canal: 'Correo';
  registroId?: string;
  tareaId?: string;
}

export interface Plantilla {
  id: string;
  nombre: string;
  tipo: NotificationType;
  asunto: string;
  cuerpo: string;
  activa: boolean;
  actualizada: string;
}

export interface AppState {
  role: Role;
  annotations: boolean;
  clientes: Cliente[];
  regiones: Region[];
  usuarios: Usuario[];
  eventos: Evento[];
  registros: Registro[];
  tareas: Tarea[];
  notificaciones: Notificacion[];
  plantillas: Plantilla[];
}

export interface Note {
  title: string;
  body: string;
  refs: string[];
}

export interface Route {
  name: string;
  id?: string;
  sub?: string;
  hash: string;
}
