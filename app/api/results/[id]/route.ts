import { type NextRequest, NextResponse } from "next/server"
import { ResultsStorage } from "@/lib/results-storage"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const result = await ResultsStorage.getResult(id)
    
    if (result) {
      return NextResponse.json(result)
    } else {
      return NextResponse.json({ error: "Result not found" }, { status: 404 })
    }
  } catch (error) {
    console.error("Error fetching result:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
