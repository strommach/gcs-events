import type { FC } from 'hono/jsx'
import type { EventStatus, MemberRole, TaskPriority, TaskStatus } from '../types.js'

const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  Draft: 'Borrador',
  Published: 'Publicado',
  InProgress: 'En curso',
  Completed: 'Finalizado',
  Cancelled: 'Cancelado',
}

const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  Pending: 'Pendiente',
  InProgress: 'En progreso',
  Review: 'En revisión',
  Completed: 'Completada',
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  Low: 'Baja',
  Medium: 'Media',
  High: 'Alta',
  Critical: 'Crítica',
}

const ROLE_LABELS: Record<MemberRole, string> = {
  organizer: 'Organizador',
  staff: 'Staff',
  member: 'Miembro',
}

export const EventStatusBadge: FC<{ status: EventStatus }> = ({ status }) => (
  <span class={`badge badge-${status.toLowerCase()}`}>{EVENT_STATUS_LABELS[status] || status}</span>
)

export const TaskStatusBadge: FC<{ status: TaskStatus }> = ({ status }) => (
  <span class={`badge badge-${status.toLowerCase()}`}>{TASK_STATUS_LABELS[status] || status}</span>
)

export const PriorityBadge: FC<{ priority: TaskPriority }> = ({ priority }) => (
  <span class={`badge badge-${priority.toLowerCase()}`}>
    {PRIORITY_LABELS[priority] || priority}
  </span>
)

export const RoleBadge: FC<{ role: MemberRole }> = ({ role }) => (
  <span class={`badge badge-${role}`}>{ROLE_LABELS[role] || role}</span>
)

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isOverdue(dueDate: string, status: TaskStatus): boolean {
  if (!dueDate || status === 'Completed') return false
  const today = new Date().toISOString().slice(0, 10)
  return dueDate.slice(0, 10) < today
}
