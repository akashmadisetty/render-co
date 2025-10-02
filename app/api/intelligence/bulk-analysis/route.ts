import { type NextRequest, NextResponse } from "next/server"
import { PerplexityService } from "@/lib/perplexity"

interface IntelligenceResult {
  content: string
  sources: string[]
  error?: string
}

interface OutcomeResults {
  [key: string]: IntelligenceResult
}

interface CourseOutcome {
  id: string
  title: string
}

export async function POST(request: NextRequest) {
  try {
    const { courseOutcomes, courseName, intelligenceTypes } = await request.json()

    if (!courseOutcomes || !Array.isArray(courseOutcomes)) {
      return NextResponse.json({ error: "Course outcomes array is required" }, { status: 400 })
    }

    const apiKey = process.env.PERPLEXITY_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Perplexity API key not configured" }, { status: 500 })
    }

    const perplexityService = new PerplexityService(apiKey)
    const results = []

    // Process each course outcome
    for (const outcome of courseOutcomes as CourseOutcome[]) {
      const outcomeResults: OutcomeResults = {}

      // Generate intelligence for each requested type
      for (const type of intelligenceTypes || ["news", "policy", "jobs"]) {
        try {
          let query = ""
          switch (type) {
            case "news":
              query = `Latest industry news and market trends related to "${outcome.title}" in ${courseName}. Focus on business developments, market changes, and industry updates from the last 3 months.`
              break
            case "policy":
              query = `Recent policy changes and regulatory updates affecting "${outcome.title}" in the context of ${courseName}. Include government notifications and regulatory changes in India and Global mention them separately.`
              break
            case "jobs":
              query = `Current job market analysis for "${outcome.title}" skills including salary trends, hiring companies, and job requirements. Focus on roles in ${courseName} field. Mention the details in India and Global Market like USA.`
              break
          }

          const result = await perplexityService.searchCourseOutcome(query, courseName)
          outcomeResults[type] = {
            content: result.choices[0]?.message?.content || "No results found",
            sources: result.citations || [],
          }

          // Add delay to respect API rate limits
          await new Promise((resolve) => setTimeout(resolve, 1000))
        } catch (error) {
          console.error(`Error processing ${type} for ${outcome.id}:`, error)
          outcomeResults[type] = {
            content: "Error generating intelligence",
            sources: [],
            error: error instanceof Error ? error.message : "Unknown error",
          }
        }
      }

      results.push({
        courseOutcome: outcome.id,
        title: outcome.title,
        intelligence: outcomeResults,
      })
    }

    return NextResponse.json({
      courseName,
      totalOutcomes: courseOutcomes.length,
      results,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Error in bulk analysis:", error)
    return NextResponse.json({ error: "Failed to generate bulk intelligence" }, { status: 500 })
  }
}
