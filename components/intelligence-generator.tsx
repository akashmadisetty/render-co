"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Loader2,
  TrendingUp,
  FileText,
  Briefcase,
  BookOpen,
  ExternalLink,
  AlertCircle,
  Settings,
  Play,
  MessageCircle,
} from "lucide-react"
import type { CourseOutcome, SyllabusData } from "@/lib/pdf-processor"
import { MarkdownRenderer } from "./markdown-renderer"
import { useIntelligence } from "@/contexts/intelligence-context"

interface IntelligenceGeneratorProps {
  courseOutcome: CourseOutcome
  courseName?: string
  syllabusData?: SyllabusData
}

export function IntelligenceGenerator({ courseOutcome, courseName, syllabusData }: IntelligenceGeneratorProps) {
  const [showDemo, setShowDemo] = useState(false)

  const {
    intelligenceResults,
    intelligenceLoading,
    intelligenceErrors,
    setIntelligenceResult,
    setIntelligenceLoading,
    setIntelligenceError,
    clearIntelligenceError,
  } = useIntelligence()

  // Get state for this specific outcome
  const outcomeResults = intelligenceResults[courseOutcome.id] || {}
  const outcomeLoading = intelligenceLoading[courseOutcome.id]
  const outcomeErrors = intelligenceErrors[courseOutcome.id] || {}

  const getDemoContent = (type: string) => {
    const demoContent = {
      news: `**Latest Industry Trends for ${courseOutcome.title}**

Recent developments in this field include:
• Growing demand for digital transformation skills
• Increased focus on data-driven decision making
• Rising importance of sustainability in business practices
• Integration of AI and automation in traditional processes

*This is demo content. Configure your Perplexity API key to get real-time intelligence.*`,

      policy: `**Recent Policy Updates Related to ${courseOutcome.title}**

Key regulatory changes include:
• Updated compliance requirements for digital businesses
• New data protection and privacy regulations
• Changes in taxation policies for emerging sectors
• Enhanced reporting standards for financial institutions

*This is demo content. Configure your Perplexity API key to get real-time intelligence.*`,

      jobs: `**Job Market Analysis for ${courseOutcome.title}**

Current market trends:
• Average salary range: ₹4-12 LPA for entry-level positions
• High demand in metropolitan cities
• Remote work opportunities increasing by 40%
• Key skills in demand: ${courseOutcome.skills?.slice(0, 3).join(", ")}

*This is demo content. Configure your Perplexity API key to get real-time intelligence.*`,

      research: `**Recent Research in ${courseOutcome.title}**

Notable academic developments:
• Emerging methodologies in practical applications
• Cross-disciplinary research opportunities
• Industry-academia collaboration projects
• Publication trends in top-tier journals

*This is demo content. Configure your Perplexity API key to get real-time intelligence.*`,

      interview: `**Interview Preparation Guide for ${courseOutcome.title}**

## Common Interview Questions:

**1. Explain the core concepts of ${courseOutcome.title}**
*Answer:* Focus on fundamental principles and real-world applications...

**2. How would you apply these skills in a business scenario?**
*Answer:* Describe practical implementation with specific examples...

**3. What challenges might arise and how would you address them?**
*Answer:* Discuss common obstacles and solution strategies...

## Key Skills to Highlight:
${courseOutcome.skills
  ?.slice(0, 4)
  .map((skill) => `• ${skill}`)
  .join("\n")}

## Interview Tips:
• Prepare specific examples from coursework or projects
• Research the company's use of these concepts
• Practice explaining technical concepts in simple terms
• Be ready to discuss current industry trends

*This is demo content. Configure your Perplexity API key for comprehensive interview preparation.*`,
    }

    return {
      courseOutcome: courseOutcome.id,
      intelligenceType: type,
      result: demoContent[type as keyof typeof demoContent] || "Demo content not available",
      sources: ["Demo Mode - No real sources"],
      generatedAt: new Date().toISOString(),
    }
  }

  // Extract URLs from content text
  const extractUrlsFromContent = (content: string): string[] => {
    const urlRegex = /https?:\/\/[^\s<>"\)\]]+/g
    const urls = content.match(urlRegex) || []
    
    return urls.map(url => url.replace(/[.,;:!?\)\]]+$/, '')).filter(url => {
      try {
        new URL(url)
        return true
      } catch {
        return false
      }
    })
  }

  const generateIntelligence = async (type: string) => {
    console.log(`[v0] Starting intelligence generation for ${courseOutcome.id} - ${type}`)
    setIntelligenceLoading(courseOutcome.id, type)
    clearIntelligenceError(courseOutcome.id, type)

    try {
      // Extract unit details if syllabus data is available
      const unitDetails = syllabusData ? extractUnitDetailsForOutcome(courseOutcome, syllabusData) : undefined

      const response = await fetch("/api/intelligence/course-outcome", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseOutcome,
          context: courseName,
          intelligenceType: type,
          unitDetails,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        console.log(`[v0] Intelligence generation completed for ${courseOutcome.id} - ${type}`)
        
        // Extract URLs from content as fallback and combine with API sources
        const extractedUrls = extractUrlsFromContent(data.result || "")
        const allSources = [...(data.sources || []), ...extractedUrls]
        const uniqueSources = Array.from(new Set(allSources))
        
        // Update the data with combined sources
        data.sources = uniqueSources
        
        setIntelligenceResult(courseOutcome.id, type, data)
      } else {
        if (data.error?.includes("API key")) {
          setIntelligenceError(courseOutcome.id, type, "API key not configured")
        } else {
          setIntelligenceError(courseOutcome.id, type, data.error || "Failed to generate intelligence")
        }
      }
    } catch (error) {
      const errorMessage = "Network error. Please check your connection and try again."
      setIntelligenceError(courseOutcome.id, type, errorMessage)
    } finally {
      setIntelligenceLoading(courseOutcome.id, null)
    }
  }

  const generateDemo = (type: string) => {
    setIntelligenceLoading(courseOutcome.id, type)
    setTimeout(() => {
      setIntelligenceResult(courseOutcome.id, type, getDemoContent(type))
      setIntelligenceLoading(courseOutcome.id, null)
      setShowDemo(true)
    }, 1500) // Simulate API delay
  }

  const intelligenceTypes = [
    { key: "news", label: "Latest News", icon: TrendingUp, description: "Current industry trends and developments" },
    {
      key: "policy",
      label: "Policy Updates",
      icon: FileText,
      description: "Regulatory changes and government updates",
    },
    { key: "jobs", label: "Job Market", icon: Briefcase, description: "Career opportunities and salary trends" },
    { key: "research", label: "Research", icon: BookOpen, description: "Academic papers and industry reports" },
    {
      key: "interview",
      label: "Interview Prep",
      icon: MessageCircle,
      description: "Interview questions, answers, and preparation tips",
    },
  ]

  const hasApiKeyError = Object.values(outcomeErrors).some((error) => error.includes("API key"))

  /**
   * Extracts detailed unit information that corresponds to a specific course outcome.
   * This creates rich context by mapping course outcomes to their relevant course units.
   */
  const extractUnitDetailsForOutcome = (outcome: CourseOutcome, syllabusData: SyllabusData): string => {
    if (!syllabusData?.units) return ""

    // Map course outcome topics to units
    const relevantUnits = syllabusData.units.filter((unit) => {
      // Check if any unit topics overlap with outcome topics or skills
      const unitTopicsLower = unit.topics.map((topic) => topic.toLowerCase())
      const outcomeTopicsLower = outcome.topics.map((topic) => topic.toLowerCase())
      const outcomeSkillsLower = outcome.skills.map((skill) => skill.toLowerCase())

      // Find overlap between unit topics and outcome topics/skills
      return unitTopicsLower.some(
        (unitTopic) =>
          outcomeTopicsLower.some(
            (outcomeTopic) => unitTopic.includes(outcomeTopic) || outcomeTopic.includes(unitTopic),
          ) ||
          outcomeSkillsLower.some(
            (outcomeSkill) => unitTopic.includes(outcomeSkill) || outcomeSkill.includes(unitTopic),
          ),
      )
    })

    // If no specific mapping found, use the first few units (common case: CO1 -> Unit 1, etc.)
    if (relevantUnits.length === 0) {
      const unitIndex = Number.parseInt(outcome.id.replace(/\D/g, "")) - 1 // Extract number from CO1, CO2, etc.
      if (unitIndex >= 0 && unitIndex < syllabusData.units.length) {
        relevantUnits.push(syllabusData.units[unitIndex])
      }
    }

    // If still no units found, use all units
    if (relevantUnits.length === 0) {
      relevantUnits.push(...syllabusData.units)
    }

    // Format the unit details
    const unitDetails = relevantUnits
      .map(
        (unit) => `
**Unit ${unit.unitNumber}: ${unit.title}**
Duration: ${unit.hours} hours
Topics Covered:
${unit.topics.map((topic) => `- ${topic}`).join("\n")}
`,
      )
      .join("\n")

    return `
**Course Outcome**: ${outcome.id}: ${outcome.title}
${outcome.description}

**Key Skills**: ${outcome.skills.join(", ")}
**Topics**: ${outcome.topics.join(", ")}

**Relevant Course Units**:
${unitDetails}

**Course Context**: ${syllabusData.courseName} (${syllabusData.courseCode})
Prerequisites: ${syllabusData.prerequisites?.join(", ") || "None specified"}
`
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>AI Intelligence for {courseOutcome.id}</span>
            <Badge variant="outline">{courseOutcome.title}</Badge>
          </CardTitle>
          <CardDescription>{courseOutcome.description}</CardDescription>
        </CardHeader>
        <CardContent>
          {hasApiKeyError && (
            <Alert className="mb-6">
              <Settings className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p>
                    <strong>Perplexity API Key Required</strong>
                  </p>
                  <p className="text-sm">
                    To get real-time intelligence, you need to configure your Perplexity API key:
                  </p>
                  <ol className="text-sm list-decimal list-inside space-y-1 ml-2">
                    <li>
                      Get your API key from{" "}
                      <a
                        href="https://www.perplexity.ai/settings/api"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Perplexity Settings
                      </a>
                    </li>
                    <li>
                      Add it as <code className="bg-gray-100 px-1 rounded">PERPLEXITY_API_KEY</code> in your environment
                      variables
                    </li>
                    <li>Restart your application</li>
                  </ol>
                  <p className="text-sm text-gray-600">You can try the demo mode below to see how the feature works.</p>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            {intelligenceTypes.map((type) => {
              const Icon = type.icon
              const isLoading = outcomeLoading === type.key
              const hasResult = outcomeResults[type.key]
              const hasError = outcomeErrors[type.key]

              return (
                <Card key={type.key} className="relative">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center">
                      <Icon className="mr-2 h-4 w-4" />
                      {type.label}
                    </CardTitle>
                    <CardDescription className="text-xs">{type.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2">
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        onClick={() => generateIntelligence(type.key)}
                        disabled={isLoading}
                        variant={
                          hasResult && !outcomeResults[type.key]?.sources?.includes("Demo Mode") ? "outline" : "default"
                        }
                        className="flex-1"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                            {hasApiKeyError ? "Demo..." : "Generating..."}
                          </>
                        ) : hasResult && !outcomeResults[type.key]?.sources?.includes("Demo Mode") ? (
                          "Regenerate"
                        ) : (
                          "Generate"
                        )}
                      </Button>

                      {hasApiKeyError && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => generateDemo(type.key)}
                          disabled={isLoading}
                          className="px-2"
                          title="Try Demo Mode"
                        >
                          <Play className="h-3 w-3" />
                        </Button>
                      )}
                    </div>

                    {hasError && !hasApiKeyError && (
                      <Alert variant="destructive" className="py-2">
                        <AlertCircle className="h-3 w-3" />
                        <AlertDescription className="text-xs">{hasError}</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {showDemo && (
        <Alert>
          <Play className="h-4 w-4" />
          <AlertDescription>
            You're viewing demo content. Configure your Perplexity API key to get real-time intelligence with live data
            and sources.
          </AlertDescription>
        </Alert>
      )}

      {Object.keys(outcomeResults).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Intelligence Results</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={Object.keys(outcomeResults)[0]} className="space-y-4">
              <TabsList className="grid w-full grid-cols-5">
                {Object.keys(outcomeResults).map((type) => (
                  <TabsTrigger key={type} value={type} className="capitalize">
                    {type === "interview" ? "Interview Prep" : type}
                    {outcomeResults[type]?.sources?.includes("Demo Mode") && (
                      <Badge variant="secondary" className="ml-1 text-xs">
                        Demo
                      </Badge>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>

              {Object.entries(outcomeResults).map(([type, result]) => (
                <TabsContent key={type} value={type} className="space-y-4">
                  <div className="prose dark:prose-invert max-w-none">
                    <MarkdownRenderer content={result.result} />
                  </div>

                  {result.sources && result.sources.length > 0 && !result.sources.includes("Demo Mode") && (
                    <div className="border-t pt-4">
                      <h4 className="text-sm font-medium mb-2">Sources ({result.sources.length})</h4>
                      <div className="space-y-1">
                        {result.sources.map((source, index) => (
                          <div key={index} className="flex items-center text-xs">
                            <ExternalLink className="mr-1 h-3 w-3 text-gray-400" />
                            <a
                              href={source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 dark:text-blue-400 hover:underline break-all"
                            >
                              {source}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Generated: {new Date(result.generatedAt).toLocaleString()}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
