import assert from 'node:assert/strict'
import { initSchema } from './db/schema.js'
import { seedIfEmpty } from './db/seed.js'
import { app } from './index.js'

function extractCookie(res: Response): string {
  const raw = res.headers.get('set-cookie') || ''
  return raw.split(';')[0] || ''
}

async function run() {
  await initSchema()
  await seedIfEmpty()

  // 1. Health & static assets
  const health = await app.request('/health')
  assert.equal(health.status, 200)
  const htmx = await app.request('/static/htmx.min.js')
  assert.equal(htmx.status, 200)

  // 2. Unauthenticated redirect to /login
  const anon = await app.request('/')
  assert.equal(anon.status, 302)
  assert.equal(anon.headers.get('location'), '/login')

  // 3. Login as organizer Mariana Danae
  const orgLogin = await app.request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      email: 'mariana.danae@gcs.com',
      password: 'gcs2026',
    }),
  })
  assert.equal(orgLogin.status, 302)
  const orgCookie = extractCookie(orgLogin)
  assert.ok(orgCookie.startsWith('gcs_session='), 'Organizer session cookie missing')

  // 4. Create a Published event
  const createEv = await app.request('/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: orgCookie,
    },
    body: new URLSearchParams({
      title: 'Evento Prueba E2E',
      description: 'Descripción de verificación integral',
      start_date: '2026-12-20',
      end_date: '2026-12-21',
      location: 'Virtual · Teams',
      status: 'Published',
    }),
  })
  assert.equal(createEv.status, 302)
  const eventLocation = createEv.headers.get('location') || ''
  assert.ok(eventLocation.startsWith('/events/'), 'Expected redirect to new event detail')
  const eventId = eventLocation.replace('/events/', '')

  // 5. Signup as new user & join Published event from /explore
  const signup = await app.request('/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      name: 'Carlos Nuevo',
      email: 'carlos.nuevo@gcs.com',
      company: 'GCS',
      password: 'password123',
      confirmPassword: 'password123',
    }),
  })
  assert.equal(signup.status, 302)
  const memberCookie = extractCookie(signup)

  const explore = await app.request('/explore', { headers: { Cookie: memberCookie } })
  assert.equal(explore.status, 200)
  assert.ok((await explore.text()).includes('Evento Prueba E2E'))

  const join = await app.request(`/events/${eventId}/join`, {
    method: 'POST',
    headers: { Cookie: memberCookie, 'HX-Request': 'true' },
  })
  assert.equal(join.status, 200)
  assert.ok((await join.text()).includes('Abrir evento'))

  // 6. Organizer views members tab and promotes Carlos to staff
  const membersTab = await app.request(`/events/${eventId}?tab=members`, {
    headers: { Cookie: orgCookie },
  })
  const membersHtml = await membersTab.text()
  assert.ok(membersHtml.includes('Carlos Nuevo'))
  const memberIdMatch = membersHtml.match(
    new RegExp(`/events/${eventId}/members/([^/]+)/role`),
  )
  assert.ok(memberIdMatch, 'Expected role update endpoint for new member')
  const memberRowId = memberIdMatch[1]

  const promote = await app.request(`/events/${eventId}/members/${memberRowId}/role`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: orgCookie,
    },
    body: new URLSearchParams({ role: 'staff' }),
  })
  assert.equal(promote.status, 200)
  assert.ok((await promote.text()).includes('Staff'))

  // 7. Organizer creates a task and checks /tasks
  const createTask = await app.request(`/events/${eventId}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: orgCookie,
    },
    body: new URLSearchParams({
      title: 'Verificar audio y enlace',
      status: 'Pending',
      priority: 'High',
      due_date: '2026-12-19',
      assigned_to: 'user-mariana-danae',
    }),
  })
  assert.equal(createTask.status, 200)
  assert.ok((await createTask.text()).includes('Verificar audio y enlace'))

  const globalTasks = await app.request('/tasks', { headers: { Cookie: orgCookie } })
  assert.equal(globalTasks.status, 200)
  assert.ok((await globalTasks.text()).includes('Verificar audio y enlace'))

  // 8. Chat: group message + private direct message to organizer
  const groupMsg = await app.request(`/events/${eventId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: memberCookie,
    },
    body: new URLSearchParams({
      content: 'Mensaje grupal visible para todos',
      recipient_id: '',
    }),
  })
  assert.equal(groupMsg.status, 200)
  assert.ok((await groupMsg.text()).includes('Mensaje grupal visible para todos'))

  const directMsg = await app.request(`/events/${eventId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: memberCookie,
    },
    body: new URLSearchParams({
      content: 'Mensaje privado solo para la organizadora',
      recipient_id: 'user-mariana-danae',
    }),
  })
  assert.equal(directMsg.status, 200)
  assert.ok((await directMsg.text()).includes('Mensaje privado solo para la organizadora'))

  // 9. Third user joins and must see group message, NOT private direct message
  const angieLogin = await app.request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      email: 'mariana.angie@gcs.com',
      password: 'gcs2026',
    }),
  })
  const angieCookie = extractCookie(angieLogin)
  await app.request(`/events/${eventId}/join`, {
    method: 'POST',
    headers: { Cookie: angieCookie },
  })
  const angieMessages = await app.request(`/events/${eventId}/messages`, {
    headers: { Cookie: angieCookie },
  })
  const angieText = await angieMessages.text()
  assert.ok(angieText.includes('Mensaje grupal visible para todos'))
  assert.ok(!angieText.includes('Mensaje privado solo para la organizadora'))

  console.log('ALL E2E SMOKE TESTS PASSED!')
}

run().catch((err) => {
  console.error('SMOKE TEST FAILED:', err)
  process.exit(1)
})
