"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Save, Eye, Clock } from "lucide-react"

interface ContentItem {
  id: string
  title: string
  type: "announcement" | "resource" | "update" | "policy"
  content: string
  status: "draft" | "published" | "archived"
  createdAt: string
  updatedAt: string
  author: string
  tags: string[]
}

export function ContentManager() {
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [contentItems] = useState<ContentItem[]>([
    {
      id: "1",
      title: "New Commerce Regulations 2024",
      type: "policy",
      content: "Updated regulations for digital commerce and e-business practices...",
      status: "published",
      createdAt: "2024-01-15",
      updatedAt: "2024-01-15",
      author: "Admin",
      tags: ["policy", "commerce", "regulations"],
    },
    {
      id: "2",
      title: "Industry Partnership Opportunities",
      type: "announcement",
      content: "New partnerships with leading companies for internships and projects...",
      status: "draft",
      createdAt: "2024-01-14",
      updatedAt: "2024-01-14",
      author: "Admin",
      tags: ["partnerships", "opportunities"],
    },
  ])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-800"
      case "draft":
        return "bg-yellow-100 text-yellow-800"
      case "archived":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "announcement":
        return "bg-blue-100 text-blue-800"
      case "resource":
        return "bg-purple-100 text-purple-800"
      case "update":
        return "bg-orange-100 text-orange-800"
      case "policy":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Content List */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Content Items</CardTitle>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {contentItems.map((item) => (
              <div
                key={item.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedContent?.id === item.id ? "border-blue-500 bg-blue-50" : "hover:bg-gray-50"
                }`}
                onClick={() => setSelectedContent(item)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-sm">{item.title}</h3>
                  <div className="flex gap-1">
                    <Badge className={`text-xs ${getStatusColor(item.status)}`}>{item.status}</Badge>
                    <Badge className={`text-xs ${getTypeColor(item.type)}`}>{item.type}</Badge>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mb-2">{item.content.substring(0, 80)}...</p>
                <div className="flex items-center text-xs text-gray-500">
                  <Clock className="h-3 w-3 mr-1" />
                  {item.updatedAt}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Content Editor */}
      <div className="lg:col-span-2">
        {selectedContent ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{isEditing ? "Edit Content" : "View Content"}</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
                    <Edit className="h-4 w-4 mr-2" />
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>
                  {isEditing && (
                    <Button size="sm">
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Title</label>
                    <Input defaultValue={selectedContent.title} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Content</label>
                    <Textarea rows={10} defaultValue={selectedContent.content} className="min-h-[200px]" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Type</label>
                      <select className="w-full p-2 border rounded-md" defaultValue={selectedContent.type}>
                        <option value="announcement">Announcement</option>
                        <option value="resource">Resource</option>
                        <option value="update">Update</option>
                        <option value="policy">Policy</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Status</label>
                      <select className="w-full p-2 border rounded-md" defaultValue={selectedContent.status}>
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className={getStatusColor(selectedContent.status)}>{selectedContent.status}</Badge>
                    <Badge className={getTypeColor(selectedContent.type)}>{selectedContent.type}</Badge>
                  </div>
                  <h2 className="text-xl font-semibold mb-4">{selectedContent.title}</h2>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed">{selectedContent.content}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {selectedContent.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex items-center justify-center h-64">
              <p className="text-gray-500">Select a content item to view or edit</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
