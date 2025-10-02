import { type NextRequest, NextResponse } from "next/server"

interface Notification {
  id: string
  title: string
  message: string
  type: string
  recipients: string
  status: string
  createdAt: string
  sentAt?: string // Made optional to handle scheduled notifications
  scheduledFor?: string
}

// Mock notification store
const notifications: Notification[] = [
  {
    id: "1",
    title: "System Maintenance",
    message: "The platform will undergo maintenance on Sunday from 2-4 AM.",
    type: "warning",
    recipients: "all",
    status: "sent",
    createdAt: "2024-01-15T10:00:00Z",
    sentAt: "2024-01-15T10:00:00Z",
  },
]

export async function GET() {
  return NextResponse.json({ notifications })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, message, type, recipients, scheduledFor } = body

    const newNotification: Notification = {
      id: Date.now().toString(),
      title,
      message,
      type: type || "info",
      recipients: recipients || "all",
      status: scheduledFor ? "scheduled" : "sent",
      createdAt: new Date().toISOString(),
      scheduledFor,
      ...(scheduledFor ? {} : { sentAt: new Date().toISOString() }), // Only add sentAt if not scheduled
    }

    notifications.push(newNotification)

    // In production, you would:
    // 1. Store in database
    // 2. Send to notification service
    // 3. Handle scheduling

    return NextResponse.json({ notification: newNotification }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create notification" }, { status: 500 })
  }
}
