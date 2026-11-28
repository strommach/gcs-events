import { Hono } from 'hono'
import { db } from '../db/client.js'
import { requireAuth } from '../lib/auth.js'
import type { AppEnv } from '../types.js'
import { Layout } from '../views/layout.js'

export const homeRoutes = new Hono<AppEnv>()

homeRoutes.get('/', requireAuth, async (c) => {
  const user = c.get('user')!

  const [myEventsRes, publishedRes, myTasksRes] = await Promise.all([
    db.execute({
      sql: 'SELECT COUNT(*) AS count FROM event_members WHERE user_id = ?',
      args: [user.id],
    }),
    db.execute({
      sql: "SELECT COUNT(*) AS count FROM events WHERE status = 'Published'",
      args: [],
    }),
    db.execute({
      sql: "SELECT COUNT(*) AS count FROM tasks WHERE assigned_to = ? AND status != 'Completed'",
      args: [user.id],
    }),
  ])

  const myEventsCount = Number(myEventsRes.rows[0]?.count ?? 0)
  const publishedCount = Number(publishedRes.rows[0]?.count ?? 0)
  const myPendingTasks = Number(myTasksRes.rows[0]?.count ?? 0)

  return c.html(
    <Layout title="Inicio" user={user} activeNav="home">
      <div class="page-header">
        <div>
          <h1 class="page-title">Global Consultancy Services</h1>
          <p class="page-subtitle">
            Bienvenido, {user.name}. Administra tus eventos, equipo, tareas y comunicación en un
            solo lugar.
          </p>
        </div>
        <a href="/events/new" class="btn btn-primary">
          + Nuevo Evento
        </a>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Mis eventos</div>
          <div class="stat-value">{myEventsCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Eventos publicados disponibles</div>
          <div class="stat-value">{publishedCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Mis tareas pendientes</div>
          <div class="stat-value">{myPendingTasks}</div>
        </div>
      </div>

      <div class="quick-links">
        <a href="/events" class="quick-link-card">
          <span class="quick-link-title">Eventos</span>
          <span class="quick-link-desc">
            Consulta, crea y edita los eventos donde participas u organizas.
          </span>
        </a>
        <a href="/explore" class="quick-link-card">
          <span class="quick-link-title">Explorar eventos publicados</span>
          <span class="quick-link-desc">
            Descubre eventos disponibles y únete como miembro con un clic.
          </span>
        </a>
        <a href="/tasks" class="quick-link-card">
          <span class="quick-link-title">Tareas</span>
          <span class="quick-link-desc">
            Revisa tus pendientes, prioridades y fechas límite por evento.
          </span>
        </a>
      </div>
    </Layout>,
  )
})
