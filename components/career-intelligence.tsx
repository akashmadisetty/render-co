"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Briefcase, MapPin, DollarSign, ExternalLink, Star, Users, Building } from "lucide-react"

interface CareerOpportunity {
  title: string
  company: string
  location: string
  salary: string
  match: number
  skills: string[]
  posted: string
}

interface Course {
  id: string
  name: string
  skillsGained: string[]
}

interface CareerIntelligenceProps {
  opportunities: CareerOpportunity[]
  studentCourses: Course[]
}

export function CareerIntelligence({ opportunities, studentCourses }: CareerIntelligenceProps) {
  const [selectedOpportunity, setSelectedOpportunity] = useState<CareerOpportunity | null>(null)

  const industryTrends = [
    {
      industry: "Supply Chain & Logistics",
      growth: "+18%",
      demand: "High",
      avgSalary: "₹8-15 LPA",
      topSkills: ["Process Optimization", "Data Analytics", "Vendor Management"],
    },
    {
      industry: "International Business",
      growth: "+15%",
      demand: "High",
      avgSalary: "₹9-16 LPA",
      topSkills: ["Global Strategy", "Cultural Intelligence", "Trade Regulations"],
    },
    {
      industry: "Financial Services",
      growth: "+12%",
      demand: "Medium",
      avgSalary: "₹7-14 LPA",
      topSkills: ["Financial Analysis", "Risk Management", "Investment Strategy"],
    },
  ]

  const salaryTrends = [
    { experience: "0-2 years", range: "₹6-10 LPA", growth: "+8%" },
    { experience: "2-5 years", range: "₹10-18 LPA", growth: "+12%" },
    { experience: "5+ years", range: "₹18-30 LPA", growth: "+15%" },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Briefcase className="mr-2 h-5 w-5" />
            Career Intelligence Dashboard
          </CardTitle>
          <CardDescription>
            Personalized career opportunities and market insights based on your course outcomes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{opportunities.length}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Job Matches</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {Math.round(opportunities.reduce((sum, opp) => sum + opp.match, 0) / opportunities.length)}%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Match Score</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {studentCourses.reduce((total, course) => total + course.skillsGained.length, 0)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Skills Acquired</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="opportunities" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="opportunities">Job Opportunities</TabsTrigger>
          <TabsTrigger value="trends">Industry Trends</TabsTrigger>
          <TabsTrigger value="salary">Salary Analysis</TabsTrigger>
          <TabsTrigger value="networking">Networking</TabsTrigger>
        </TabsList>

        <TabsContent value="opportunities" className="space-y-4">
          <div className="grid gap-6">
            {opportunities.map((opportunity, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Building className="h-8 w-8 text-blue-600" />
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {opportunity.title}
                          <Badge variant="outline" className="bg-green-50 text-green-700">
                            {opportunity.match}% match
                          </Badge>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-4">
                          <span className="flex items-center">
                            <Building className="mr-1 h-4 w-4" />
                            {opportunity.company}
                          </span>
                          <span className="flex items-center">
                            <MapPin className="mr-1 h-4 w-4" />
                            {opportunity.location}
                          </span>
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">{opportunity.salary}</div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Posted {opportunity.posted}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Required Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {opportunity.skills.map((skill) => {
                          const hasSkill = studentCourses.some((course) => course.skillsGained.includes(skill))
                          return (
                            <Badge
                              key={skill}
                              variant={hasSkill ? "default" : "outline"}
                              className={hasSkill ? "bg-green-100 text-green-800" : ""}
                            >
                              {skill}
                              {hasSkill && <Star className="ml-1 h-3 w-3" />}
                            </Badge>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-2">Match Analysis</p>
                      <Progress value={opportunity.match} className="h-2" />
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Based on your course outcomes and skills
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Apply Now
                      </Button>
                      <Button size="sm" variant="outline">
                        Save Job
                      </Button>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid gap-6">
            {industryTrends.map((trend, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{trend.industry}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        {trend.growth} growth
                      </Badge>
                      <Badge variant={trend.demand === "High" ? "default" : "secondary"}>{trend.demand} demand</Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Average Salary Range</p>
                      <div className="text-lg font-bold text-green-600">{trend.avgSalary}</div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Top Skills in Demand</p>
                      <div className="flex flex-wrap gap-2">
                        {trend.topSkills.map((skill) => (
                          <Badge key={skill} variant="outline">
                            {skill}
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

        <TabsContent value="salary" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Salary Trends Analysis
              </CardTitle>
              <CardDescription>Expected salary ranges based on experience and market trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {salaryTrends.map((trend, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{trend.experience}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Experience level</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-green-600">{trend.range}</p>
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        {trend.growth} YoY growth
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Salary Negotiation Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3 mt-2" />
                  <span className="text-sm">Research industry standards and company-specific salary ranges</span>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3 mt-2" />
                  <span className="text-sm">Highlight your unique skills and course outcomes during negotiations</span>
                </div>
                <div className="flex items-start">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3 mt-2" />
                  <span className="text-sm">
                    Consider total compensation including benefits and growth opportunities
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="networking" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Professional Networking
              </CardTitle>
              <CardDescription>Connect with industry professionals and alumni</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Alumni Network</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Supply Chain professionals</span>
                        <Badge variant="outline">45 alumni</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">International Business experts</span>
                        <Badge variant="outline">32 alumni</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Financial analysts</span>
                        <Badge variant="outline">28 alumni</Badge>
                      </div>
                    </div>
                    <Button size="sm" className="w-full mt-4">
                      Connect with Alumni
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Industry Events</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="border-l-4 border-blue-600 pl-3">
                        <p className="text-sm font-medium">Supply Chain Summit 2024</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">March 15, Mumbai</p>
                      </div>
                      <div className="border-l-4 border-green-600 pl-3">
                        <p className="text-sm font-medium">International Trade Conference</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">April 2, Delhi</p>
                      </div>
                    </div>
                    <Button size="sm" className="w-full mt-4">
                      View All Events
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
