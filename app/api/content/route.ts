import { type NextRequest, NextResponse } from "next/server"

// Mock data store (in production, use a database)
const contentItems = [
  {
    id: "1",
    title: "New Commerce Regulations 2024",
    type: "policy",
    content: "Updated regulations for digital commerce and e-business practices affecting course outcomes...",
    status: "published",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
    author: "Admin",
    tags: ["policy", "commerce", "regulations"],
  },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type")
  const status = searchParams.get("status")

  let filtered = contentItems

  if (type) {
    filtered = filtered.filter((item) => item.type === type)
  }

  if (status) {
    filtered = filtered.filter((item) => item.status === status)
  }

  return NextResponse.json({ items: filtered })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, type, content, status, tags } = body

    const newItem = {
      id: Date.now().toString(),
      title,
      type,
      content,
      status: status || "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: "Admin",
      tags: tags || [],
    }

    contentItems.push(newItem)

    return NextResponse.json({ item: newItem }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create content item" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body

    const itemIndex = contentItems.findIndex((item) => item.id === id)
    if (itemIndex === -1) {
      return NextResponse.json({ error: "Content item not found" }, { status: 404 })
    }

    contentItems[itemIndex] = {
      ...contentItems[itemIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json({ item: contentItems[itemIndex] })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update content item" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "Content ID is required" }, { status: 400 })
    }

    const itemIndex = contentItems.findIndex((item) => item.id === id)
    if (itemIndex === -1) {
      return NextResponse.json({ error: "Content item not found" }, { status: 404 })
    }

    contentItems.splice(itemIndex, 1)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete content item" }, { status: 500 })
  }
}
