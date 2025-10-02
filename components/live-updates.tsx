"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, TrendingUp, FileText, Briefcase, ExternalLink, Clock } from "lucide-react"

interface Update {
  type: "policy" | "news" | "jobs" | "research"
  title: string
  course: string
  date: string
  relevance: "High" | "Medium" | "Low"
}

interface LiveUpdatesProps {
  updates: Update[]
}

export function LiveUpdates({ updates }: LiveUpdatesProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case "policy":
        return FileText
      case "news":
        return TrendingUp
      case "jobs":
        return Briefcase
      default:
        return Bell
    }
  }

  const getRelevanceColor = (relevance: string) => {
    switch (relevance) {
      case "High":
        return "bg-red-100 text-red-800"
      case "Medium":
        return "bg-yellow-100 text-yellow-800"
      case "Low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="mr-2 h-5 w-5" />
            Live Intelligence Updates
          </CardTitle>
          <CardDescription>
            Real-time updates on policy changes, industry news, and job market trends relevant to your courses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {updates.map((update, index) => {
              const Icon = getIcon(update.type)
              return (
                <div
                  key={index}
                  className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <Icon className="h-5 w-5 text-blue-600 mt-1" />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <h3 className="font-medium text-sm">{update.title}</h3>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className={getRelevanceColor(update.relevance)}>
                          {update.relevance}
                        </Badge>
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                      <span className="flex items-center">
                        <Clock className="mr-1 h-3 w-3" />
                        {update.date}
                      </span>
                      <span>Related to: {update.course}</span>
                      <Badge variant="secondary" className="text-xs">
                        {update.type}
                      </Badge>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 pt-4 border-t">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">Updates refresh every hour</p>
              <Button size="sm" variant="outline">
                Configure Alerts
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-sm">
              <FileText className="mr-2 h-4 w-4" />
              Policy Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {updates.filter((u) => u.type === "policy").length}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">This week</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-sm">
              <TrendingUp className="mr-2 h-4 w-4" />
              Industry News
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{updates.filter((u) => u.type === "news").length}</div>
              <p className="text-xs text-gray-600 dark:text-gray-400">This week</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-sm">
              <Briefcase className="mr-2 h-4 w-4" />
              Job Market
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {updates.filter((u) => u.type === "jobs").length}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">This week</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
