import crypto from 'node:crypto'
import { Hono } from 'hono'
import type { FC } from 'hono/jsx'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import { getEventRole, isStaffOrOrganizer } from '../lib/permissions.js'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type AppEnv,
  type EventMember,
  type MemberRole,
  type TaskItem,
  type TaskPriority,
  type TaskStatus,
} from '../types.js'
import { PriorityBadge, TaskStatusBadge, formatDate, isOverdue } from '../views/components.js'
import { Layout } from '../views/layout.js'
import { getEventMembers } from './members.js'

export const tasksRoutes = new Hono<AppEnv>()

tasksRoutes.use('*', requireAuth)

async function loadEventTasks(eventId: string): Promise<TaskItem[]> {
  const res = await db.execute({
    sql: `SELECT t.id, t.event_id, t.title, t.status, t.priority, t.due_date, t.assigned_to, t.created_at,
                 u.name AS assignee_name
          FROM tasks t
          LEFT JOIN users u ON u.id = t.assigned_to
          WHERE t.event_id = ?
          ORDER BY
            CASE t.status WHEN 'Completed' THEN 2 ELSE 1 END,
            CASE t.priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END,
            t.due_date ASC, t.created_at DESC`,
    args: [eventId],
  })

  return res.rows.map((r) => ({
    id: String(r.id),
    event_id: String(r.event_id),
    title: String(r.title),
    status: String(r.status) as TaskStatus,
    priority: String(r.priority) as TaskPriority,
    due_date: String(r.due_date ?? ''),
    assigned_to: r.assigned_to ? String(r.assigned_to) : null,
    assignee_name: r.assignee_name ? String(r.assignee_name) : null,
    created_at: String(r.created_at),
  }))
}

const EventTasksPanel: FC<{
  eventId: string
  tasks: TaskItem[]
  members: EventMember[]
  userId: string
  role: MemberRole | null
  feedback?: { type: 'error' | 'success'; text: string }
}> = ({ eventId, tasks, members, userId, role, feedback }) => {
  const canManage = isStaffOrOrganizer(role)

  return (
    <div id="event-tasks-section">
      {feedback && (
        <div class={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {feedback.text}
        </div>
      )}

      {canManage && (
        <div class="card" style="margin-bottom: 16px;">
          <h3 class="card-title" style="margin-bottom: 14px;">
            Nueva tarea para el evento
          </h3>
          <form
            hx-post={`/events/${eventId}/tasks`}
            hx-target="#event-tasks-section"
            hx-swap="outerHTML"
          >
            <div class="form-row">
              <label class="form-label" for="task-title">
                Tarea *
              </label>
              <input
                id="task-title"
                name="title"
                type="text"
                class="input"
                required
                placeholder="Ej. Confirmar proyector y audio de sala"
              />
            </div>

            <div class="form-row">
              <span class="form-label">Estado</span>
              <div class="radio-group">
                {TASK_STATUSES.map((st) => (
                  <label class="radio-option">
                    <input type="radio" name="status" value={st} checked={st === 'Pending'} />
                    <span>{st}</span>
                  </label>
                ))}
              </div>
            </div>

            <div class="form-row">
              <span class="form-label">Prioridad</span>
              <div class="radio-group">
                {TASK_PRIORITIES.map((pr) => (
                  <label class="radio-option">
                    <input type="radio" name="priority" value={pr} checked={pr === 'Medium'} />
                    <span>{pr}</span>
                  </label>
                ))}
              </div>
            </div>

            <div class="form-row">
              <label class="form-label" for="task-due">
                Fecha de Vencimiento
              </label>
              <input id="task-due" name="due_date" type="date" class="input" style="max-width: 220px;" />
            </div>

            <div class="form-row">
              <label class="form-label" for="task-assignee">
                Responsable
              </label>
              <select id="task-assignee" name="assigned_to" class="select" style="max-width: 320px;">
                <option value="">Sin asignar</option>
                {members.map((m) => (
                  <option value={m.user_id}>
                    {m.user_name} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div class="form-actions" style="margin-top: 12px; padding-top: 12px;">
              <button type="submit" class="btn btn-save">
                Guardar tarea
              </button>
            </div>
          </form>
        </div>
      )}

      <div class="card card-flush">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Tarea</th>
                <th>Estado</th>
                <th>Prioridad</th>
                <th>Responsable</th>
                <th>Fecha límite</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colspan={6} class="empty-state">
                    Aún no hay tareas registradas para este evento.
                  </td>
                </tr>
              ) : (
                tasks.map((t) => {
                  const canUpdateStatus = canManage || t.assigned_to === userId
                  const overdue = isOverdue(t.due_date, t.status)
                  return (
                    <tr id={`task-row-${t.id}`}>
                      <td>
                        <div style="font-weight: 500;">{t.title}</div>
                        {overdue && (
                          <span class="badge badge-overdue" style="margin-top: 4px;">
                            Vencida
                          </span>
                        )}
                      </td>
                      <td>
                        {canUpdateStatus ? (
                          <select
                            name="status"
                            class="select"
                            style="padding: 4px 8px; font-size: 12.5px; width: auto;"
                            hx-post={`/tasks/${t.id}/status?context=event`}
                            hx-target="#event-tasks-section"
                            hx-swap="outerHTML"
                          >
                            {TASK_STATUSES.map((st) => (
                              <option value={st} selected={t.status === st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <TaskStatusBadge status={t.status} />
                        )}
                      </td>
                      <td>
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td>{t.assignee_name || <span class="muted">Sin asignar</span>}</td>
                      <td>{formatDate(t.due_date)}</td>
                      <td>
                        {canManage ? (
                          <button
                            type="button"
                            class="btn-icon btn-icon-danger"
                            hx-delete={`/tasks/${t.id}`}
                            hx-target={`#task-row-${t.id}`}
                            hx-swap="outerHTML"
                            hx-confirm={`¿Eliminar la tarea "${t.title}"?`}
                          >
                            Eliminar
                          </button>
                        ) : (
                          <span class="muted">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

tasksRoutes.get('/events/:id/tasks', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!role) {
    return c.html(
      <div id="event-tasks-section" class="card empty-state">
        Únete al evento para ver y gestionar las tareas.
      </div>,
    )
  }

  const [tasks, members] = await Promise.all([loadEventTasks(eventId), getEventMembers(eventId)])
  return c.html(
    <EventTasksPanel eventId={eventId} tasks={tasks} members={members} userId={user.id} role={role} />,
  )
})

tasksRoutes.post('/events/:id/tasks', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!isStaffOrOrganizer(role)) {
    return c.text('Solo el organizador o staff pueden crear tareas.', 403)
  }

  const body = await c.req.parseBody()
  const title = String(body.title ?? '').trim()
  const statusRaw = String(body.status ?? 'Pending')
  const priorityRaw = String(body.priority ?? 'Medium')
  const dueDate = String(body.due_date ?? '').trim()
  const assignedTo = String(body.assigned_to ?? '').trim() || null

  const status: TaskStatus = TASK_STATUSES.includes(statusRaw as TaskStatus)
    ? (statusRaw as TaskStatus)
    : 'Pending'
  const priority: TaskPriority = TASK_PRIORITIES.includes(priorityRaw as TaskPriority)
    ? (priorityRaw as TaskPriority)
    : 'Medium'

  if (!title) {
    const [tasks, members] = await Promise.all([loadEventTasks(eventId), getEventMembers(eventId)])
    return c.html(
      <EventTasksPanel
        eventId={eventId}
        tasks={tasks}
        members={members}
        userId={user.id}
        role={role}
        feedback={{ type: 'error', text: 'El título de la tarea es obligatorio.' }}
      />,
      400,
    )
  }

  await db.execute({
    sql: `INSERT INTO tasks (id, event_id, title, status, priority, due_date, assigned_to)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [crypto.randomUUID(), eventId, title, status, priority, dueDate, assignedTo],
  })

  const [tasks, members] = await Promise.all([loadEventTasks(eventId), getEventMembers(eventId)])
  return c.html(
    <EventTasksPanel
      eventId={eventId}
      tasks={tasks}
      members={members}
      userId={user.id}
      role={role}
      feedback={{ type: 'success', text: 'Tarea creada correctamente.' }}
    />,
  )
})

tasksRoutes.post('/tasks/:taskId/status', async (c) => {
  const user = c.get('user')!
  const taskId = c.req.param('taskId')
  const body = await c.req.parseBody()
  const statusRaw = String(body.status ?? '')
  if (!TASK_STATUSES.includes(statusRaw as TaskStatus)) {
    return c.text('Estado inválido', 400)
  }

  const taskRes = await db.execute({
    sql: 'SELECT id, event_id, assigned_to FROM tasks WHERE id = ? LIMIT 1',
    args: [taskId],
  })
  const taskRow = taskRes.rows[0]
  if (!taskRow) return c.text('Tarea no encontrada', 404)

  const eventId = String(taskRow.event_id)
  const role = await getEventRole(eventId, user.id)
  const isAssignee = taskRow.assigned_to && String(taskRow.assigned_to) === user.id
  if (!isStaffOrOrganizer(role) && !isAssignee) {
    return c.text('No autorizado', 403)
  }

  await db.execute({
    sql: 'UPDATE tasks SET status = ? WHERE id = ?',
    args: [statusRaw, taskId],
  })

  if (c.req.query('context') === 'event') {
    const [tasks, members] = await Promise.all([loadEventTasks(eventId), getEventMembers(eventId)])
    return c.html(
      <EventTasksPanel
        eventId={eventId}
        tasks={tasks}
        members={members}
        userId={user.id}
        role={role}
      />,
    )
  }

  return c.html(<TaskStatusBadge status={statusRaw as TaskStatus} />)
})

tasksRoutes.delete('/tasks/:taskId', async (c) => {
  const user = c.get('user')!
  const taskId = c.req.param('taskId')

  const taskRes = await db.execute({
    sql: 'SELECT event_id FROM tasks WHERE id = ? LIMIT 1',
    args: [taskId],
  })
  const taskRow = taskRes.rows[0]
  if (!taskRow) return c.body('', 200)

  const role = await getEventRole(String(taskRow.event_id), user.id)
  if (!isStaffOrOrganizer(role)) {
    return c.text('No autorizado', 403)
  }

  await db.execute({ sql: 'DELETE FROM tasks WHERE id = ?', args: [taskId] })
  return c.body('', 200)
})

async function loadGlobalTasks(
  userId: string,
  scope: string,
  status: string,
): Promise<TaskItem[]> {
  const conditions: string[] = ['em.user_id = ?']
  const args: (string | number)[] = [userId]

  if (scope === 'mine') {
    conditions.push('t.assigned_to = ?')
    args.push(userId)
  }
  if (status && TASK_STATUSES.includes(status as TaskStatus)) {
    conditions.push('t.status = ?')
    args.push(status)
  }

  const res = await db.execute({
    sql: `SELECT t.id, t.event_id, e.title AS event_title, t.title, t.status, t.priority,
                 t.due_date, t.assigned_to, u.name AS assignee_name, t.created_at
          FROM tasks t
          JOIN events e ON e.id = t.event_id
          JOIN event_members em ON em.event_id = e.id
          LEFT JOIN users u ON u.id = t.assigned_to
          WHERE ${conditions.join(' AND ')}
          ORDER BY
            CASE t.status WHEN 'Completed' THEN 2 ELSE 1 END,
            t.due_date ASC, t.created_at DESC`,
    args,
  })

  return res.rows.map((r) => ({
    id: String(r.id),
    event_id: String(r.event_id),
    event_title: String(r.event_title ?? ''),
    title: String(r.title),
    status: String(r.status) as TaskStatus,
    priority: String(r.priority) as TaskPriority,
    due_date: String(r.due_date ?? ''),
    assigned_to: r.assigned_to ? String(r.assigned_to) : null,
    assignee_name: r.assignee_name ? String(r.assignee_name) : null,
    created_at: String(r.created_at),
  }))
}

const GlobalTasksBody: FC<{ tasks: TaskItem[] }> = ({ tasks }) => (
  <tbody id="global-tasks-tbody">
    {tasks.length === 0 ? (
      <tr>
        <td colspan={6} class="empty-state">
          No hay tareas que coincidan con este filtro.
        </td>
      </tr>
    ) : (
      tasks.map((t) => {
        const overdue = isOverdue(t.due_date, t.status)
        return (
          <tr id={`global-task-${t.id}`}>
            <td>
              <div style="font-weight: 500;">{t.title}</div>
              {overdue && (
                <span class="badge badge-overdue" style="margin-top: 4px;">
                  Vencida
                </span>
              )}
            </td>
            <td>
              <a href={`/events/${t.event_id}?tab=tasks`}>{t.event_title}</a>
            </td>
            <td>
              <select
                name="status"
                class="select"
                style="padding: 4px 8px; font-size: 12.5px; width: auto;"
                hx-post={`/tasks/${t.id}/status`}
                hx-swap="none"
              >
                {TASK_STATUSES.map((st) => (
                  <option value={st} selected={t.status === st}>
                    {st}
                  </option>
                ))}
              </select>
            </td>
            <td>
              <PriorityBadge priority={t.priority} />
            </td>
            <td>{t.assignee_name || <span class="muted">Sin asignar</span>}</td>
            <td>{formatDate(t.due_date)}</td>
          </tr>
        )
      })
    )}
  </tbody>
)

tasksRoutes.get('/tasks', async (c) => {
  const user = c.get('user')!
  const scope = String(c.req.query('scope') ?? 'mine')
  const status = String(c.req.query('status') ?? '')

  const tasks = await loadGlobalTasks(user.id, scope, status)

  if (c.req.header('HX-Request') === 'true') {
    return c.html(<GlobalTasksBody tasks={tasks} />)
  }

  const allMyTasks = await loadGlobalTasks(user.id, 'mine', '')
  const pendingCount = allMyTasks.filter((t) => t.status !== 'Completed').length
  const overdueCount = allMyTasks.filter((t) => isOverdue(t.due_date, t.status)).length
  const completedCount = allMyTasks.filter((t) => t.status === 'Completed').length

  return c.html(
    <Layout title="Tareas" user={user} activeNav="tasks">
      <div class="page-header">
        <div>
          <h1 class="page-title">Pendientes y Tareas</h1>
          <p class="page-subtitle">
            Seguimiento de tareas asignadas en tus eventos. Cambia el estado directamente en la
            tabla.
          </p>
        </div>
        <a href="/events" class="btn btn-secondary">
          Ir a Eventos
        </a>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Mis pendientes</div>
          <div class="stat-value">{pendingCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Vencidas</div>
          <div class="stat-value" style={overdueCount > 0 ? 'color: var(--color-danger);' : ''}>
            {overdueCount}
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Completadas</div>
          <div class="stat-value" style="color: var(--color-save);">
            {completedCount}
          </div>
        </div>
      </div>

      <div class="card card-flush">
        <form
          class="toolbar"
          hx-get="/tasks"
          hx-target="#global-tasks-tbody"
          hx-swap="outerHTML"
          hx-trigger="change from:select"
        >
          <select name="scope" class="select">
            <option value="mine" selected={scope === 'mine'}>
              Asignadas a mí
            </option>
            <option value="all" selected={scope === 'all'}>
              Todas las de mis eventos
            </option>
          </select>
          <select name="status" class="select">
            <option value="">Todos los estados</option>
            {TASK_STATUSES.map((st) => (
              <option value={st} selected={status === st}>
                {st}
              </option>
            ))}
          </select>
        </form>

        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Evento</th>
                <th>Estado</th>
                <th>Prioridad</th>
                <th>Responsable</th>
                <th>Fecha límite</th>
              </tr>
            </thead>
            <GlobalTasksBody tasks={tasks} />
          </table>
        </div>
      </div>
    </Layout>,
  )
})
