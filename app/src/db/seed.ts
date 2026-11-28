import { db } from './client.js'
import { initSchema } from './schema.js'
import { hashPassword } from '../lib/auth.js'

const DEMO_USERS = [
  {
    id: 'user-mariana-danae',
    name: 'Mariana Danae',
    email: 'mariana.danae@gcs.com',
    company: 'GCS · Dirección de Eventos',
    password: 'gcs2026',
  },
  {
    id: 'user-diego-kaliz',
    name: 'Diego Kaliz',
    email: 'diego.kaliz@gcs.com',
    company: 'GCS · Operaciones',
    password: 'gcs2026',
  },
  {
    id: 'user-orlando-daniel',
    name: 'Orlando Daniel',
    email: 'orlando.daniel@gcs.com',
    company: 'GCS · Tecnología',
    password: 'gcs2026',
  },
  {
    id: 'user-mariana-angie',
    name: 'Mariana Angie',
    email: 'mariana.angie@gcs.com',
    company: 'GCS · Calidad y Agile',
    password: 'gcs2026',
  },
]

export async function seedIfEmpty(): Promise<boolean> {
  await initSchema()
  const existing = await db.execute('SELECT COUNT(*) AS c FROM users')
  if (Number(existing.rows[0]?.c ?? 0) > 0) {
    return false
  }

  for (const u of DEMO_USERS) {
    await db.execute({
      sql: 'INSERT OR IGNORE INTO users (id, name, email, company, password_hash) VALUES (?, ?, ?, ?, ?)',
      args: [u.id, u.name, u.email, u.company, hashPassword(u.password)],
    })
  }

  const events = [
    {
      id: 'evt-cumbre-2026',
      title: 'Cumbre Anual GCS 2026',
      description:
        'Encuentro corporativo anual de Global Consultancy Services para presentar resultados, hoja de ruta y talleres con clientes.',
      start_date: '2026-12-10',
      end_date: '2026-12-11',
      location: 'Presencial · Centro de Convenciones CDMX',
      status: 'Published',
      created_by: 'user-mariana-danae',
    },
    {
      id: 'evt-workshop-web',
      title: 'Workshop Técnico: Arquitectura Web Ligera',
      description:
        'Sesión práctica sobre HonoJS, HTMX y bases de datos SQLite en la nube con Turso. Abierto para que cualquier miembro se una.',
      start_date: '2026-12-15',
      end_date: '2026-12-15',
      location: 'Virtual · Microsoft Teams',
      status: 'Published',
      created_by: 'user-diego-kaliz',
    },
    {
      id: 'evt-reunion-q1',
      title: 'Planeación Ejecutiva Q1 2027',
      description: 'Reunión interna de coordinación de agenda y presupuesto operativo del próximo trimestre.',
      start_date: '2027-01-12',
      end_date: '2027-01-12',
      location: 'Híbrido · Sala Ejecutiva Piso 4',
      status: 'Draft',
      created_by: 'user-mariana-danae',
    },
  ]

  for (const ev of events) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO events
            (id, title, description, start_date, end_date, location, status, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        ev.id,
        ev.title,
        ev.description,
        ev.start_date,
        ev.end_date,
        ev.location,
        ev.status,
        ev.created_by,
      ],
    })
  }

  const memberships = [
    ['mem-1', 'evt-cumbre-2026', 'user-mariana-danae', 'organizer'],
    ['mem-2', 'evt-cumbre-2026', 'user-diego-kaliz', 'staff'],
    ['mem-3', 'evt-cumbre-2026', 'user-orlando-daniel', 'member'],
    ['mem-4', 'evt-workshop-web', 'user-diego-kaliz', 'organizer'],
    ['mem-5', 'evt-workshop-web', 'user-orlando-daniel', 'staff'],
    ['mem-6', 'evt-reunion-q1', 'user-mariana-danae', 'organizer'],
  ]

  for (const [id, eventId, userId, role] of memberships) {
    await db.execute({
      sql: 'INSERT OR IGNORE INTO event_members (id, event_id, user_id, role) VALUES (?, ?, ?, ?)',
      args: [id, eventId, userId, role],
    })
  }

  const tasks = [
    [
      'task-1',
      'evt-cumbre-2026',
      'Confirmar equipo de audio, pantallas y streaming',
      'InProgress',
      'High',
      '2026-12-05',
      'user-diego-kaliz',
    ],
    [
      'task-2',
      'evt-cumbre-2026',
      'Preparar credenciales y lista de acceso en recepción',
      'Pending',
      'Medium',
      '2026-12-08',
      'user-orlando-daniel',
    ],
    [
      'task-3',
      'evt-cumbre-2026',
      'Validar agenda final con dirección',
      'Completed',
      'Critical',
      '2026-11-26',
      'user-mariana-danae',
    ],
    [
      'task-4',
      'evt-workshop-web',
      'Compartir repositorio base y enlace de Teams',
      'Pending',
      'Medium',
      '2026-12-12',
      'user-orlando-daniel',
    ],
  ]

  for (const [id, eventId, title, status, priority, dueDate, assignedTo] of tasks) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO tasks
            (id, event_id, title, status, priority, due_date, assigned_to)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [id, eventId, title, status, priority, dueDate, assignedTo],
    })
  }

  const messages = [
    [
      'msg-1',
      'evt-cumbre-2026',
      'user-mariana-danae',
      null,
      '¡Bienvenidos al canal de la Cumbre Anual GCS 2026! Cualquier duda operativa la vemos por aquí.',
    ],
    [
      'msg-2',
      'evt-cumbre-2026',
      'user-diego-kaliz',
      null,
      'Ya quedé con el proveedor de audio para hacer pruebas el 9 de diciembre a las 10:00.',
    ],
    [
      'msg-3',
      'evt-cumbre-2026',
      'user-orlando-daniel',
      'user-mariana-danae',
      'Hola Mariana, ¿necesitas que también apoye como staff en el registro de bienvenida?',
    ],
  ]

  for (const [id, eventId, senderId, recipientId, content] of messages) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO messages
            (id, event_id, sender_id, recipient_id, content)
            VALUES (?, ?, ?, ?, ?)`,
      args: [id, eventId, senderId, recipientId, content],
    })
  }

  return true
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedIfEmpty()
    .then((seeded) => {
      console.log(seeded ? 'Seed completado con datos demo.' : 'La base de datos ya contiene usuarios.')
      process.exit(0)
    })
    .catch((err) => {
      console.error('Error al ejecutar seed:', err)
      process.exit(1)
    })
}
