import crypto from 'node:crypto'
import { Hono } from 'hono'
import type { FC } from 'hono/jsx'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import { getEventRole, isOrganizer } from '../lib/permissions.js'
import type { AppEnv, EventMember, MemberRole } from '../types.js'
import { RoleBadge } from '../views/components.js'

export const membersRoutes = new Hono<AppEnv>()

membersRoutes.use('*', requireAuth)

export async function getEventMembers(eventId: string): Promise<EventMember[]> {
  const res = await db.execute({
    sql: `SELECT em.id, em.event_id, em.user_id, em.role, em.created_at,
                 u.name AS user_name, u.email AS user_email, u.company AS user_company
          FROM event_members em
          JOIN users u ON u.id = em.user_id
          WHERE em.event_id = ?
          ORDER BY
            CASE em.role WHEN 'organizer' THEN 1 WHEN 'staff' THEN 2 ELSE 3 END,
            u.name ASC`,
    args: [eventId],
  })

  return res.rows.map((r) => ({
    id: String(r.id),
    event_id: String(r.event_id),
    user_id: String(r.user_id),
    role: String(r.role) as MemberRole,
    user_name: String(r.user_name),
    user_email: String(r.user_email),
    user_company: String(r.user_company ?? ''),
    created_at: String(r.created_at),
  }))
}

export async function getAvailableUsers(
  eventId: string,
): Promise<{ id: string; name: string; email: string }[]> {
  const res = await db.execute({
    sql: `SELECT u.id, u.name, u.email
          FROM users u
          WHERE u.id NOT IN (SELECT user_id FROM event_members WHERE event_id = ?)
          ORDER BY u.name ASC`,
    args: [eventId],
  })
  return res.rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
  }))
}

export const MembersPanel: FC<{
  eventId: string
  members: EventMember[]
  availableUsers: { id: string; name: string; email: string }[]
  canManage: boolean
  feedback?: { type: 'error' | 'success'; text: string }
}> = ({ eventId, members, availableUsers, canManage, feedback }) => (
  <div id="members-panel">
    {feedback && (
      <div class={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
        {feedback.text}
      </div>
    )}

    {canManage && (
      <div class="card" style="margin-bottom: 16px;">
        <h3 class="card-title" style="margin-bottom: 12px;">
          Agregar miembro al evento
        </h3>
        <form
          class="inline-form"
          hx-post={`/events/${eventId}/members`}
          hx-target="#members-panel"
          hx-swap="outerHTML"
        >
          <input
            class="input"
            style="flex: 1; min-width: 220px;"
            type="email"
            name="email"
            list="available-users-list"
            required
            placeholder="Correo del usuario registrado..."
          />
          <datalist id="available-users-list">
            {availableUsers.map((u) => (
              <option value={u.email}>{u.name}</option>
            ))}
          </datalist>
          <select class="select" style="width: 150px;" name="role">
            <option value="member">Miembro</option>
            <option value="staff">Staff</option>
          </select>
          <button type="submit" class="btn btn-primary">
            + Agregar
          </button>
        </form>
        <p class="muted" style="margin: 8px 0 0; font-size: 12.5px;">
          También puedes promover a cualquier miembro que se haya unido desde Explorar a rol Staff.
        </p>
      </div>
    )}

    <div class="card card-flush">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Empresa / Área</th>
              <th>Rol</th>
              {canManage && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr>
                <td style="font-weight: 500;">{m.user_name}</td>
                <td>{m.user_email}</td>
                <td>{m.user_company || '—'}</td>
                <td>
                  <RoleBadge role={m.role} />
                </td>
                {canManage && (
                  <td>
                    {m.role === 'organizer' ? (
                      <span class="muted" style="font-size: 12.5px;">
                        Organizador principal
                      </span>
                    ) : (
                      <div class="actions-cell">
                        <form
                          hx-post={`/events/${eventId}/members/${m.id}/role`}
                          hx-target="#members-panel"
                          hx-swap="outerHTML"
                          style="margin:0; display:inline-flex; gap:6px;"
                        >
                          <select
                            name="role"
                            class="select"
                            style="padding: 4px 8px; font-size: 12.5px; width: auto;"
                            hx-post={`/events/${eventId}/members/${m.id}/role`}
                            hx-target="#members-panel"
                            hx-swap="outerHTML"
                          >
                            <option value="member" selected={m.role === 'member'}>
                              Miembro
                            </option>
                            <option value="staff" selected={m.role === 'staff'}>
                              Staff
                            </option>
                          </select>
                        </form>
                        <button
                          type="button"
                          class="btn-icon btn-icon-danger"
                          hx-delete={`/events/${eventId}/members/${m.id}`}
                          hx-target="#members-panel"
                          hx-swap="outerHTML"
                          hx-confirm={`¿Quitar a ${m.user_name} de este evento?`}
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)

membersRoutes.post('/events/:id/members', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!isOrganizer(role)) {
    return c.text('Solo el organizador puede gestionar miembros.', 403)
  }

  const body = await c.req.parseBody()
  const email = String(body.email ?? '').trim().toLowerCase()
  const memberRole: MemberRole = body.role === 'staff' ? 'staff' : 'member'

  const renderPanel = async (feedback?: { type: 'error' | 'success'; text: string }) => {
    const [members, availableUsers] = await Promise.all([
      getEventMembers(eventId),
      getAvailableUsers(eventId),
    ])
    return c.html(
      <MembersPanel
        eventId={eventId}
        members={members}
        availableUsers={availableUsers}
        canManage={true}
        feedback={feedback}
      />,
    )
  }

  const userRes = await db.execute({
    sql: 'SELECT id, name FROM users WHERE email = ? LIMIT 1',
    args: [email],
  })
  const targetUser = userRes.rows[0]
  if (!targetUser) {
    return renderPanel({
      type: 'error',
      text: `No se encontró ningún usuario registrado con el correo "${email}".`,
    })
  }

  const existing = await db.execute({
    sql: 'SELECT id FROM event_members WHERE event_id = ? AND user_id = ? LIMIT 1',
    args: [eventId, String(targetUser.id)],
  })
  if (existing.rows.length > 0) {
    return renderPanel({
      type: 'error',
      text: `${String(targetUser.name)} ya pertenece a este evento.`,
    })
  }

  await db.execute({
    sql: 'INSERT INTO event_members (id, event_id, user_id, role) VALUES (?, ?, ?, ?)',
    args: [crypto.randomUUID(), eventId, String(targetUser.id), memberRole],
  })

  return renderPanel({
    type: 'success',
    text: `${String(targetUser.name)} fue agregado como ${memberRole === 'staff' ? 'Staff' : 'Miembro'}.`,
  })
})

membersRoutes.post('/events/:id/members/:memberId/role', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const memberId = c.req.param('memberId')
  const role = await getEventRole(eventId, user.id)
  if (!isOrganizer(role)) {
    return c.text('No autorizado', 403)
  }

  const body = await c.req.parseBody()
  const newRole: MemberRole = body.role === 'staff' ? 'staff' : 'member'

  await db.execute({
    sql: "UPDATE event_members SET role = ? WHERE id = ? AND event_id = ? AND role != 'organizer'",
    args: [newRole, memberId, eventId],
  })

  const [members, availableUsers] = await Promise.all([
    getEventMembers(eventId),
    getAvailableUsers(eventId),
  ])
  return c.html(
    <MembersPanel
      eventId={eventId}
      members={members}
      availableUsers={availableUsers}
      canManage={true}
      feedback={{ type: 'success', text: 'Rol actualizado correctamente.' }}
    />,
  )
})

membersRoutes.delete('/events/:id/members/:memberId', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const memberId = c.req.param('memberId')
  const role = await getEventRole(eventId, user.id)
  if (!isOrganizer(role)) {
    return c.text('No autorizado', 403)
  }

  await db.execute({
    sql: "DELETE FROM event_members WHERE id = ? AND event_id = ? AND role != 'organizer'",
    args: [memberId, eventId],
  })

  const [members, availableUsers] = await Promise.all([
    getEventMembers(eventId),
    getAvailableUsers(eventId),
  ])
  return c.html(
    <MembersPanel
      eventId={eventId}
      members={members}
      availableUsers={availableUsers}
      canManage={true}
      feedback={{ type: 'success', text: 'Miembro eliminado del evento.' }}
    />,
  )
})
