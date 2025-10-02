import { type NextRequest, NextResponse } from "next/server"
import { PerplexityService } from "@/lib/perplexity"

export async function POST(request: NextRequest) {
  try {
    const { courseOutcome, context, intelligenceType, unitDetails } = await request.json()

    if (!courseOutcome) {
      return NextResponse.json({ error: "Course outcome is required" }, { status: 400 })
    }

    const apiKey = process.env.PERPLEXITY_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Perplexity API key not configured" }, { status: 500 })
    }

    const perplexityService = new PerplexityService(apiKey)

    let result
    switch (intelligenceType) {
      case "news":
        result = await perplexityService.getNewsIntelligence(courseOutcome.title, context, unitDetails)
        break
      case "policy":
        result = await perplexityService.getPolicyIntelligence(courseOutcome.title, context, unitDetails)
        break
      case "jobs":
        result = await perplexityService.getJobIntelligence(courseOutcome.title, courseOutcome.skills || [], context, unitDetails)
        break
      case "research":
        result = await perplexityService.getResearchIntelligence(courseOutcome.title, context, unitDetails)
        break
      case "interview":
        result = await perplexityService.getInterviewIntelligence(courseOutcome.title, courseOutcome.skills || [], context, unitDetails)
        break
      default:
        // Fallback to basic search for other types
        const query = `Provide comprehensive information about "${courseOutcome.title}" including recent news, policy changes, job opportunities, and academic research. Context: ${context || "business and commerce"}`
        result = await perplexityService.searchCourseOutcome(query, context)
    }

    // Extract URLs from search_results or citations
    const sources = result.search_results?.map(sr => sr.url) || result.citations || []

    return NextResponse.json({
      courseOutcome: courseOutcome.id,
      intelligenceType,
      result: result.choices[0]?.message?.content || "No results found",
      sources: sources,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error generating intelligence:", error)
    return NextResponse.json({ error: "Failed to generate intelligence" }, { status: 500 })
  }
}
