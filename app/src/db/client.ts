import { createClient, type Client } from '@libsql/client'
import fs from 'node:fs'
import path from 'node:path'

function loadDotEnv(filePath: string): void {
  if (!fs.existsSync(filePath)) return
  const content = fs.readFileSync(filePath, 'utf-8')
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val
    }
  }
}

function readTursoSecretsFile(filePath: string): { url?: string; authToken?: string } {
  if (!fs.existsSync(filePath)) return {}
  const lines = fs
    .readFileSync(filePath, 'utf-8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  let url: string | undefined
  let authToken: string | undefined

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line.startsWith('libsql://') || line.startsWith('https://')) {
      url = line
    } else if (line.toLowerCase().startsWith('db url:')) {
      const rest = line.slice(7).trim()
      if (rest) url = rest
      else if (lines[i + 1]) url = lines[i + 1]
    } else if (line.toLowerCase().startsWith('token:')) {
      const rest = line.slice(6).trim()
      if (rest) authToken = rest
      else if (lines[i + 1]) authToken = lines[i + 1]
    }
  }

  return { url, authToken }
}

// Load .env from app/ or repo root if present
const cwd = process.cwd()
loadDotEnv(path.resolve(cwd, '.env'))
loadDotEnv(path.resolve(cwd, '..', '.env'))

function resolveDbConfig(): { url: string; authToken?: string; mode: 'turso' | 'local' } {
  if (process.env.USE_LOCAL_DB === '1') {
    const localUrl = process.env.LOCAL_DB_URL || 'file:local.db'
    return { url: localUrl, mode: 'local' }
  }

  let url = process.env.TURSO_DATABASE_URL
  let authToken = process.env.TURSO_AUTH_TOKEN

  if (!url || !authToken) {
    const candidates = [
      path.resolve(cwd, '../secrets/turso.token'),
      path.resolve(cwd, 'secrets/turso.token'),
    ]
    for (const candidate of candidates) {
      const parsed = readTursoSecretsFile(candidate)
      if (parsed.url && parsed.authToken) {
        url = url || parsed.url
        authToken = authToken || parsed.authToken
        break
      }
    }
  }

  if (url && !url.startsWith('file:')) {
    return { url, authToken, mode: 'turso' }
  }

  return { url: url || 'file:local.db', mode: 'local' }
}

const config = resolveDbConfig()
export const dbMode = config.mode

export const db: Client = createClient({
  url: config.url,
  authToken: config.authToken,
})
