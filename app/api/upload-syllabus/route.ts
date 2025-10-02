import { type NextRequest, NextResponse } from "next/server"
import { PDFProcessor } from "@/lib/pdf-processor"
import { ResultsStorage } from "@/lib/results-storage"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Starting PDF upload processing")
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "File must be a PDF" }, { status: 400 })
    }

    console.log(`[v0] Processing PDF: ${file.name}, size: ${file.size} bytes`)

    // Process the PDF directly from memory
    let syllabusData
    try {
      syllabusData = await PDFProcessor.extractSyllabusData(file)
      console.log("[v0] PDF processing completed successfully")
    } catch (processingError) {
      console.error("[v0] PDF processing error:", processingError)
      return NextResponse.json(
        {
          error: "Failed to process PDF content. Please ensure the PDF contains valid syllabus information.",
          details: processingError instanceof Error ? processingError.message : "Unknown processing error",
        },
        { status: 422 },
      )
    }

    // Generate unique ID for this processing session
    const sessionId = Date.now().toString()
    console.log(`[v0] Generated session ID: ${sessionId}`)

    // Save the processed result
    const result = {
      id: sessionId,
      filename: file.name,
      uploadedAt: new Date().toISOString(),
      syllabusData,
    }

    await ResultsStorage.saveResult(result)
    console.log(`[v0] Result saved and returning response for ID: ${sessionId}`)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Error processing PDF:", error)
    return NextResponse.json({ error: "Failed to process PDF" }, { status: 500 })
  }
}
