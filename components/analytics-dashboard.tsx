"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Users, FileText, Activity } from "lucide-react"

export function AnalyticsDashboard() {
  const stats = [
    { label: "Total Users", value: "1,234", change: "+12%", icon: Users },
    { label: "Syllabi Processed", value: "456", change: "+8%", icon: FileText },
    { label: "Intelligence Reports", value: "789", change: "+15%", icon: BarChart3 },
    { label: "Active Sessions", value: "123", change: "+5%", icon: Activity },
  ]

  const topCourses = [
    { name: "Business Analytics", uploads: 45, engagement: 92 },
    { name: "Digital Marketing", uploads: 38, engagement: 88 },
    { name: "Financial Management", uploads: 32, engagement: 85 },
    { name: "E-Commerce", uploads: 28, engagement: 90 },
  ]

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <Badge variant="outline" className="text-xs mt-1">
                    {stat.change}
                  </Badge>
                </div>
                <stat.icon className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Courses</CardTitle>
            <CardDescription>Courses with highest engagement and activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topCourses.map((course, index) => (
              <div key={course.name} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{course.name}</p>
                    <p className="text-sm text-gray-600">{course.uploads} uploads</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{course.engagement}%</p>
                  <Progress value={course.engagement} className="w-16 h-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Usage Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Usage</CardTitle>
            <CardDescription>Weekly activity and engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">PDF Uploads</span>
                <span className="text-sm font-medium">156 this week</span>
              </div>
              <Progress value={78} />

              <div className="flex items-center justify-between">
                <span className="text-sm">Intelligence Queries</span>
                <span className="text-sm font-medium">234 this week</span>
              </div>
              <Progress value={65} />

              <div className="flex items-center justify-between">
                <span className="text-sm">User Sessions</span>
                <span className="text-sm font-medium">1,123 this week</span>
              </div>
              <Progress value={92} />

              <div className="flex items-center justify-between">
                <span className="text-sm">Report Downloads</span>
                <span className="text-sm font-medium">89 this week</span>
              </div>
              <Progress value={45} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest platform activities and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { action: "New syllabus uploaded", course: "Business Analytics", time: "2 minutes ago", type: "upload" },
              {
                action: "Intelligence report generated",
                course: "Digital Marketing",
                time: "5 minutes ago",
                type: "report",
              },
              { action: "User registered", course: "General", time: "10 minutes ago", type: "user" },
              {
                action: "Course outcome updated",
                course: "Financial Management",
                time: "15 minutes ago",
                type: "update",
              },
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                <div
                  className={`w-2 h-2 rounded-full ${
                    activity.type === "upload"
                      ? "bg-blue-500"
                      : activity.type === "report"
                        ? "bg-green-500"
                        : activity.type === "user"
                          ? "bg-purple-500"
                          : "bg-orange-500"
                  }`}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-gray-600">{activity.course}</p>
                </div>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
