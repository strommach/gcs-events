import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import fs from 'node:fs'
import path from 'node:path'
import { dbMode } from './db/client.js'
import { initSchema } from './db/schema.js'
import { requireAuth, sessionMiddleware } from './lib/auth.js'
import { authRoutes } from './routes/auth.js'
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

// Public auth routes
app.route('/', authRoutes)

// Protected root placeholder (replaced in GCSEVE-55)
app.get('/', requireAuth, (c) => {
  const user = c.get('user')!
  return c.text(`GCS Events — Bienvenido, ${user.name}`)
})

const port = Number(process.env.PORT || 3000)

async function main() {
  await initSchema()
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
