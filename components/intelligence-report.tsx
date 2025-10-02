"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { TrendingUp, Target, Briefcase, BookOpen, Users, Award, ExternalLink, Loader2, AlertCircle } from "lucide-react"
import type { CourseOutcomeAnalysis } from "@/lib/intelligence-engine"
import type { SyllabusData } from "@/lib/pdf-processor"
import { ExportButton } from "./export-button"
import { IntelligenceInsightCard } from "./intelligence-insight-card"
import type { ProcessedSyllabusResult } from "@/lib/results-storage"
import { useIntelligence } from "@/contexts/intelligence-context"

interface IntelligenceReportProps {
  syllabusData: SyllabusData
  processedResult?: ProcessedSyllabusResult
}

export function IntelligenceReport({ syllabusData, processedResult }: IntelligenceReportProps) {
  const [selectedOutcome, setSelectedOutcome] = useState<CourseOutcomeAnalysis | null>(null)

  const { report, reportLoading, reportError, setReport, setReportLoading, setReportError } = useIntelligence()

  const generateReport = async () => {
    console.log(`[v0] Starting intelligence report generation`)
    setReportLoading(true)
    setReportError(null)
    try {
      const response = await fetch("/api/intelligence/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          syllabusData,
          resultId: processedResult?.id,
        }),
      })

      if (response.ok) {
        const reportData = await response.json()
        console.log(`[v0] Intelligence report generation completed`)
        setReport(reportData)
        setSelectedOutcome(reportData.outcomeAnalyses[0])
      } else {
        const errorData = await response.json()
        setReportError(errorData.details || errorData.error || "Failed to generate intelligence report")
      }
    } catch (error) {
      console.error("Error generating report:", error)
      setReportError("Network error: Please check your connection and try again")
    } finally {
      setReportLoading(false)
    }
  }

  if (reportError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5" />
            Course Intelligence Engine
          </CardTitle>
          <CardDescription>Generate comprehensive intelligence analysis for your course outcomes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{reportError}</AlertDescription>
          </Alert>
          <Button onClick={generateReport} disabled={reportLoading} size="lg" className="w-full">
            {reportLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Intelligence Report...
              </>
            ) : (
              <>
                <TrendingUp className="mr-2 h-4 w-4" />
                Try Again
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!report) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5" />
            Course Intelligence Engine
          </CardTitle>
          <CardDescription>Generate comprehensive intelligence analysis for your course outcomes</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={generateReport} disabled={reportLoading} size="lg" className="w-full">
            {reportLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Intelligence Report...
              </>
            ) : (
              <>
                <TrendingUp className="mr-2 h-4 w-4" />
                Generate Intelligence Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  const relevanceData = report.outcomeAnalyses.map((analysis) => ({
    name: analysis.courseOutcomeId,
    score: analysis.industryRelevance.score,
  }))

  const skillsData = selectedOutcome
    ? [
        { name: "In-Demand", value: selectedOutcome.skillsAlignment.inDemandSkills.length },
        { name: "Emerging", value: selectedOutcome.skillsAlignment.emergingSkills.length },
        { name: "Gaps", value: selectedOutcome.skillsAlignment.skillGaps.length },
      ]
    : []

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28"]

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Award className="mr-2 h-5 w-5" />
                Intelligence Report: {report.courseName}
              </CardTitle>
              <CardDescription>Generated on {new Date(report.generatedAt).toLocaleDateString()}</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => window.print()}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Print Report
              </Button>
              {processedResult && <ExportButton data={processedResult} intelligenceReport={report} />}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{Math.round(report.overallRelevanceScore)}%</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Overall Industry Relevance</p>
              <p className="text-xs text-gray-500 mt-1">
                {report.overallRelevanceScore >= 85
                  ? "Excellent market alignment"
                  : report.overallRelevanceScore >= 70
                    ? "Good market alignment"
                    : report.overallRelevanceScore >= 55
                      ? "Moderate market alignment"
                      : "Limited market alignment"}
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{report.outcomeAnalyses.length}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Course Outcomes Analyzed</p>
              <p className="text-xs text-gray-500 mt-1">With intelligent scoring</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {report.outcomeAnalyses.reduce((sum, analysis) => sum + analysis.insights.length, 0)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Intelligence Insights</p>
              <p className="text-xs text-gray-500 mt-1">Real-time market data</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="outcomes">Outcomes</TabsTrigger>
          <TabsTrigger value="skills">Skills Analysis</TabsTrigger>
          <TabsTrigger value="careers">Career Paths</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="actions">Action Items</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Industry Relevance by Outcome</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={relevanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Key Industry Sectors</CardTitle>
                <CardDescription>Based on intelligent market analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[...new Set(report.outcomeAnalyses.flatMap((a) => a.industryRelevance.sectors))]
                    .slice(0, 6)
                    .map((sector, index) => {
                      // Calculate sector relevance based on frequency across outcomes
                      const sectorCount = report.outcomeAnalyses.filter((a) =>
                        a.industryRelevance.sectors.includes(sector),
                      ).length
                      const relevanceScore = Math.round((sectorCount / report.outcomeAnalyses.length) * 100)

                      return (
                        <div key={sector} className="flex items-center justify-between">
                          <span className="text-sm">{sector}</span>
                          <div className="flex items-center gap-2">
                            <Progress value={relevanceScore} className="w-16 h-2" />
                            <Badge variant="secondary" className="text-xs">
                              {relevanceScore}%
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                  {report.outcomeAnalyses.length === 0 && (
                    <p className="text-sm text-gray-500">No sector analysis available</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="outcomes" className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {report.outcomeAnalyses.map((analysis) => (
              <Card
                key={analysis.courseOutcomeId}
                className={`cursor-pointer transition-colors ${
                  selectedOutcome?.courseOutcomeId === analysis.courseOutcomeId
                    ? "ring-2 ring-blue-500"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
                onClick={() => setSelectedOutcome(analysis)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">{analysis.courseOutcomeId}</CardTitle>
                  <CardDescription className="text-xs">{analysis.title}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span>Relevance</span>
                      <span>{Math.round(analysis.industryRelevance.score)}%</span>
                    </div>
                    <Progress value={analysis.industryRelevance.score} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedOutcome && (
            <Card>
              <CardHeader>
                <CardTitle>{selectedOutcome.title} - Detailed Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="news" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="news">News</TabsTrigger>
                    <TabsTrigger value="jobs">Jobs</TabsTrigger>
                    <TabsTrigger value="policy">Policy</TabsTrigger>
                    <TabsTrigger value="research">Research</TabsTrigger>
                    <TabsTrigger value="applications">Applications</TabsTrigger>
                    <TabsTrigger value="industry">Industry</TabsTrigger>
                  </TabsList>

                  <TabsContent value="news" className="space-y-4">
                    {selectedOutcome.insights
                      .filter((insight) => insight.type === "news")
                      .map((insight, index) => (
                        <IntelligenceInsightCard key={index} insight={insight} index={index} />
                      ))}
                    {selectedOutcome.insights.filter((insight) => insight.type === "news").length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No news insights available for this outcome.</p>
                        <p className="text-sm">Generate intelligence report to see latest industry news.</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="jobs" className="space-y-4">
                    {selectedOutcome.insights
                      .filter((insight) => insight.type === "jobs")
                      .map((insight, index) => (
                        <IntelligenceInsightCard key={index} insight={insight} index={index} />
                      ))}
                    {selectedOutcome.insights.filter((insight) => insight.type === "jobs").length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No job market insights available for this outcome.</p>
                        <p className="text-sm">Generate intelligence report to see career opportunities.</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="policy" className="space-y-4">
                    {selectedOutcome.insights
                      .filter((insight) => insight.type === "policy")
                      .map((insight, index) => (
                        <IntelligenceInsightCard key={index} insight={insight} index={index} />
                      ))}
                    {selectedOutcome.insights.filter((insight) => insight.type === "policy").length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No policy insights available for this outcome.</p>
                        <p className="text-sm">Generate intelligence report to see regulatory updates.</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="research" className="space-y-4">
                    {selectedOutcome.insights
                      .filter((insight) => insight.type === "research")
                      .map((insight, index) => (
                        <IntelligenceInsightCard key={index} insight={insight} index={index} />
                      ))}
                    {selectedOutcome.insights.filter((insight) => insight.type === "research").length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No research insights available for this outcome.</p>
                        <p className="text-sm">Generate intelligence report to see academic research.</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="applications">
                    <div className="grid md:grid-cols-3 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center">
                            <BookOpen className="mr-2 h-4 w-4" />
                            Case Studies ({selectedOutcome.realWorldApplications.caseStudies.length})
                          </CardTitle>
                          <CardDescription className="text-xs">Real-world business implementations</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {selectedOutcome.realWorldApplications.caseStudies.map((study, idx) => (
                              <div
                                key={idx}
                                className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                    {study.title}
                                  </h4>
                                  <Badge variant="outline" className="text-xs ml-2 flex-shrink-0">
                                    {study.company}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{study.description}</p>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-green-600 dark:text-green-400">{study.relevance}</span>
                                  {study.link && (
                                    <a
                                      href={study.link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center transition-colors duration-200 hover:underline"
                                    >
                                      <ExternalLink className="h-3 w-3 mr-1" />
                                      View Case Study
                                    </a>
                                  )}
                                  {!study.link && (
                                    <span className="text-xs text-gray-400 flex items-center">
                                      <ExternalLink className="h-3 w-3 mr-1 opacity-50" />
                                      Research Link
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                            {selectedOutcome.realWorldApplications.caseStudies.length === 0 && (
                              <p className="text-xs text-gray-500 italic">No case studies available</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center">
                            <TrendingUp className="mr-2 h-4 w-4" />
                            Current Examples ({selectedOutcome.realWorldApplications.currentExamples.length})
                          </CardTitle>
                          <CardDescription className="text-xs">Industry implementations today</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {selectedOutcome.realWorldApplications.currentExamples.map((example, idx) => (
                              <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                                <div className="flex items-start justify-between mb-2">
                                  <h4 className="text-sm font-medium">{example.title}</h4>
                                  <Badge variant="secondary" className="text-xs ml-2 flex-shrink-0">
                                    {example.sector}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">{example.description}</p>
                              </div>
                            ))}
                            {selectedOutcome.realWorldApplications.currentExamples.length === 0 && (
                              <p className="text-xs text-gray-500 italic">No current examples available</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm flex items-center">
                            <Target className="mr-2 h-4 w-4" />
                            Project Ideas ({selectedOutcome.realWorldApplications.practicalProjects.length})
                          </CardTitle>
                          <CardDescription className="text-xs">Hands-on learning projects</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {selectedOutcome.realWorldApplications.practicalProjects.map((project, idx) => (
                              <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                                <div className="flex items-start justify-between mb-2">
                                  <h4 className="text-sm font-medium">{project.title}</h4>
                                  <Badge
                                    variant={
                                      project.difficulty === "Advanced"
                                        ? "destructive"
                                        : project.difficulty === "Intermediate"
                                          ? "default"
                                          : "secondary"
                                    }
                                    className="text-xs ml-2 flex-shrink-0"
                                  >
                                    {project.difficulty}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{project.description}</p>
                                <div className="flex flex-wrap gap-1">
                                  {project.skills.map((skill, skillIdx) => (
                                    <Badge key={skillIdx} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            ))}
                            {selectedOutcome.realWorldApplications.practicalProjects.length === 0 && (
                              <p className="text-xs text-gray-500 italic">No project ideas available</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="industry">
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">Industry Sectors</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {selectedOutcome.industryRelevance.sectors.map((sector) => (
                              <Badge key={sector} variant="outline">
                                {sector}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-sm">Hiring Companies</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {selectedOutcome.industryRelevance.companies.map((company) => (
                              <Badge key={company} variant="secondary">
                                {company}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          {selectedOutcome && (
            <>
              {/* Skills Analysis Explanation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="mr-2 h-5 w-5" />
                    Skills Analysis Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      {selectedOutcome.skillsAlignment.explanation}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Skills Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={skillsData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {skillsData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Skills Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2 text-green-600">
                        In-Demand Skills ({selectedOutcome.skillsAlignment.inDemandSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedOutcome.skillsAlignment.inDemandSkills.map((skill) => (
                          <Badge key={skill} variant="default" className="bg-green-100 text-green-800">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      {selectedOutcome.skillsAlignment.inDemandSkills.length === 0 && (
                        <p className="text-xs text-gray-500 italic">
                          No skills currently show high market demand indicators
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-2 text-blue-600">
                        Emerging Skills ({selectedOutcome.skillsAlignment.emergingSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedOutcome.skillsAlignment.emergingSkills.map((skill) => (
                          <Badge key={skill} variant="default" className="bg-blue-100 text-blue-800">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      {selectedOutcome.skillsAlignment.emergingSkills.length === 0 && (
                        <p className="text-xs text-gray-500 italic">No emerging technology trends detected</p>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-2 text-orange-600">
                        Skill Gaps ({selectedOutcome.skillsAlignment.skillGaps.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedOutcome.skillsAlignment.skillGaps.map((skill) => (
                          <Badge key={skill} variant="default" className="bg-orange-100 text-orange-800">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      {selectedOutcome.skillsAlignment.skillGaps.length === 0 && (
                        <p className="text-xs text-green-600 italic">All course skills show market relevance!</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="careers" className="space-y-6">
          {selectedOutcome && (
            <>
              {/* Industry Relevance Explanation */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="mr-2 h-5 w-5" />
                      Industry Relevance Score: {Math.round(selectedOutcome.industryRelevance.score)}%
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Progress value={selectedOutcome.industryRelevance.score} className="h-3 mb-3" />
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {selectedOutcome.industryRelevance.explanation}
                    </p>
                    <div className="space-y-2">
                      <p className="text-xs font-medium">Analysis Factors:</p>
                      {selectedOutcome.industryRelevance.reasoning.map((reason, index) => (
                        <div key={index} className="flex items-start">
                          <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-2 mt-2" />
                          <span className="text-xs text-gray-600 dark:text-gray-400">{reason}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Briefcase className="mr-2 h-5 w-5" />
                      Career Path Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {selectedOutcome.careerPaths.explanation}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-medium">Salary Range:</span>
                        <Badge variant="outline">{selectedOutcome.careerPaths.salaryRange}</Badge>
                      </div>
                      <div>
                        <span className="text-xs font-medium">Growth Prospects:</span>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {selectedOutcome.careerPaths.growthProspects}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Briefcase className="mr-2 h-5 w-5" />
                      Career Opportunities
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2">
                        Available Roles ({selectedOutcome.careerPaths.roles.length})
                      </p>
                      <div className="space-y-2">
                        {selectedOutcome.careerPaths.roles.map((role) => (
                          <div key={role} className="flex items-center">
                            <div className="w-2 h-2 bg-blue-600 rounded-full mr-3" />
                            <span className="text-sm">{role}</span>
                          </div>
                        ))}
                      </div>
                      {selectedOutcome.careerPaths.roles.length === 0 && (
                        <p className="text-xs text-gray-500 italic">Career path analysis pending</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Users className="mr-2 h-5 w-5" />
                      Industry Connections
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium mb-2">
                          Key Industries ({selectedOutcome.industryRelevance.sectors.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedOutcome.industryRelevance.sectors.map((sector) => (
                            <Badge key={sector} variant="outline" className="text-xs">
                              {sector}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">
                          Top Hiring Companies ({selectedOutcome.industryRelevance.companies.length})
                        </p>
                        <div className="space-y-2">
                          {selectedOutcome.industryRelevance.companies.map((company) => (
                            <div key={company} className="flex items-center justify-between">
                              <span className="text-sm">{company}</span>
                              <Badge variant="secondary" className="text-xs">
                                Active Hiring
                              </Badge>
                            </div>
                          ))}
                        </div>
                        {selectedOutcome.industryRelevance.companies.length === 0 && (
                          <p className="text-xs text-gray-500 italic">Company analysis in progress</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Curriculum Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.recommendations.curriculumUpdates.map((update, index) => (
                    <div key={index} className="flex items-start">
                      <div className="w-2 h-2 bg-green-600 rounded-full mr-3 mt-2" />
                      <span className="text-sm">{update}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Industry Connections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.recommendations.industryConnections.map((connection, index) => (
                    <div key={index} className="flex items-start">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mr-3 mt-2" />
                      <span className="text-sm">{connection}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Skill Enhancements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {report.recommendations.skillEnhancements.map((enhancement, index) => (
                    <div key={index} className="flex items-start">
                      <div className="w-2 h-2 bg-purple-600 rounded-full mr-3 mt-2" />
                      <span className="text-sm">{enhancement}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="actions" className="space-y-6">
          {selectedOutcome && selectedOutcome.actionableRecommendations && (
            <>
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">Actionable Recommendations for {selectedOutcome.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Prioritized action items based on intelligent analysis of market alignment, skill gaps, and industry
                  relevance.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <Card className="border-red-200 dark:border-red-800">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center text-red-600">
                      <AlertCircle className="mr-2 h-4 w-4" />
                      Immediate Actions (Start Now)
                    </CardTitle>
                    <CardDescription className="text-xs">Quick wins and urgent improvements</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedOutcome.actionableRecommendations.immediate.map((action, index) => (
                        <div key={index} className="p-3 border border-red-100 dark:border-red-900 rounded-lg">
                          <div className="flex items-start">
                            <div className="w-2 h-2 bg-red-600 rounded-full mr-3 mt-2 flex-shrink-0" />
                            <span className="text-sm">{action}</span>
                          </div>
                        </div>
                      ))}
                      {selectedOutcome.actionableRecommendations.immediate.length === 0 && (
                        <p className="text-xs text-gray-500 italic">No immediate actions required</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-yellow-200 dark:border-yellow-800">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center text-yellow-600">
                      <Target className="mr-2 h-4 w-4" />
                      Short-term (1-6 months)
                    </CardTitle>
                    <CardDescription className="text-xs">Strategic improvements and partnerships</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedOutcome.actionableRecommendations.shortTerm.map((action, index) => (
                        <div key={index} className="p-3 border border-yellow-100 dark:border-yellow-900 rounded-lg">
                          <div className="flex items-start">
                            <div className="w-2 h-2 bg-yellow-600 rounded-full mr-3 mt-2 flex-shrink-0" />
                            <span className="text-sm">{action}</span>
                          </div>
                        </div>
                      ))}
                      {selectedOutcome.actionableRecommendations.shortTerm.length === 0 && (
                        <p className="text-xs text-gray-500 italic">No short-term actions identified</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-green-200 dark:border-green-800">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center text-green-600">
                      <TrendingUp className="mr-2 h-4 w-4" />
                      Long-term (6+ months)
                    </CardTitle>
                    <CardDescription className="text-xs">Transformational and strategic initiatives</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedOutcome.actionableRecommendations.longTerm.map((action, index) => (
                        <div key={index} className="p-3 border border-green-100 dark:border-green-900 rounded-lg">
                          <div className="flex items-start">
                            <div className="w-2 h-2 bg-green-600 rounded-full mr-3 mt-2 flex-shrink-0" />
                            <span className="text-sm">{action}</span>
                          </div>
                        </div>
                      ))}
                      {selectedOutcome.actionableRecommendations.longTerm.length === 0 && (
                        <p className="text-xs text-gray-500 italic">No long-term actions identified</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-sm">Implementation Priority</CardTitle>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      <strong>Priority Focus:</strong> Start with immediate actions to address urgent gaps, then build
                      momentum with short-term initiatives. Long-term actions should be planned now but implemented
                      gradually alongside immediate improvements.
                      {selectedOutcome.industryRelevance.score < 70 && (
                        <span className="block mt-2 text-orange-600">
                          <strong>High Priority:</strong> Industry relevance score (
                          {selectedOutcome.industryRelevance.score}%) indicates urgent need for market alignment
                          improvements.
                        </span>
                      )}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </>
          )}

          {!selectedOutcome && (
            <Card>
              <CardContent className="text-center py-8">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50 text-gray-400" />
                <p className="text-gray-500">
                  Select a course outcome from the "Outcomes" tab to view actionable recommendations
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
