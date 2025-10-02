import { NextRequest, NextResponse } from "next/server"
import { GeminiService } from "@/lib/gemini"

export async function GET() {
  try {
    const geminiApiKey = process.env.GEMINI_API_KEY
    
    if (!geminiApiKey) {
      return NextResponse.json({ 
        status: "error", 
        message: "GEMINI_API_KEY not configured" 
      }, { status: 500 })
    }

    return NextResponse.json({ 
      status: "success", 
      message: "Gemini API key is configured",
      hasApiKey: true
    })
  } catch (error) {
    return NextResponse.json({ 
      status: "error", 
      message: "Configuration check failed",
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const geminiApiKey = process.env.GEMINI_API_KEY
    
    if (!geminiApiKey) {
      return NextResponse.json({ 
        error: "GEMINI_API_KEY not configured" 
      }, { status: 500 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "File must be a PDF" }, { status: 400 })
    }

    const geminiService = new GeminiService(geminiApiKey)
    const buffer = Buffer.from(await file.arrayBuffer())
    
    // Test text extraction
    const extractedText = await geminiService.extractTextFromPDF(buffer)
    
    return NextResponse.json({
      status: "success",
      fileName: file.name,
      fileSize: file.size,
      extractedTextLength: extractedText.length,
      extractedTextPreview: extractedText.substring(0, 500) + "..."
    })

  } catch (error) {
    console.error("Gemini test error:", error)
    return NextResponse.json({ 
      error: "Gemini test failed",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}
