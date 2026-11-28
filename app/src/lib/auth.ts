import crypto from 'node:crypto'
import type { Context, Next } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { db } from '../db/client.js'
import type { AppEnv, User } from '../types.js'

const SESSION_COOKIE = 'gcs_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':')
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  const keyBuf = Buffer.from(keyHex, 'hex')
  const derived = crypto.scryptSync(password, salt, 64)
  if (keyBuf.length !== derived.length) return false
  return crypto.timingSafeEqual(keyBuf, derived)
}

export async function createSession(c: Context<AppEnv>, userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString()
  await db.execute({
    sql: 'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)',
    args: [token, userId, expiresAt],
  })
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  })
  return token
}

export async function destroySession(c: Context<AppEnv>): Promise<void> {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) {
    await db.execute({ sql: 'DELETE FROM sessions WHERE id = ?', args: [token] })
  }
  deleteCookie(c, SESSION_COOKIE, { path: '/' })
}

export async function sessionMiddleware(c: Context<AppEnv>, next: Next) {
  const token = getCookie(c, SESSION_COOKIE)
  if (!token) {
    c.set('user', null)
    return next()
  }

  const res = await db.execute({
    sql: `SELECT u.id, u.name, u.email, u.company, u.created_at, s.expires_at
          FROM sessions s
          JOIN users u ON u.id = s.user_id
          WHERE s.id = ?
          LIMIT 1`,
    args: [token],
  })

  const row = res.rows[0]
  if (!row || String(row.expires_at) < new Date().toISOString()) {
    if (row) {
      await db.execute({ sql: 'DELETE FROM sessions WHERE id = ?', args: [token] })
    }
    c.set('user', null)
    return next()
  }

  const user: User = {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    company: String(row.company ?? ''),
    created_at: String(row.created_at),
  }
  c.set('user', user)
  return next()
}

export async function requireAuth(c: Context<AppEnv>, next: Next) {
  const user = c.get('user')
  if (!user) {
    if (c.req.header('HX-Request') === 'true') {
      c.header('HX-Redirect', '/login')
      return c.body(null, 401)
    }
    return c.redirect('/login')
  }
  return next()
}
