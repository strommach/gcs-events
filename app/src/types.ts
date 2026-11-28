export type EventStatus = 'Draft' | 'Published' | 'InProgress' | 'Completed' | 'Cancelled'
export type MemberRole = 'organizer' | 'staff' | 'member'
export type TaskStatus = 'Pending' | 'InProgress' | 'Review' | 'Completed'
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical'

export const EVENT_STATUSES: EventStatus[] = [
  'Draft',
  'Published',
  'InProgress',
  'Completed',
  'Cancelled',
]

export const TASK_STATUSES: TaskStatus[] = ['Pending', 'InProgress', 'Review', 'Completed']

export const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Critical']

export const MEMBER_ROLES: MemberRole[] = ['organizer', 'staff', 'member']

export interface User {
  id: string
  name: string
  email: string
  company: string
  created_at: string
}

export interface EventItem {
  id: string
  title: string
  description: string
  start_date: string
  end_date: string
  location: string
  status: EventStatus
  created_by: string
  organizer_name?: string
  member_count?: number
  my_role?: MemberRole | null
  created_at: string
}

export interface EventMember {
  id: string
  event_id: string
  user_id: string
  role: MemberRole
  user_name: string
  user_email: string
  user_company: string
  created_at: string
}

export interface TaskItem {
  id: string
  event_id: string
  event_title?: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string
  assigned_to: string | null
  assignee_name?: string | null
  created_at: string
}

export interface MessageItem {
  id: string
  event_id: string
  sender_id: string
  sender_name: string
  sender_role?: MemberRole | null
  recipient_id: string | null
  recipient_name?: string | null
  content: string
  created_at: string
}

export interface AppEnv {
  Variables: {
    user: User | null
  }
}
