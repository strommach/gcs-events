import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import fs from 'node:fs'
import path from 'node:path'
import { dbMode } from './db/client.js'
import { initSchema } from './db/schema.js'
import { seedIfEmpty } from './db/seed.js'
import { sessionMiddleware } from './lib/auth.js'
import { authRoutes } from './routes/auth.js'
import { chatRoutes } from './routes/chat.js'
import { eventDetailRoutes } from './routes/event-detail.js'
import { eventsRoutes } from './routes/events.js'
import { exploreRoutes } from './routes/explore.js'
import { homeRoutes } from './routes/home.js'
import { membersRoutes } from './routes/members.js'
import { tasksRoutes } from './routes/tasks.js'
import type { AppEnv } from './types.js'

export const app = new Hono<AppEnv>()

// Serve local htmx.min.js from node_modules
const htmxPath = path.resolve(process.cwd(), 'node_modules/htmx.org/dist/htmx.min.js')
app.get('/static/htmx.min.js', (c) => {
  const js = fs.readFileSync(htmxPath, 'utf-8')
  return c.body(js, 200, {
    'Content-Type': 'application/javascript; charset=utf-8',
    'Cache-Control': 'public, max-age=86400',
  })
})

// Serve static CSS & JS from app/public
app.use(
  '/static/*',
  serveStatic({
    root: './public',
    rewriteRequestPath: (p) => p.replace(/^\/static/, ''),
  }),
)

app.get('/health', (c) => c.json({ ok: true, dbMode }))

// Session middleware on all app routes
app.use('*', sessionMiddleware)

// Routes
app.route('/', authRoutes)
app.route('/', homeRoutes)
app.route('/', eventsRoutes)
app.route('/', exploreRoutes)
app.route('/', eventDetailRoutes)
app.route('/', membersRoutes)
app.route('/', tasksRoutes)
app.route('/', chatRoutes)

const port = Number(process.env.PORT || 3000)

async function main() {
  await initSchema()
  await seedIfEmpty()
  serve({ fetch: app.fetch, port }, (info) => {
    console.log(`GCS Events running on http://localhost:${info.port} (db: ${dbMode})`)
  })
}

if (process.env.NODE_ENV !== 'test') {
  main().catch((err) => {
    console.error('Failed to start server:', err)
    process.exit(1)
  })
}
