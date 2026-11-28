import crypto from 'node:crypto'
import { Hono } from 'hono'
import type { FC } from 'hono/jsx'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import { getEventRole, isOrganizer } from '../lib/permissions.js'
import { EVENT_STATUSES, type AppEnv, type EventItem, type EventStatus, type MemberRole } from '../types.js'
import { EventStatusBadge, RoleBadge, formatDate } from '../views/components.js'
import { Layout } from '../views/layout.js'

export const eventsRoutes = new Hono<AppEnv>()

eventsRoutes.use('*', requireAuth)

async function queryUserEvents(
  userId: string,
  q: string,
  status: string,
): Promise<EventItem[]> {
  const conditions: string[] = ['em.user_id = ?']
  const args: (string | number)[] = [userId]

  if (q) {
    conditions.push('(LOWER(e.title) LIKE ? OR LOWER(e.location) LIKE ?)')
    const pattern = `%${q.toLowerCase()}%`
    args.push(pattern, pattern)
  }
  if (status && EVENT_STATUSES.includes(status as EventStatus)) {
    conditions.push('e.status = ?')
    args.push(status)
  }

  const res = await db.execute({
    sql: `SELECT e.id, e.title, e.description, e.start_date, e.end_date, e.location,
                 e.status, e.created_by, e.created_at,
                 u.name AS organizer_name,
                 em.role AS my_role,
                 (SELECT COUNT(*) FROM event_members m WHERE m.event_id = e.id) AS member_count
          FROM events e
          JOIN event_members em ON em.event_id = e.id
          JOIN users u ON u.id = e.created_by
          WHERE ${conditions.join(' AND ')}
          ORDER BY e.start_date ASC, e.created_at DESC`,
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
    my_role: String(r.my_role) as MemberRole,
    created_at: String(r.created_at),
  }))
}

const EventsTableBody: FC<{ events: EventItem[] }> = ({ events }) => {
  if (events.length === 0) {
    return (
      <tbody id="events-tbody">
        <tr>
          <td colspan={6} class="empty-state">
            No se encontraron eventos con estos filtros. Crea un nuevo evento o explora los{' '}
            <a href="/explore">eventos publicados</a>.
          </td>
        </tr>
      </tbody>
    )
  }

  return (
    <tbody id="events-tbody">
      {events.map((ev) => (
        <tr id={`event-row-${ev.id}`}>
          <td>
            <a href={`/events/${ev.id}`} style="font-weight: 600;">
              {ev.title}
            </a>
            {ev.my_role && (
              <div style="margin-top: 3px;">
                <RoleBadge role={ev.my_role} />
              </div>
            )}
          </td>
          <td>
            <div>{formatDate(ev.start_date)}</div>
            {ev.end_date && ev.end_date !== ev.start_date && (
              <div class="muted" style="font-size: 12px;">
                al {formatDate(ev.end_date)}
              </div>
            )}
          </td>
          <td>{ev.location || '—'}</td>
          <td>
            <EventStatusBadge status={ev.status} />
          </td>
          <td>{ev.organizer_name}</td>
          <td>
            <div class="actions-cell">
              <a href={`/events/${ev.id}`} class="btn-icon" title="Ver detalle">
                Ver
              </a>
              {ev.my_role === 'organizer' && (
                <>
                  <a href={`/events/${ev.id}/edit`} class="btn-icon" title="Editar">
                    Editar
                  </a>
                  <button
                    type="button"
                    class="btn-icon btn-icon-danger"
                    title="Eliminar"
                    hx-delete={`/events/${ev.id}`}
                    hx-target={`#event-row-${ev.id}`}
                    hx-swap="outerHTML"
                    hx-confirm={`¿Eliminar el evento "${ev.title}"? Esta acción no se puede deshacer.`}
                  >
                    Eliminar
                  </button>
                </>
              )}
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  )
}

eventsRoutes.get('/events', async (c) => {
  const user = c.get('user')!
  const q = String(c.req.query('q') ?? '').trim()
  const status = String(c.req.query('status') ?? '').trim()
  const events = await queryUserEvents(user.id, q, status)

  if (c.req.header('HX-Request') === 'true') {
    return c.html(<EventsTableBody events={events} />)
  }

  return c.html(
    <Layout title="Eventos" user={user} activeNav="events">
      <div class="page-header">
        <div>
          <h1 class="page-title">Eventos</h1>
          <p class="page-subtitle">La agenda completa de GCS, del borrador al cierre operativo</p>
        </div>
        <div class="inline-form">
          <a href="/explore" class="btn btn-secondary">
            Explorar publicados
          </a>
          <a href="/events/new" class="btn btn-primary">
            + Nuevo Evento
          </a>
        </div>
      </div>

      <div class="card card-flush">
        <form
          class="toolbar"
          hx-get="/events"
          hx-target="#events-tbody"
          hx-swap="outerHTML"
          hx-trigger="input changed delay:250ms from:#q, change from:#status"
        >
          <input
            id="q"
            name="q"
            type="search"
            class="input"
            value={q}
            placeholder="Buscar por nombre o ubicación..."
          />
          <select id="status" name="status" class="select">
            <option value="">Todos los estados</option>
            {EVENT_STATUSES.map((st) => (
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
                <th>Evento</th>
                <th>Fecha</th>
                <th>Modalidad / Ubicación</th>
                <th>Estado</th>
                <th>Organiza</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="events-tbody">
              {events.length === 0 ? (
                <tr>
                  <td colspan={6} class="empty-state">
                    Aún no tienes eventos. Crea tu primer evento o únete a uno desde{' '}
                    <a href="/explore">Explorar</a>.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr id={`event-row-${ev.id}`}>
                    <td>
                      <a href={`/events/${ev.id}`} style="font-weight: 600;">
                        {ev.title}
                      </a>
                      {ev.my_role && (
                        <div style="margin-top: 3px;">
                          <RoleBadge role={ev.my_role} />
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{formatDate(ev.start_date)}</div>
                      {ev.end_date && ev.end_date !== ev.start_date && (
                        <div class="muted" style="font-size: 12px;">
                          al {formatDate(ev.end_date)}
                        </div>
                      )}
                    </td>
                    <td>{ev.location || '—'}</td>
                    <td>
                      <EventStatusBadge status={ev.status} />
                    </td>
                    <td>{ev.organizer_name}</td>
                    <td>
                      <div class="actions-cell">
                        <a href={`/events/${ev.id}`} class="btn-icon">
                          Ver
                        </a>
                        {ev.my_role === 'organizer' && (
                          <>
                            <a href={`/events/${ev.id}/edit`} class="btn-icon">
                              Editar
                            </a>
                            <button
                              type="button"
                              class="btn-icon btn-icon-danger"
                              hx-delete={`/events/${ev.id}`}
                              hx-target={`#event-row-${ev.id}`}
                              hx-swap="outerHTML"
                              hx-confirm={`¿Eliminar el evento "${ev.title}"?`}
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>,
  )
})

const EventForm: FC<{
  action: string
  heading: string
  subtitle: string
  event?: Partial<EventItem>
  error?: string
  cancelHref: string
}> = ({ action, heading, subtitle, event, error, cancelHref }) => {
  const currentStatus = event?.status || 'Draft'
  return (
    <>
      <div class="page-header">
        <div>
          <h1 class="page-title">{heading}</h1>
          <p class="page-subtitle">{subtitle}</p>
        </div>
      </div>

      <div class="card">
        {error && <div class="alert alert-error">{error}</div>}
        <form method="post" action={action}>
          <div class="form-row">
            <label class="form-label" for="title">
              Evento *
            </label>
            <input
              class="input"
              id="title"
              name="title"
              type="text"
              required
              value={event?.title ?? ''}
              placeholder="Ej. Cumbre Anual GCS 2026"
            />
          </div>

          <div class="form-row">
            <label class="form-label" for="description">
              Descripción
            </label>
            <textarea
              class="textarea"
              id="description"
              name="description"
              placeholder="Objetivo, agenda breve o notas importantes del evento"
            >
              {event?.description ?? ''}
            </textarea>
          </div>

          <div class="form-row">
            <label class="form-label" for="start_date">
              Fecha Inicio *
            </label>
            <input
              class="input"
              id="start_date"
              name="start_date"
              type="date"
              required
              value={(event?.start_date ?? '').slice(0, 10)}
            />
          </div>

          <div class="form-row">
            <label class="form-label" for="end_date">
              Fecha Final *
            </label>
            <input
              class="input"
              id="end_date"
              name="end_date"
              type="date"
              required
              value={(event?.end_date ?? '').slice(0, 10)}
            />
          </div>

          <div class="form-row">
            <label class="form-label" for="location">
              Modalidad / Ubicación
            </label>
            <input
              class="input"
              id="location"
              name="location"
              type="text"
              value={event?.location ?? ''}
              placeholder="Ej. Presencial · Sala Magna CDMX / Virtual · Teams"
            />
          </div>

          <div class="form-row">
            <span class="form-label">Estatus</span>
            <div class="radio-group">
              {EVENT_STATUSES.map((st) => (
                <label class="radio-option">
                  <input type="radio" name="status" value={st} checked={currentStatus === st} />
                  <span>{st}</span>
                </label>
              ))}
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-save">
              Guardar
            </button>
            <a href={cancelHref} class="btn btn-secondary">
              Cancelar
            </a>
          </div>
        </form>
      </div>
    </>
  )
}

eventsRoutes.get('/events/new', (c) => {
  const user = c.get('user')!
  const today = new Date().toISOString().slice(0, 10)
  return c.html(
    <Layout title="Nuevo Evento" user={user} activeNav="events">
      <EventForm
        action="/events"
        heading="Nuevo Evento"
        subtitle="Completa los datos básicos del evento. Al publicarlo, otros usuarios podrán unirse."
        event={{ start_date: today, end_date: today, status: 'Draft' }}
        cancelHref="/events"
      />
    </Layout>,
  )
})

eventsRoutes.post('/events', async (c) => {
  const user = c.get('user')!
  const body = await c.req.parseBody()
  const title = String(body.title ?? '').trim()
  const description = String(body.description ?? '').trim()
  const startDate = String(body.start_date ?? '').trim()
  const endDate = String(body.end_date ?? '').trim()
  const location = String(body.location ?? '').trim()
  const statusRaw = String(body.status ?? 'Draft')
  const status: EventStatus = EVENT_STATUSES.includes(statusRaw as EventStatus)
    ? (statusRaw as EventStatus)
    : 'Draft'

  const renderErr = (error: string) =>
    c.html(
      <Layout title="Nuevo Evento" user={user} activeNav="events">
        <EventForm
          action="/events"
          heading="Nuevo Evento"
          subtitle="Completa los datos básicos del evento."
          event={{ title, description, start_date: startDate, end_date: endDate, location, status }}
          error={error}
          cancelHref="/events"
        />
      </Layout>,
      400,
    )

  if (!title || !startDate || !endDate) {
    return renderErr('Título, fecha de inicio y fecha final son obligatorios.')
  }
  if (endDate < startDate) {
    return renderErr('La fecha final no puede ser anterior a la fecha de inicio.')
  }

  const eventId = crypto.randomUUID()
  await db.execute({
    sql: `INSERT INTO events (id, title, description, start_date, end_date, location, status, created_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [eventId, title, description, startDate, endDate, location, status, user.id],
  })

  await db.execute({
    sql: `INSERT INTO event_members (id, event_id, user_id, role) VALUES (?, ?, ?, 'organizer')`,
    args: [crypto.randomUUID(), eventId, user.id],
  })

  return c.redirect(`/events/${eventId}`)
})

eventsRoutes.get('/events/:id/edit', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!isOrganizer(role)) {
    return c.redirect(`/events/${eventId}`)
  }

  const res = await db.execute({
    sql: 'SELECT * FROM events WHERE id = ? LIMIT 1',
    args: [eventId],
  })
  const row = res.rows[0]
  if (!row) return c.redirect('/events')

  const event: Partial<EventItem> = {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ''),
    start_date: String(row.start_date),
    end_date: String(row.end_date),
    location: String(row.location ?? ''),
    status: String(row.status) as EventStatus,
  }

  return c.html(
    <Layout title="Editar Evento" user={user} activeNav="events">
      <EventForm
        action={`/events/${eventId}/edit`}
        heading="Editar Evento"
        subtitle="Actualiza la información o el estado del evento."
        event={event}
        cancelHref={`/events/${eventId}`}
      />
    </Layout>,
  )
})

eventsRoutes.post('/events/:id/edit', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!isOrganizer(role)) {
    return c.text('No autorizado', 403)
  }

  const body = await c.req.parseBody()
  const title = String(body.title ?? '').trim()
  const description = String(body.description ?? '').trim()
  const startDate = String(body.start_date ?? '').trim()
  const endDate = String(body.end_date ?? '').trim()
  const location = String(body.location ?? '').trim()
  const statusRaw = String(body.status ?? 'Draft')
  const status: EventStatus = EVENT_STATUSES.includes(statusRaw as EventStatus)
    ? (statusRaw as EventStatus)
    : 'Draft'

  if (!title || !startDate || !endDate || endDate < startDate) {
    return c.html(
      <Layout title="Editar Evento" user={user} activeNav="events">
        <EventForm
          action={`/events/${eventId}/edit`}
          heading="Editar Evento"
          subtitle="Actualiza la información o el estado del evento."
          event={{ title, description, start_date: startDate, end_date: endDate, location, status }}
          error={
            endDate < startDate
              ? 'La fecha final no puede ser anterior a la fecha de inicio.'
              : 'Título y fechas son obligatorios.'
          }
          cancelHref={`/events/${eventId}`}
        />
      </Layout>,
      400,
    )
  }

  await db.execute({
    sql: `UPDATE events
          SET title = ?, description = ?, start_date = ?, end_date = ?, location = ?, status = ?
          WHERE id = ?`,
    args: [title, description, startDate, endDate, location, status, eventId],
  })

  return c.redirect(`/events/${eventId}`)
})

eventsRoutes.delete('/events/:id', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!isOrganizer(role)) {
    return c.text('Solo el organizador puede eliminar este evento.', 403)
  }
  await db.execute({ sql: 'DELETE FROM events WHERE id = ?', args: [eventId] })
  if (c.req.header('HX-Request') === 'true') {
    return c.body('', 200)
  }
  return c.redirect('/events')
})
