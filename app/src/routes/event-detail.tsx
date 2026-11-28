import { Hono } from 'hono'
import type { FC, PropsWithChildren } from 'hono/jsx'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import { getEventRole, isOrganizer } from '../lib/permissions.js'
import type { AppEnv, EventItem, EventMember, EventStatus, MemberRole, User } from '../types.js'
import { EventStatusBadge, RoleBadge, formatDate } from '../views/components.js'
import { Layout } from '../views/layout.js'
import { MembersPanel, getEventMembers, getAvailableUsers } from './members.js'

export const eventDetailRoutes = new Hono<AppEnv>()

eventDetailRoutes.use('/events/:id', requireAuth)

export async function loadEventById(eventId: string): Promise<EventItem | null> {
  const res = await db.execute({
    sql: `SELECT e.id, e.title, e.description, e.start_date, e.end_date, e.location,
                 e.status, e.created_by, e.created_at, u.name AS organizer_name
          FROM events e
          JOIN users u ON u.id = e.created_by
          WHERE e.id = ?
          LIMIT 1`,
    args: [eventId],
  })
  const r = res.rows[0]
  if (!r) return null
  return {
    id: String(r.id),
    title: String(r.title),
    description: String(r.description ?? ''),
    start_date: String(r.start_date),
    end_date: String(r.end_date),
    location: String(r.location ?? ''),
    status: String(r.status) as EventStatus,
    created_by: String(r.created_by),
    organizer_name: String(r.organizer_name ?? ''),
    created_at: String(r.created_at),
  }
}

export const EventDetailShell: FC<
  PropsWithChildren<{
    user: User
    event: EventItem
    role: MemberRole | null
    activeTab: 'overview' | 'members' | 'tasks' | 'chat'
    counts: { members: number; tasks: number; messages: number }
  }>
> = ({ user, event, role, activeTab, counts, children }) => (
  <Layout title={event.title} user={user} activeNav="events">
    <div style="margin-bottom: 10px;">
      <a href="/events" class="muted" style="font-size: 13px;">
        ← Volver a Eventos
      </a>
    </div>

    <div class="page-header">
      <div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <h1 class="page-title">{event.title}</h1>
          <EventStatusBadge status={event.status} />
          {role && <RoleBadge role={role} />}
        </div>
        <p class="page-subtitle">
          {formatDate(event.start_date)}
          {event.end_date && event.end_date !== event.start_date
            ? ` al ${formatDate(event.end_date)}`
            : ''}{' '}
          · {event.location || 'Ubicación por definir'} · Organiza: {event.organizer_name}
        </p>
      </div>

      <div class="inline-form">
        {isOrganizer(role) && (
          <a href={`/events/${event.id}/edit`} class="btn btn-secondary">
            Editar evento
          </a>
        )}
        {!role && event.status === 'Published' && (
          <form method="post" action={`/events/${event.id}/join`} style="margin:0;">
            <button type="submit" class="btn btn-primary">
              Unirme como Miembro
            </button>
          </form>
        )}
        {role && role !== 'organizer' && (
          <form method="post" action={`/events/${event.id}/leave`} style="margin:0;">
            <button type="submit" class="btn btn-danger btn-sm">
              Salir del evento
            </button>
          </form>
        )}
      </div>
    </div>

    <nav class="tabs" aria-label="Secciones del evento">
      <a
        href={`/events/${event.id}?tab=overview`}
        class={`tab-link ${activeTab === 'overview' ? 'active' : ''}`}
      >
        Resumen
      </a>
      <a
        href={`/events/${event.id}?tab=members`}
        class={`tab-link ${activeTab === 'members' ? 'active' : ''}`}
      >
        Miembros ({counts.members})
      </a>
      <a
        href={`/events/${event.id}?tab=tasks`}
        class={`tab-link ${activeTab === 'tasks' ? 'active' : ''}`}
      >
        Tareas ({counts.tasks})
      </a>
      <a
        href={`/events/${event.id}?tab=chat`}
        class={`tab-link ${activeTab === 'chat' ? 'active' : ''}`}
      >
        Chat ({counts.messages})
      </a>
    </nav>

    {children}
  </Layout>
)

eventDetailRoutes.get('/events/:id', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const event = await loadEventById(eventId)
  if (!event) return c.redirect('/events')

  const role = await getEventRole(eventId, user.id)
  if (!role && event.status !== 'Published') {
    return c.text('No tienes acceso a este evento.', 403)
  }

  const tabParam = String(c.req.query('tab') ?? 'overview')
  const activeTab = (
    ['overview', 'members', 'tasks', 'chat'].includes(tabParam) ? tabParam : 'overview'
  ) as 'overview' | 'members' | 'tasks' | 'chat'

  const [mCount, tCount, msgCount] = await Promise.all([
    db.execute({ sql: 'SELECT COUNT(*) AS c FROM event_members WHERE event_id = ?', args: [eventId] }),
    db.execute({ sql: 'SELECT COUNT(*) AS c FROM tasks WHERE event_id = ?', args: [eventId] }),
    db.execute({
      sql: `SELECT COUNT(*) AS c FROM messages
            WHERE event_id = ? AND (recipient_id IS NULL OR sender_id = ? OR recipient_id = ?)`,
      args: [eventId, user.id, user.id],
    }),
  ])

  const counts = {
    members: Number(mCount.rows[0]?.c ?? 0),
    tasks: Number(tCount.rows[0]?.c ?? 0),
    messages: Number(msgCount.rows[0]?.c ?? 0),
  }

  let members: EventMember[] = []
  let availableUsers: { id: string; name: string; email: string }[] = []

  if (activeTab === 'members') {
    members = await getEventMembers(eventId)
    if (isOrganizer(role)) {
      availableUsers = await getAvailableUsers(eventId)
    }
  }

  return c.html(
    <EventDetailShell user={user} event={event} role={role} activeTab={activeTab} counts={counts}>
      {activeTab === 'overview' && (
        <div class="card">
          <h2 class="card-title" style="margin-bottom: 10px;">
            Descripción del evento
          </h2>
          <p style="margin: 0 0 18px; white-space: pre-wrap;">
            {event.description || 'Sin descripción registrada.'}
          </p>
          <div class="stats-grid" style="margin-bottom: 0;">
            <div class="stat-card">
              <div class="stat-label">Miembros</div>
              <div class="stat-value">{counts.members}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Tareas registradas</div>
              <div class="stat-value">{counts.tasks}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Mensajes visibles</div>
              <div class="stat-value">{counts.messages}</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'members' && (
        <MembersPanel
          eventId={eventId}
          members={members}
          availableUsers={availableUsers}
          canManage={isOrganizer(role)}
        />
      )}

      {activeTab === 'tasks' && (
        <div
          id="event-tasks-section"
          hx-get={`/events/${eventId}/tasks`}
          hx-trigger="load"
          hx-swap="outerHTML"
        >
          <div class="card empty-state">Cargando tareas del evento...</div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div
          id="event-chat-section"
          hx-get={`/events/${eventId}/chat`}
          hx-trigger="load"
          hx-swap="outerHTML"
        >
          <div class="card empty-state">Cargando chat del evento...</div>
        </div>
      )}
    </EventDetailShell>,
  )
})
