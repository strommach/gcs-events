import crypto from 'node:crypto'
import { Hono } from 'hono'
import type { FC } from 'hono/jsx'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import { getEventRole } from '../lib/permissions.js'
import type { AppEnv, EventItem, EventStatus, MemberRole } from '../types.js'
import { EventStatusBadge, RoleBadge, formatDate } from '../views/components.js'
import { Layout } from '../views/layout.js'

export const exploreRoutes = new Hono<AppEnv>()

exploreRoutes.use('*', requireAuth)

async function getPublishedEvents(userId: string, q: string): Promise<EventItem[]> {
  const conditions: string[] = ["e.status = 'Published'"]
  const args: (string | number)[] = [userId]

  if (q) {
    conditions.push('(LOWER(e.title) LIKE ? OR LOWER(e.location) LIKE ? OR LOWER(e.description) LIKE ?)')
    const pattern = `%${q.toLowerCase()}%`
    args.push(pattern, pattern, pattern)
  }

  const res = await db.execute({
    sql: `SELECT e.id, e.title, e.description, e.start_date, e.end_date, e.location,
                 e.status, e.created_by, e.created_at,
                 u.name AS organizer_name,
                 em.role AS my_role,
                 (SELECT COUNT(*) FROM event_members m WHERE m.event_id = e.id) AS member_count
          FROM events e
          JOIN users u ON u.id = e.created_by
          LEFT JOIN event_members em ON em.event_id = e.id AND em.user_id = ?
          WHERE ${conditions.join(' AND ')}
          ORDER BY e.start_date ASC`,
    args,
  })

  return res.rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    description: String(r.description ?? ''),
    start_date: String(r.start_date),
    end_date: String(r.end_date),
    location: String(r.location ?? ''),
    status: String(r.status) as EventStatus,
    created_by: String(r.created_by),
    organizer_name: String(r.organizer_name ?? ''),
    member_count: Number(r.member_count ?? 0),
    my_role: r.my_role ? (String(r.my_role) as MemberRole) : null,
    created_at: String(r.created_at),
  }))
}

async function getSinglePublishedEvent(eventId: string, userId: string): Promise<EventItem | null> {
  const res = await db.execute({
    sql: `SELECT e.id, e.title, e.description, e.start_date, e.end_date, e.location,
                 e.status, e.created_by, e.created_at,
                 u.name AS organizer_name,
                 em.role AS my_role,
                 (SELECT COUNT(*) FROM event_members m WHERE m.event_id = e.id) AS member_count
          FROM events e
          JOIN users u ON u.id = e.created_by
          LEFT JOIN event_members em ON em.event_id = e.id AND em.user_id = ?
          WHERE e.id = ?
          LIMIT 1`,
    args: [userId, eventId],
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
    member_count: Number(r.member_count ?? 0),
    my_role: r.my_role ? (String(r.my_role) as MemberRole) : null,
    created_at: String(r.created_at),
  }
}

const ExploreEventCard: FC<{ ev: EventItem }> = ({ ev }) => (
  <article class="event-card" id={`explore-card-${ev.id}`}>
    <div>
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:8px;">
        <h3 style="margin:0; font-size:16.5px;">
          {ev.my_role ? <a href={`/events/${ev.id}`}>{ev.title}</a> : ev.title}
        </h3>
        <EventStatusBadge status={ev.status} />
      </div>
      {ev.description && (
        <p class="muted" style="margin:0 0 12px; font-size:13.5px;">
          {ev.description}
        </p>
      )}
      <div class="event-card-meta">
        <span>
          <strong>Fecha:</strong> {formatDate(ev.start_date)}
          {ev.end_date && ev.end_date !== ev.start_date ? ` al ${formatDate(ev.end_date)}` : ''}
        </span>
        <span>
          <strong>Modalidad / Ubicación:</strong> {ev.location || 'Por definir'}
        </span>
        <span>
          <strong>Organiza:</strong> {ev.organizer_name} · <strong>{ev.member_count}</strong>{' '}
          {ev.member_count === 1 ? 'miembro' : 'miembros'}
        </span>
      </div>
    </div>

    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding-top:12px; border-top:1px solid var(--color-border);">
      {ev.my_role ? (
        <>
          <div class="inline-form">
            <RoleBadge role={ev.my_role} />
            <a href={`/events/${ev.id}`} class="btn btn-secondary btn-sm">
              Abrir evento
            </a>
          </div>
          {ev.my_role !== 'organizer' && (
            <button
              type="button"
              class="btn btn-danger btn-sm"
              hx-post={`/events/${ev.id}/leave`}
              hx-target={`#explore-card-${ev.id}`}
              hx-swap="outerHTML"
              hx-confirm="¿Seguro que deseas salir de este evento?"
            >
              Salir
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          class="btn btn-primary btn-block"
          hx-post={`/events/${ev.id}/join`}
          hx-target={`#explore-card-${ev.id}`}
          hx-swap="outerHTML"
        >
          Unirme como Miembro
        </button>
      )}
    </div>
  </article>
)

const ExploreGrid: FC<{ events: EventItem[] }> = ({ events }) => (
  <div id="explore-grid" class="event-cards-grid">
    {events.length === 0 ? (
      <div class="card empty-state" style="grid-column: 1 / -1;">
        No hay eventos publicados disponibles en este momento.
      </div>
    ) : (
      events.map((ev) => <ExploreEventCard ev={ev} />)
    )}
  </div>
)

exploreRoutes.get('/explore', async (c) => {
  const user = c.get('user')!
  const q = String(c.req.query('q') ?? '').trim()
  const events = await getPublishedEvents(user.id, q)

  if (c.req.header('HX-Request') === 'true') {
    return c.html(<ExploreGrid events={events} />)
  }

  return c.html(
    <Layout title="Explorar Eventos" user={user} activeNav="explore">
      <div class="page-header">
        <div>
          <h1 class="page-title">Explorar Eventos Publicados</h1>
          <p class="page-subtitle">
            Únete como miembro a cualquier evento disponible. El organizador podrá asignarte como
            staff si lo requiere.
          </p>
        </div>
        <a href="/events/new" class="btn btn-primary">
          + Nuevo Evento
        </a>
      </div>

      <div class="card" style="margin-bottom: 18px; padding: 14px 16px;">
        <form
          hx-get="/explore"
          hx-target="#explore-grid"
          hx-swap="outerHTML"
          hx-trigger="input changed delay:250ms from:#explore-q"
        >
          <input
            id="explore-q"
            name="q"
            type="search"
            class="input"
            value={q}
            placeholder="Buscar eventos publicados por título, ubicación o descripción..."
          />
        </form>
      </div>

      <ExploreGrid events={events} />
    </Layout>,
  )
})

exploreRoutes.post('/events/:id/join', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')

  const evRes = await db.execute({
    sql: 'SELECT status FROM events WHERE id = ? LIMIT 1',
    args: [eventId],
  })
  const evRow = evRes.rows[0]
  if (!evRow || String(evRow.status) !== 'Published') {
    return c.text('Este evento no está disponible para unirse.', 400)
  }

  await db.execute({
    sql: `INSERT OR IGNORE INTO event_members (id, event_id, user_id, role)
          VALUES (?, ?, ?, 'member')`,
    args: [crypto.randomUUID(), eventId, user.id],
  })

  if (c.req.header('HX-Request') === 'true') {
    const updated = await getSinglePublishedEvent(eventId, user.id)
    if (updated) return c.html(<ExploreEventCard ev={updated} />)
  }
  return c.redirect(`/events/${eventId}`)
})

exploreRoutes.post('/events/:id/leave', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)

  if (role === 'organizer') {
    return c.text('El organizador no puede abandonar su propio evento.', 400)
  }

  await db.execute({
    sql: 'DELETE FROM event_members WHERE event_id = ? AND user_id = ?',
    args: [eventId, user.id],
  })

  if (c.req.header('HX-Request') === 'true') {
    const updated = await getSinglePublishedEvent(eventId, user.id)
    if (updated) return c.html(<ExploreEventCard ev={updated} />)
  }
  return c.redirect('/explore')
})
