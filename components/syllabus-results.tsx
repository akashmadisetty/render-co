"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Target, Clock } from "lucide-react"
import { IntelligenceGenerator } from "@/components/intelligence-generator"
import { IntelligenceReport } from "@/components/intelligence-report"
import { IntelligenceProvider } from "@/contexts/intelligence-context"
import type { SyllabusData } from "@/lib/pdf-processor"
import type { ProcessedSyllabusResult } from "@/lib/results-storage"

interface SyllabusResultsProps {
  data: SyllabusData
  processedResult?: ProcessedSyllabusResult
}

export function SyllabusResults({ data, processedResult }: SyllabusResultsProps) {
  return (
    <IntelligenceProvider>
      <div className="space-y-6">
        {/* Course Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="mr-2 h-5 w-5" />
              Course Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Course Name</p>
                <p className="text-lg font-semibold">{data.courseName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Course Code</p>
                <p className="text-lg font-semibold">{data.courseCode}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Credits</p>
                <p className="text-lg font-semibold">{data.credits}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Semester</p>
                <p className="text-lg font-semibold">{data.semester}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="outcomes" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="outcomes">Course Outcomes</TabsTrigger>
            <TabsTrigger value="units">Course Units</TabsTrigger>
            <TabsTrigger value="assessment">Assessment</TabsTrigger>
            <TabsTrigger value="intelligence">AI Intelligence</TabsTrigger>
            <TabsTrigger value="report">Intelligence Report</TabsTrigger>
          </TabsList>

          <TabsContent value="outcomes" className="space-y-4">
            <div className="grid gap-6">
              {data.courseOutcomes.map((outcome) => (
                <Card key={outcome.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center">
                        <Target className="mr-2 h-5 w-5" />
                        {outcome.id}: {outcome.title}
                      </span>
                    </CardTitle>
                    <CardDescription>{outcome.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Key Skills</p>
                        <div className="flex flex-wrap gap-2">
                          {outcome.skills.map((skill) => (
                            <Badge key={skill} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">Topics Covered</p>
                        <div className="flex flex-wrap gap-2">
                          {outcome.topics.map((topic) => (
                            <Badge key={topic} variant="outline">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="units" className="space-y-4">
            <div className="grid gap-4">
              {data.units.map((unit) => (
                <Card key={unit.unitNumber}>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Clock className="mr-2 h-5 w-5" />
                      Unit {unit.unitNumber}: {unit.title}
                    </CardTitle>
                    <CardDescription>{unit.hours} hours</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {unit.topics.map((topic) => (
                        <Badge key={topic} variant="outline">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="assessment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Assessment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.assessmentMethods.map((method, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mr-3" />
                      <span>{method}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Textbooks</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {data.textbooks.map((book, index) => (
                      <p key={index} className="text-sm">
                        {book}
                      </p>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>References</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {data.references.map((ref, index) => (
                      <p key={index} className="text-sm">
                        {ref}
                      </p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="intelligence" className="space-y-6">
            {data.courseOutcomes.map((outcome) => (
              <IntelligenceGenerator
                key={outcome.id}
                courseOutcome={outcome}
                courseName={data.courseName}
                syllabusData={data}
              />
            ))}
          </TabsContent>

          {/* Added new Intelligence Report tab */}
          <TabsContent value="report" className="space-y-6">
            <IntelligenceReport syllabusData={data} processedResult={processedResult} />
          </TabsContent>
        </Tabs>
      </div>
    </IntelligenceProvider>
  )
}
