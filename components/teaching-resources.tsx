"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { FileText, Lightbulb, MessageSquare, Download, Loader2, BookOpen, TrendingUp } from "lucide-react"

interface Course {
  id: string
  name: string
  code: string
  semester: string
  students: number
  lastUpdated: string
  relevanceScore: number
  status: string
  nextClass: string
  completionRate: number
}

interface CaseStudyResource {
  title: string
  description: string
  content: string
  questions: string[]
  learningOutcomes: string[]
}

interface DiscussionResource {
  title: string
  topics: string[]
  currentEvents: string[]
}

interface AssignmentResource {
  title: string
  description: string
  requirements: string[]
  deliverables: string[]
  timeline: string
}

interface ResourceTypes {
  caseStudy: CaseStudyResource
  discussion: DiscussionResource
  assignment: AssignmentResource
}

type ResourceType = keyof ResourceTypes

interface TeachingResourcesProps {
  courses: Course[]
}

export function TeachingResources({ courses }: TeachingResourcesProps) {
  const [selectedCourse, setSelectedCourse] = useState<string>(courses[0]?.id || "")
  const [generatingResource, setGeneratingResource] = useState<string | null>(null)
  const [generatedResources, setGeneratedResources] = useState<Partial<ResourceTypes>>({})

  const generateResource = async (type: ResourceType) => {
    setGeneratingResource(type)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const mockResources: ResourceTypes = {
      caseStudy: {
        title: "Amazon's Supply Chain Resilience During COVID-19",
        description:
          "A comprehensive case study examining how Amazon adapted its supply chain operations during the pandemic",
        content:
          "This case study explores Amazon's strategic response to unprecedented demand surges and supply chain disruptions...",
        questions: [
          "How did Amazon's existing infrastructure help during the crisis?",
          "What new technologies were implemented to handle increased demand?",
          "What lessons can other companies learn from Amazon's approach?",
        ],
        learningOutcomes: ["Strategic thinking", "Crisis management", "Technology adoption"],
      },
      discussion: {
        title: "The Future of Last-Mile Delivery",
        topics: [
          "Impact of drone delivery on traditional logistics",
          "Sustainability concerns in urban delivery",
          "Role of AI in route optimization",
          "Consumer expectations vs. environmental impact",
        ],
        currentEvents: [
          "Amazon's drone delivery expansion in rural areas",
          "Zomato's electric vehicle adoption in Indian cities",
          "Government regulations on delivery vehicle emissions",
        ],
      },
      assignment: {
        title: "Design a Sustainable Supply Chain Network",
        description:
          "Students will design a supply chain network for a startup focusing on sustainability and cost-effectiveness",
        requirements: [
          "Identify 3 potential suppliers with sustainability credentials",
          "Design distribution network covering 5 major Indian cities",
          "Calculate total logistics costs and carbon footprint",
          "Propose technology solutions for tracking and optimization",
        ],
        deliverables: ["Network diagram", "Cost analysis", "Sustainability report", "Technology roadmap"],
        timeline: "3 weeks",
      },
    }

    setGeneratedResources((prev) => ({
      ...prev,
      [type]: mockResources[type],
    }))

    setGeneratingResource(null)
  }

  const selectedCourseData = courses.find((c) => c.id === selectedCourse)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="mr-2 h-5 w-5" />
            AI-Powered Teaching Resources
          </CardTitle>
          <CardDescription>
            Generate current, relevant teaching materials based on real-world developments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="course-select">Select Course</Label>
              <select
                id="course-select"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full mt-1 p-2 border rounded-md bg-background"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.code})
                  </option>
                ))}
              </select>
            </div>

            {selectedCourseData && (
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedCourseData.students}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Students</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{selectedCourseData.relevanceScore}%</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Industry Relevance</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{selectedCourseData.completionRate}%</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="generate" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate">Generate Resources</TabsTrigger>
          <TabsTrigger value="library">Resource Library</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-sm">
                  <FileText className="mr-2 h-4 w-4" />
                  Case Studies
                </CardTitle>
                <CardDescription className="text-xs">
                  Real-world business scenarios based on current events
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => generateResource("caseStudy")}
                  disabled={generatingResource === "caseStudy"}
                  className="w-full"
                  size="sm"
                >
                  {generatingResource === "caseStudy" ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Case Study"
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-sm">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Discussion Topics
                </CardTitle>
                <CardDescription className="text-xs">
                  Current events and trends for classroom discussions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => generateResource("discussion")}
                  disabled={generatingResource === "discussion"}
                  className="w-full"
                  size="sm"
                >
                  {generatingResource === "discussion" ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Topics"
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-sm">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Assignments
                </CardTitle>
                <CardDescription className="text-xs">
                  Practical assignments with real-world applications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => generateResource("assignment")}
                  disabled={generatingResource === "assignment"}
                  className="w-full"
                  size="sm"
                >
                  {generatingResource === "assignment" ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Assignment"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Generated Resources Display */}
          {Object.keys(generatedResources).length > 0 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Generated Resources</h3>

              {generatedResources.caseStudy && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center">
                        <FileText className="mr-2 h-5 w-5" />
                        Case Study: {generatedResources.caseStudy.title}
                      </span>
                      <Button size="sm" variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </CardTitle>
                    <CardDescription>{generatedResources.caseStudy.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Content Preview</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{generatedResources.caseStudy.content}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Discussion Questions</h4>
                      <div className="space-y-1">
                        {generatedResources.caseStudy.questions.map((question: string, index: number) => (
                          <div key={index} className="flex items-start">
                            <div className="w-2 h-2 bg-blue-600 rounded-full mr-3 mt-2" />
                            <span className="text-sm">{question}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Learning Outcomes</h4>
                      <div className="flex flex-wrap gap-2">
                        {generatedResources.caseStudy.learningOutcomes.map((outcome: string) => (
                          <Badge key={outcome} variant="secondary">
                            {outcome}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {generatedResources.discussion && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center">
                        <MessageSquare className="mr-2 h-5 w-5" />
                        Discussion: {generatedResources.discussion.title}
                      </span>
                      <Button size="sm" variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Discussion Topics</h4>
                      <div className="space-y-2">
                        {generatedResources.discussion.topics.map((topic: string, index: number) => (
                          <div key={index} className="flex items-start">
                            <div className="w-2 h-2 bg-green-600 rounded-full mr-3 mt-2" />
                            <span className="text-sm">{topic}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Current Events Context</h4>
                      <div className="space-y-2">
                        {generatedResources.discussion.currentEvents.map((event: string, index: number) => (
                          <div key={index} className="flex items-start">
                            <TrendingUp className="mr-2 h-4 w-4 text-blue-600 mt-0.5" />
                            <span className="text-sm">{event}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {generatedResources.assignment && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center">
                        <BookOpen className="mr-2 h-5 w-5" />
                        Assignment: {generatedResources.assignment.title}
                      </span>
                      <Button size="sm" variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </CardTitle>
                    <CardDescription>{generatedResources.assignment.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Requirements</h4>
                      <div className="space-y-1">
                        {generatedResources.assignment.requirements.map((req: string, index: number) => (
                          <div key={index} className="flex items-start">
                            <div className="w-2 h-2 bg-purple-600 rounded-full mr-3 mt-2" />
                            <span className="text-sm">{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Deliverables</h4>
                        <div className="flex flex-wrap gap-2">
                          {generatedResources.assignment.deliverables.map((deliverable: string) => (
                            <Badge key={deliverable} variant="outline">
                              {deliverable}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Timeline</h4>
                        <Badge variant="secondary">{generatedResources.assignment.timeline}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="library" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Resource Library</CardTitle>
              <CardDescription>Previously generated and saved teaching resources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No saved resources yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">Generate resources to build your library</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Resource Templates</CardTitle>
              <CardDescription>Customizable templates for creating teaching materials</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Case Study Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" className="w-full bg-transparent">
                      Use Template
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Assignment Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" className="w-full bg-transparent">
                      Use Template
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Quiz Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" variant="outline" className="w-full bg-transparent">
                      Use Template
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
