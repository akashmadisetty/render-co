import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, BookOpen, TrendingUp, BrainCircuit } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">Syllabus Intelligence Platform</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Transform static course syllabi into dynamic, real-time learning ecosystems. Connect course outcomes to
            current industry trends, job opportunities, and policy changes.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Upload className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle>PDF Processing</CardTitle>
              <CardDescription>
                Upload syllabi and extract course outcomes, topics, and learning objectives automatically
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <TrendingUp className="h-12 w-12 text-green-600 mb-4" />
              <CardTitle>Real-Time Intelligence</CardTitle>
              <CardDescription>
                Get current news, policy changes, and market trends related to your course outcomes
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <BrainCircuit className="h-12 w-12 text-purple-600 mb-4" />
              <CardTitle>AI-Powered Insights</CardTitle>
              <CardDescription>
                Leverage Perplexity AI to connect academic content with real-world applications
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/upload">
              <Button size="lg" className="text-lg px-8 py-3">
                <Upload className="mr-2 h-5 w-5" />
                Upload Syllabus
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
