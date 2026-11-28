import { db } from '../db/client.js'
import type { MemberRole } from '../types.js'

export async function getEventRole(eventId: string, userId: string): Promise<MemberRole | null> {
  const res = await db.execute({
    sql: 'SELECT role FROM event_members WHERE event_id = ? AND user_id = ? LIMIT 1',
    args: [eventId, userId],
  })
  const row = res.rows[0]
  return row ? (String(row.role) as MemberRole) : null
}

export function isOrganizer(role: MemberRole | null): boolean {
  return role === 'organizer'
}

export function isStaffOrOrganizer(role: MemberRole | null): boolean {
  return role === 'organizer' || role === 'staff'
}
