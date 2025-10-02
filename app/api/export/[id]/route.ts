import { type NextRequest, NextResponse } from "next/server"
import { ResultsStorage } from "@/lib/results-storage"
import { ExportService } from "@/lib/export-service"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { format, options } = await request.json()
    
    // Validate format
    const allowedFormats = ['pdf', 'excel', 'csv', 'json', 'word']
    if (!allowedFormats.includes(format)) {
      return NextResponse.json({ error: "Invalid export format" }, { status: 400 })
    }
    
    // Get the result data
    const result = await ResultsStorage.getResult(id)
    if (!result) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 })
    }
    
    // For server-side export (if needed in the future)
    // For now, we'll return the data to be processed on client-side
    return NextResponse.json({ 
      success: true, 
      data: result,
      message: `Export data prepared for ${format} format`
    })
    
  } catch (error) {
    console.error("Export API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
