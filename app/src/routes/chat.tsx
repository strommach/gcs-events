import crypto from 'node:crypto'
import { Hono } from 'hono'
import type { FC } from 'hono/jsx'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import { getEventRole } from '../lib/permissions.js'
import type { AppEnv, EventMember, MemberRole, MessageItem } from '../types.js'
import { RoleBadge, formatDateTime } from '../views/components.js'
import { getEventMembers } from './members.js'

export const chatRoutes = new Hono<AppEnv>()

chatRoutes.use('*', requireAuth)

async function loadVisibleMessages(eventId: string, userId: string): Promise<MessageItem[]> {
  const res = await db.execute({
    sql: `SELECT m.id, m.event_id, m.sender_id, m.recipient_id, m.content, m.created_at,
                 su.name AS sender_name,
                 sm.role AS sender_role,
                 ru.name AS recipient_name
          FROM messages m
          JOIN users su ON su.id = m.sender_id
          LEFT JOIN event_members sm ON sm.event_id = m.event_id AND sm.user_id = m.sender_id
          LEFT JOIN users ru ON ru.id = m.recipient_id
          WHERE m.event_id = ?
            AND (m.recipient_id IS NULL OR m.sender_id = ? OR m.recipient_id = ?)
          ORDER BY m.created_at ASC
          LIMIT 100`,
    args: [eventId, userId, userId],
  })

  return res.rows.map((r) => ({
    id: String(r.id),
    event_id: String(r.event_id),
    sender_id: String(r.sender_id),
    sender_name: String(r.sender_name),
    sender_role: r.sender_role ? (String(r.sender_role) as MemberRole) : null,
    recipient_id: r.recipient_id ? String(r.recipient_id) : null,
    recipient_name: r.recipient_name ? String(r.recipient_name) : null,
    content: String(r.content),
    created_at: String(r.created_at),
  }))
}

const ChatMessagesList: FC<{
  eventId: string
  messages: MessageItem[]
  currentUserId: string
}> = ({ eventId, messages, currentUserId }) => (
  <div
    id="chat-messages"
    class="chat-messages"
    hx-get={`/events/${eventId}/messages`}
    hx-trigger="every 5s"
    hx-swap="outerHTML"
  >
    {messages.length === 0 ? (
      <div class="empty-state" style="padding: 24px 12px;">
        Aún no hay mensajes en este evento. Escribe el primero abajo.
      </div>
    ) : (
      messages.map((m) => {
        const isMine = m.sender_id === currentUserId
        const isDirect = Boolean(m.recipient_id)
        return (
          <div class={`chat-msg ${isMine ? 'mine' : ''} ${isDirect ? 'direct' : ''}`}>
            <div class="chat-msg-meta">
              <strong style="color: var(--color-text);">{isMine ? 'Tú' : m.sender_name}</strong>
              {m.sender_role && <RoleBadge role={m.sender_role} />}
              {isDirect ? (
                <span class="badge badge-review">
                  Privado → {m.recipient_id === currentUserId ? 'Ti' : m.recipient_name}
                </span>
              ) : (
                <span>· Grupal</span>
              )}
              <span>· {formatDateTime(m.created_at)}</span>
            </div>
            <div class="chat-msg-body">{m.content}</div>
          </div>
        )
      })
    )}
  </div>
)

const ChatSection: FC<{
  eventId: string
  messages: MessageItem[]
  members: EventMember[]
  currentUserId: string
}> = ({ eventId, messages, members, currentUserId }) => {
  const otherMembers = members.filter((m) => m.user_id !== currentUserId)
  const staffAndOrganizers = otherMembers.filter(
    (m) => m.role === 'organizer' || m.role === 'staff',
  )
  const regularMembers = otherMembers.filter((m) => m.role === 'member')

  return (
    <div id="event-chat-section" class="card chat-box">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <h3 class="card-title">Chat del evento</h3>
          <p class="muted" style="margin: 2px 0 0; font-size: 12.5px;">
            Envía mensajes al canal grupal del evento o directamente al organizador / staff.
          </p>
        </div>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          hx-get={`/events/${eventId}/messages`}
          hx-target="#chat-messages"
          hx-swap="outerHTML"
        >
          Actualizar
        </button>
      </div>

      <ChatMessagesList eventId={eventId} messages={messages} currentUserId={currentUserId} />

      <form
        class="chat-form"
        hx-post={`/events/${eventId}/messages`}
        hx-target="#chat-messages"
        hx-swap="outerHTML"
        hx-on--after-request="if(event.detail.successful) this.reset()"
      >
        <div style="min-width: 210px;">
          <label class="form-label" for="chat-recipient" style="font-size: 12px; margin-bottom: 4px;">
            Destinatario
          </label>
          <select id="chat-recipient" name="recipient_id" class="select">
            <option value="">Todos en el evento (Grupal)</option>
            {staffAndOrganizers.length > 0 && (
              <optgroup label="Organizador y Staff (Privado)">
                {staffAndOrganizers.map((m) => (
                  <option value={m.user_id}>
                    {m.user_name} ({m.role === 'organizer' ? 'Organizador' : 'Staff'})
                  </option>
                ))}
              </optgroup>
            )}
            {regularMembers.length > 0 && (
              <optgroup label="Miembros (Privado)">
                {regularMembers.map((m) => (
                  <option value={m.user_id}>{m.user_name}</option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <div style="flex: 1; min-width: 240px;">
          <label class="form-label" for="chat-content" style="font-size: 12px; margin-bottom: 4px;">
            Mensaje
          </label>
          <input
            id="chat-content"
            name="content"
            type="text"
            class="input"
            required
            maxlength={1000}
            placeholder="Escribe un mensaje..."
          />
        </div>

        <button type="submit" class="btn btn-primary">
          Enviar
        </button>
      </form>
    </div>
  )
}

chatRoutes.get('/events/:id/chat', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!role) {
    return c.html(
      <div id="event-chat-section" class="card empty-state">
        Únete al evento para participar en el chat.
      </div>,
    )
  }

  const [messages, members] = await Promise.all([
    loadVisibleMessages(eventId, user.id),
    getEventMembers(eventId),
  ])

  return c.html(
    <ChatSection
      eventId={eventId}
      messages={messages}
      members={members}
      currentUserId={user.id}
    />,
  )
})

chatRoutes.get('/events/:id/messages', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!role) return c.text('No autorizado', 403)

  const messages = await loadVisibleMessages(eventId, user.id)
  return c.html(<ChatMessagesList eventId={eventId} messages={messages} currentUserId={user.id} />)
})

chatRoutes.post('/events/:id/messages', async (c) => {
  const user = c.get('user')!
  const eventId = c.req.param('id')
  const role = await getEventRole(eventId, user.id)
  if (!role) return c.text('Debes ser miembro del evento para enviar mensajes.', 403)

  const body = await c.req.parseBody()
  const content = String(body.content ?? '').trim()
  const recipientIdRaw = String(body.recipient_id ?? '').trim()
  let recipientId: string | null = recipientIdRaw || null

  if (!content) {
    const messages = await loadVisibleMessages(eventId, user.id)
    return c.html(
      <ChatMessagesList eventId={eventId} messages={messages} currentUserId={user.id} />,
    )
  }

  if (recipientId) {
    const recipientRole = await getEventRole(eventId, recipientId)
    if (!recipientRole) {
      recipientId = null
    }
  }

  await db.execute({
    sql: `INSERT INTO messages (id, event_id, sender_id, recipient_id, content)
          VALUES (?, ?, ?, ?, ?)`,
    args: [crypto.randomUUID(), eventId, user.id, recipientId, content],
  })

  const messages = await loadVisibleMessages(eventId, user.id)
  return c.html(<ChatMessagesList eventId={eventId} messages={messages} currentUserId={user.id} />)
})
