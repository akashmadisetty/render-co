import { type NextRequest, NextResponse } from "next/server"
import { IntelligenceEngine } from "@/lib/intelligence-engine"
import { ResultsStorage } from "@/lib/results-storage"
import type { SyllabusData } from "@/lib/pdf-processor"

export async function POST(request: NextRequest) {
  try {
    const { syllabusData, resultId }: { syllabusData: SyllabusData, resultId?: string } = await request.json()

    if (!syllabusData) {
      return NextResponse.json({ error: "Syllabus data is required" }, { status: 400 })
    }

    const apiKey = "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"

    const intelligenceEngine = new IntelligenceEngine(apiKey)
    const report = await intelligenceEngine.generateCourseIntelligence(syllabusData)

    // If a result ID is provided, save the intelligence report to the result
    if (resultId) {
      try {
        await ResultsStorage.updateResultWithIntelligence(resultId, report)
      } catch (error) {
        console.warn("Failed to save intelligence report to result storage:", error)
        // Continue with the response even if saving fails
      }
    }

    return NextResponse.json(report)
  } catch (error) {
    console.error("Error generating intelligence report:", error)
    return NextResponse.json(
      {
        error: "Failed to generate intelligence report",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
