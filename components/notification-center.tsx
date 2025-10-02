"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Bell, Send, Users, Calendar } from "lucide-react"

interface Notification {
  id: string
  title: string
  message: string
  type: "info" | "warning" | "success" | "error"
  recipients: "all" | "professors" | "students"
  scheduledFor?: string
  status: "draft" | "sent" | "scheduled"
  createdAt: string
}

export function NotificationCenter() {
  const [notifications] = useState<Notification[]>([
    {
      id: "1",
      title: "System Maintenance",
      message: "The platform will undergo maintenance on Sunday from 2-4 AM.",
      type: "warning",
      recipients: "all",
      status: "sent",
      createdAt: "2024-01-15",
    },
    {
      id: "2",
      title: "New Course Materials Available",
      message: "Updated materials for Commerce Law are now available in your dashboard.",
      type: "info",
      recipients: "students",
      status: "draft",
      createdAt: "2024-01-14",
    },
  ])

  const getTypeColor = (type: string) => {
    switch (type) {
      case "info":
        return "bg-blue-100 text-blue-800"
      case "warning":
        return "bg-yellow-100 text-yellow-800"
      case "success":
        return "bg-green-100 text-green-800"
      case "error":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-green-100 text-green-800"
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "draft":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Create Notification */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Create Notification
          </CardTitle>
          <CardDescription>Send announcements and updates to users</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Title</label>
            <Input placeholder="Notification title" />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Message</label>
            <Textarea placeholder="Notification message" rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Type</label>
              <select className="w-full p-2 border rounded-md">
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
                <option value="error">Error</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Recipients</label>
              <select className="w-full p-2 border rounded-md">
                <option value="all">All Users</option>
                <option value="professors">Professors</option>
                <option value="students">Students</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Schedule (Optional)</label>
            <Input type="datetime-local" />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1">
              <Send className="h-4 w-4 mr-2" />
              Send Now
            </Button>
            <Button variant="outline">Save Draft</Button>
          </div>
        </CardContent>
      </Card>

      {/* Notification History */}
      <Card>
        <CardHeader>
          <CardTitle>Notification History</CardTitle>
          <CardDescription>Recent notifications and their status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {notifications.map((notification) => (
            <div key={notification.id} className="p-4 border rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-medium">{notification.title}</h3>
                <div className="flex gap-1">
                  <Badge className={`text-xs ${getStatusColor(notification.status)}`}>{notification.status}</Badge>
                  <Badge className={`text-xs ${getTypeColor(notification.type)}`}>{notification.type}</Badge>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">{notification.message}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {notification.recipients}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {notification.createdAt}
                  </span>
                </div>
                {notification.status === "draft" && (
                  <Button size="sm" variant="outline">
                    <Send className="h-3 w-3 mr-1" />
                    Send
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
