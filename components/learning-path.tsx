"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Circle, Play, BookOpen, Award, Target } from "lucide-react"

interface StudentProfile {
  name: string
  program: string
  semester: string
  cgpa: number
  completedCredits: number
  totalCredits: number
}

interface Course {
  id: string
  name: string
  skillsGained: string[]
}

interface LearningPathProps {
  studentProfile: StudentProfile
  courses: Course[]
}

export function LearningPath({ studentProfile, courses }: LearningPathProps) {
  const learningPaths = [
    {
      id: "supply-chain-specialist",
      title: "Supply Chain Specialist",
      description: "Become an expert in end-to-end supply chain management",
      duration: "6 months",
      difficulty: "Intermediate",
      progress: 65,
      steps: [
        { title: "Supply Chain Fundamentals", completed: true, current: false },
        { title: "Logistics & Transportation", completed: true, current: false },
        { title: "Vendor Management", completed: false, current: true },
        { title: "Digital Supply Chain", completed: false, current: false },
        { title: "Sustainability Practices", completed: false, current: false },
      ],
      skills: ["Process Optimization", "Vendor Management", "Data Analytics", "Sustainability"],
      careerOutcomes: ["Supply Chain Manager", "Logistics Coordinator", "Operations Analyst"],
    },
    {
      id: "international-business-expert",
      title: "International Business Expert",
      description: "Master global business strategies and cross-cultural management",
      duration: "8 months",
      difficulty: "Advanced",
      progress: 40,
      steps: [
        { title: "Global Market Analysis", completed: true, current: false },
        { title: "Cultural Intelligence", completed: false, current: true },
        { title: "International Trade Regulations", completed: false, current: false },
        { title: "Cross-border Finance", completed: false, current: false },
        { title: "Global Strategy Implementation", completed: false, current: false },
      ],
      skills: ["Global Strategy", "Cultural Intelligence", "Market Analysis", "Trade Regulations"],
      careerOutcomes: ["International Business Manager", "Global Strategy Consultant", "Trade Specialist"],
    },
    {
      id: "financial-analyst",
      title: "Financial Analyst",
      description: "Develop expertise in financial analysis and investment strategies",
      duration: "5 months",
      difficulty: "Intermediate",
      progress: 30,
      steps: [
        { title: "Financial Statement Analysis", completed: true, current: false },
        { title: "Investment Valuation", completed: false, current: true },
        { title: "Risk Assessment", completed: false, current: false },
        { title: "Portfolio Management", completed: false, current: false },
        { title: "Financial Modeling", completed: false, current: false },
      ],
      skills: ["Financial Analysis", "Risk Assessment", "Investment Strategy", "Data Modeling"],
      careerOutcomes: ["Financial Analyst", "Investment Advisor", "Risk Manager"],
    },
  ]

  const recommendedResources = [
    {
      type: "Course",
      title: "Advanced Supply Chain Analytics",
      provider: "Coursera",
      duration: "4 weeks",
      rating: 4.8,
    },
    {
      type: "Certification",
      title: "Certified Supply Chain Professional (CSCP)",
      provider: "APICS",
      duration: "3 months",
      rating: 4.9,
    },
    {
      type: "Workshop",
      title: "Digital Transformation in Supply Chain",
      provider: "Industry Expert",
      duration: "2 days",
      rating: 4.7,
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5" />
            Personalized Learning Paths
          </CardTitle>
          <CardDescription>AI-curated learning journeys based on your course outcomes and career goals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{learningPaths.length}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Available Paths</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {Math.round(learningPaths.reduce((sum, path) => sum + path.progress, 0) / learningPaths.length)}%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Progress</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {learningPaths.reduce((total, path) => total + path.skills.length, 0)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Skills to Gain</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        {learningPaths.map((path) => (
          <Card key={path.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {path.title}
                    <Badge variant={path.difficulty === "Advanced" ? "default" : "secondary"}>{path.difficulty}</Badge>
                  </CardTitle>
                  <CardDescription>{path.description}</CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">{path.progress}%</div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Complete</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Overall Progress</span>
                    <span>{path.progress}%</span>
                  </div>
                  <Progress value={path.progress} className="h-2" />
                </div>

                <div>
                  <h4 className="font-medium mb-3">Learning Steps</h4>
                  <div className="space-y-3">
                    {path.steps.map((step, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        {step.completed ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : step.current ? (
                          <Play className="h-5 w-5 text-blue-600" />
                        ) : (
                          <Circle className="h-5 w-5 text-gray-400" />
                        )}
                        <span
                          className={`text-sm ${
                            step.completed
                              ? "text-green-600"
                              : step.current
                                ? "text-blue-600 font-medium"
                                : "text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          {step.title}
                        </span>
                        {step.current && <Badge variant="outline">Current</Badge>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Skills You'll Gain</h4>
                    <div className="flex flex-wrap gap-2">
                      {path.skills.map((skill) => (
                        <Badge key={skill} variant="outline">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Career Outcomes</h4>
                    <div className="space-y-1">
                      {path.careerOutcomes.map((outcome) => (
                        <div key={outcome} className="flex items-center">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mr-2" />
                          <span className="text-sm">{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>Duration: {path.duration}</span>
                    <span>•</span>
                    <span>
                      {path.steps.filter((s) => s.completed).length}/{path.steps.length} steps completed
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm">
                      <Play className="mr-2 h-4 w-4" />
                      Continue
                    </Button>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="mr-2 h-5 w-5" />
            Recommended Learning Resources
          </CardTitle>
          <CardDescription>Curated resources to accelerate your learning journey</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {recommendedResources.map((resource, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center justify-between">
                    {resource.title}
                    <Badge variant="outline">{resource.type}</Badge>
                  </CardTitle>
                  <CardDescription className="text-xs">{resource.provider}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{resource.duration}</span>
                    <div className="flex items-center">
                      <Award className="h-4 w-4 text-yellow-500 mr-1" />
                      <span className="text-sm">{resource.rating}</span>
                    </div>
                  </div>
                  <Button size="sm" className="w-full">
                    Start Learning
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
