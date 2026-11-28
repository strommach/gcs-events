import crypto from 'node:crypto'
import { Hono } from 'hono'
import { db } from '../db/client.js'
import { createSession, destroySession, hashPassword, verifyPassword } from '../lib/auth.js'
import type { AppEnv } from '../types.js'
import { AuthLayout } from '../views/layout.js'

export const authRoutes = new Hono<AppEnv>()

authRoutes.get('/login', (c) => {
  if (c.get('user')) return c.redirect('/')
  return c.html(
    <AuthLayout title="Iniciar sesión">
      <div class="auth-header">
        <h1>GCS</h1>
        <p>Inicia sesión con tu correo y contraseña</p>
      </div>
      <form method="post" action="/login">
        <div class="form-group">
          <label class="form-label" for="email">
            Correo electrónico
          </label>
          <input
            class="input"
            id="email"
            name="email"
            type="email"
            required
            autocomplete="email"
            placeholder="nombre@gcs.com"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="password">
            Contraseña
          </label>
          <input
            class="input"
            id="password"
            name="password"
            type="password"
            required
            autocomplete="current-password"
            placeholder="••••••••"
          />
        </div>
        <button type="submit" class="btn btn-primary btn-block">
          Iniciar sesión
        </button>
      </form>
      <div class="auth-footer">
        ¿No tienes cuenta? <a href="/signup">Crear cuenta</a>
      </div>
      <div class="card" style="margin-top: 22px; padding: 12px 14px; font-size: 12.5px;">
        <strong style="display:block; margin-bottom:6px;">Cuentas demo (clave: <code>gcs2026</code>)</strong>
        <div class="muted">
          Organizadora: <code>mariana.danae@gcs.com</code><br />
          Staff: <code>diego.kaliz@gcs.com</code><br />
          Miembro: <code>mariana.angie@gcs.com</code>
        </div>
      </div>
    </AuthLayout>,
  )
})

authRoutes.post('/login', async (c) => {
  const body = await c.req.parseBody()
  const email = String(body.email ?? '').trim().toLowerCase()
  const password = String(body.password ?? '')

  const renderError = (msg: string) =>
    c.html(
      <AuthLayout title="Iniciar sesión">
        <div class="auth-header">
          <h1>GCS</h1>
          <p>Inicia sesión con tu correo y contraseña</p>
        </div>
        <div class="alert alert-error">{msg}</div>
        <form method="post" action="/login">
          <div class="form-group">
            <label class="form-label" for="email">
              Correo electrónico
            </label>
            <input
              class="input"
              id="email"
              name="email"
              type="email"
              value={email}
              required
              autocomplete="email"
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="password">
              Contraseña
            </label>
            <input
              class="input"
              id="password"
              name="password"
              type="password"
              required
              autocomplete="current-password"
            />
          </div>
          <button type="submit" class="btn btn-primary btn-block">
            Iniciar sesión
          </button>
        </form>
        <div class="auth-footer">
          ¿No tienes cuenta? <a href="/signup">Crear cuenta</a>
        </div>
      </AuthLayout>,
      400,
    )

  if (!email || !password) {
    return renderError('Ingresa tu correo y contraseña.')
  }

  const res = await db.execute({
    sql: 'SELECT id, password_hash FROM users WHERE email = ? LIMIT 1',
    args: [email],
  })

  const row = res.rows[0]
  if (!row || !verifyPassword(password, String(row.password_hash))) {
    return renderError('Correo o contraseña incorrectos.')
  }

  await createSession(c, String(row.id))
  return c.redirect('/')
})

authRoutes.get('/signup', (c) => {
  if (c.get('user')) return c.redirect('/')
  return c.html(
    <AuthLayout title="Crear cuenta">
      <div class="auth-header">
        <h1>Crear cuenta</h1>
        <p>Únete a GCS Events para gestionar o participar en eventos</p>
      </div>
      <form method="post" action="/signup">
        <div class="form-group">
          <label class="form-label" for="name">
            Nombre completo
          </label>
          <input
            class="input"
            id="name"
            name="name"
            type="text"
            required
            placeholder="Mariana Danae"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="email">
            Correo electrónico
          </label>
          <input
            class="input"
            id="email"
            name="email"
            type="email"
            required
            autocomplete="email"
            placeholder="nombre@gcs.com"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="company">
            Empresa / Área (opcional)
          </label>
          <input
            class="input"
            id="company"
            name="company"
            type="text"
            placeholder="Global Consultancy Services"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="password">
            Contraseña
          </label>
          <input
            class="input"
            id="password"
            name="password"
            type="password"
            required
            minlength={6}
            placeholder="Mínimo 6 caracteres"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="confirmPassword">
            Confirmar contraseña
          </label>
          <input
            class="input"
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            minlength={6}
            placeholder="Repite tu contraseña"
          />
        </div>
        <button type="submit" class="btn btn-primary btn-block">
          Registrarme
        </button>
      </form>
      <div class="auth-footer">
        ¿Ya tienes cuenta? <a href="/login">Iniciar sesión</a>
      </div>
    </AuthLayout>,
  )
})

authRoutes.post('/signup', async (c) => {
  const body = await c.req.parseBody()
  const name = String(body.name ?? '').trim()
  const email = String(body.email ?? '').trim().toLowerCase()
  const company = String(body.company ?? '').trim()
  const password = String(body.password ?? '')
  const confirmPassword = String(body.confirmPassword ?? '')

  const renderError = (msg: string) =>
    c.html(
      <AuthLayout title="Crear cuenta">
        <div class="auth-header">
          <h1>Crear cuenta</h1>
          <p>Únete a GCS Events para gestionar o participar en eventos</p>
        </div>
        <div class="alert alert-error">{msg}</div>
        <form method="post" action="/signup">
          <div class="form-group">
            <label class="form-label" for="name">
              Nombre completo
            </label>
            <input class="input" id="name" name="name" type="text" value={name} required />
          </div>
          <div class="form-group">
            <label class="form-label" for="email">
              Correo electrónico
            </label>
            <input class="input" id="email" name="email" type="email" value={email} required />
          </div>
          <div class="form-group">
            <label class="form-label" for="company">
              Empresa / Área (opcional)
            </label>
            <input class="input" id="company" name="company" type="text" value={company} />
          </div>
          <div class="form-group">
            <label class="form-label" for="password">
              Contraseña
            </label>
            <input class="input" id="password" name="password" type="password" required minlength={6} />
          </div>
          <div class="form-group">
            <label class="form-label" for="confirmPassword">
              Confirmar contraseña
            </label>
            <input
              class="input"
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minlength={6}
            />
          </div>
          <button type="submit" class="btn btn-primary btn-block">
            Registrarme
          </button>
        </form>
        <div class="auth-footer">
          ¿Ya tienes cuenta? <a href="/login">Iniciar sesión</a>
        </div>
      </AuthLayout>,
      400,
    )

  if (!name || !email || !password) {
    return renderError('Completa todos los campos obligatorios.')
  }
  if (password.length < 6) {
    return renderError('La contraseña debe tener al menos 6 caracteres.')
  }
  if (password !== confirmPassword) {
    return renderError('Las contraseñas no coinciden.')
  }

  const existing = await db.execute({
    sql: 'SELECT id FROM users WHERE email = ? LIMIT 1',
    args: [email],
  })
  if (existing.rows.length > 0) {
    return renderError('Ya existe una cuenta registrada con ese correo.')
  }

  const userId = crypto.randomUUID()
  await db.execute({
    sql: 'INSERT INTO users (id, name, email, company, password_hash) VALUES (?, ?, ?, ?, ?)',
    args: [userId, name, email, company, hashPassword(password)],
  })

  await createSession(c, userId)
  return c.redirect('/')
})

authRoutes.post('/logout', async (c) => {
  await destroySession(c)
  return c.redirect('/login')
})
