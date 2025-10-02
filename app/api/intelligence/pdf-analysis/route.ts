import { type NextRequest, NextResponse } from "next/server"
import { PerplexityService } from "@/lib/perplexity"

export async function POST(request: NextRequest) {
  try {
    const { pdfUrl, analysisType, customQuery } = await request.json()

    if (!pdfUrl) {
      return NextResponse.json({ error: "PDF URL is required" }, { status: 400 })
    }

    const apiKey = process.env.PERPLEXITY_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Perplexity API key not configured" }, { status: 500 })
    }

    const perplexityService = new PerplexityService(apiKey)

    let query = customQuery
    if (!query) {
      switch (analysisType) {
        case "course_outcomes":
          query =
            "Extract and analyze the course outcomes from this syllabus. Identify key learning objectives, skills, and competencies. Provide insights on how these outcomes align with current industry requirements."
          break
        case "industry_relevance":
          query =
            "Analyze this course syllabus for its relevance to current industry trends. Identify topics that align with market demands and suggest areas that might need updates based on recent developments."
          break
        case "skill_mapping":
          query =
            "Map the skills and competencies mentioned in this syllabus to current job market requirements. Identify in-demand skills and potential skill gaps."
          break
        default:
          query =
            "Analyze this course syllabus and provide comprehensive insights including course outcomes, industry relevance, and skill mapping."
      }
    }

    const result = await perplexityService.searchWithPDF(pdfUrl, query)

    return NextResponse.json({
      pdfUrl,
      analysisType,
      query,
      analysis: result.choices[0]?.message?.content || "No analysis available",
      sources: result.citations || [],
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error analyzing PDF:", error)
    return NextResponse.json({ error: "Failed to analyze PDF" }, { status: 500 })
  }
}
