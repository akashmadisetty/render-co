"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { Target, TrendingUp, Award, BookOpen, ExternalLink } from "lucide-react"

interface Course {
  id: string
  name: string
  skillsGained: string[]
  relevanceScore: number
}

interface SkillsAnalysisProps {
  courses: Course[]
}

export function SkillsAnalysis({ courses }: SkillsAnalysisProps) {
  // Aggregate all skills from courses
  const allSkills = courses.flatMap((course) => course.skillsGained)
  const uniqueSkills = [...new Set(allSkills)]

  // Mock industry demand data
  const skillDemandData = uniqueSkills.map((skill) => ({
    skill,
    demand: Math.round(Math.random() * 40 + 60), // 60-100% demand
    proficiency: Math.round(Math.random() * 30 + 70), // 70-100% proficiency
    marketValue: Math.round(Math.random() * 50 + 50), // 50-100% market value
  }))

  // Skills categorization
  const skillCategories = {
    technical: ["Data Analytics", "Process Optimization", "Financial Analysis", "Risk Assessment"],
    strategic: ["Strategic Thinking", "Global Strategy", "Investment Strategy", "Market Analysis"],
    interpersonal: ["Cultural Intelligence", "Vendor Management", "Stakeholder Management"],
    emerging: ["Digital Transformation", "AI Integration", "Sustainability Practices"],
  }

  const categoryData = Object.entries(skillCategories).map(([category, skills]) => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    value: skills.filter((skill) => uniqueSkills.includes(skill)).length,
    total: skills.length,
  }))

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"]

  // Skills gap analysis
  const inDemandSkills = ["Digital Transformation", "Data Analytics", "Sustainability Practices", "AI Integration"]
  const skillGaps = inDemandSkills.filter((skill) => !uniqueSkills.includes(skill))

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="mr-2 h-5 w-5" />
            Skills Portfolio Analysis
          </CardTitle>
          <CardDescription>Comprehensive analysis of your acquired skills and market alignment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{uniqueSkills.length}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Skills Acquired</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {Math.round(skillDemandData.reduce((sum, skill) => sum + skill.demand, 0) / skillDemandData.length)}%
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Market Demand</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {Math.round(
                  skillDemandData.reduce((sum, skill) => sum + skill.proficiency, 0) / skillDemandData.length,
                )}
                %
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Proficiency</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{skillGaps.length}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Skills to Develop</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Skills by Category</CardTitle>
            <CardDescription>Distribution of your skills across different categories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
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
            <CardTitle>Market Demand vs Proficiency</CardTitle>
            <CardDescription>How your skills align with market demand</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={skillDemandData.slice(0, 6)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="skill" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="demand" fill="#3b82f6" name="Market Demand %" />
                <Bar dataKey="proficiency" fill="#10b981" name="Your Proficiency %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="mr-2 h-5 w-5" />
              Top Skills
            </CardTitle>
            <CardDescription>Your strongest skills based on course outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {skillDemandData
                .sort((a, b) => b.proficiency - a.proficiency)
                .slice(0, 5)
                .map((skill, index) => (
                  <div key={skill.skill} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">{skill.skill}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{skill.proficiency}%</span>
                    </div>
                    <Progress value={skill.proficiency} className="h-2" />
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Skills Gap Analysis
            </CardTitle>
            <CardDescription>High-demand skills you should consider developing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {skillGaps.map((skill) => (
                <div key={skill} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{skill}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">High market demand</p>
                  </div>
                  <Badge variant="outline" className="bg-orange-50 text-orange-700">
                    Recommended
                  </Badge>
                </div>
              ))}
              <Button className="w-full">
                <BookOpen className="mr-2 h-4 w-4" />
                Find Learning Resources
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Skills Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {skillDemandData.map((skill) => (
              <div key={skill.skill} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium">{skill.skill}</h3>
                  <div className="flex gap-2">
                    <Badge variant="outline">Demand: {skill.demand}%</Badge>
                    <Badge variant="outline">Proficiency: {skill.proficiency}%</Badge>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Market Demand</p>
                    <Progress value={skill.demand} className="h-2" />
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Your Proficiency</p>
                    <Progress value={skill.proficiency} className="h-2" />
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Market Value</p>
                    <Progress value={skill.marketValue} className="h-2" />
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Find Jobs
                  </Button>
                  <Button size="sm" variant="outline">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Improve Skill
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
