"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  TrendingUp, 
  Briefcase, 
  BookOpen, 
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp 
} from "lucide-react"
import { MarkdownRenderer } from "./markdown-renderer"
import { useState } from "react"
import type { IntelligenceInsight } from "@/lib/intelligence-engine"

interface IntelligenceInsightCardProps {
  insight: IntelligenceInsight
  index: number
}

export function IntelligenceInsightCard({ insight, index }: IntelligenceInsightCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  
  const getIcon = (type: string) => {
    switch (type) {
      case "news": return <TrendingUp className="h-4 w-4 text-blue-500" />
      case "jobs": return <Briefcase className="h-4 w-4 text-green-500" />
      case "policy": return <BookOpen className="h-4 w-4 text-purple-500" />
      case "research": return <Search className="h-4 w-4 text-orange-500" />
      default: return <TrendingUp className="h-4 w-4 text-gray-500" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "news": return "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800"
      case "jobs": return "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800"
      case "policy": return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800"
      case "research": return "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800"
      default: return "bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800"
    }
  }

  const relevanceScore = Math.round(insight.relevanceScore)
  const getRelevanceColor = (score: number) => {
    if (score >= 80) return "bg-green-500"
    if (score >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <Card className={`border-l-4 ${getTypeColor(insight.type)} transition-all hover:shadow-md`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-start justify-between text-sm">
          <div className="flex items-start space-x-2 flex-1">
            {getIcon(insight.type)}
            <div className="flex-1">
              <div className="font-semibold text-gray-900 dark:text-gray-100">
                {insight.title}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">
                  {insight.type.toUpperCase()}
                </Badge>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${getRelevanceColor(relevanceScore)}`} />
                  <span>{relevanceScore}% relevant</span>
                </div>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-6 w-6 p-0"
          >
            {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <MarkdownRenderer 
          content={insight.content} 
          truncate={isExpanded ? undefined : 200}
          className="mb-3"
        />
        
        {insight.sources.length > 0 && (
          <div className="border-t pt-3 mt-3">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
              Sources ({insight.sources.length}):
            </p>
            <div className="space-y-1">
              {insight.sources.slice(0, isExpanded ? undefined : 2).map((source, idx) => (
                <div key={idx} className="flex items-start space-x-2 text-xs">
                  <ExternalLink className="h-3 w-3 mt-0.5 text-gray-400 flex-shrink-0" />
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
              {!isExpanded && insight.sources.length > 2 && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  +{insight.sources.length - 2} more sources
                </p>
              )}
            </div>
          </div>
        )}

        {insight.tags.length > 0 && (
          <div className="border-t pt-3 mt-3">
            <div className="flex flex-wrap gap-1">
              {insight.tags.map((tag, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
