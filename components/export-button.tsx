"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Download, FileText, FileSpreadsheet, FileCode, FileImage, ChevronDown, Brain } from "lucide-react"
import { ExportService } from "@/lib/export-service"
import type { ProcessedSyllabusResult } from "@/lib/results-storage"
import type { CourseIntelligenceReport } from "@/lib/intelligence-engine"
import { useToast } from "@/hooks/use-toast"

interface ExportButtonProps {
  data: ProcessedSyllabusResult
  intelligenceReport?: CourseIntelligenceReport
}

export function ExportButton({ data, intelligenceReport }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [isFetchingIntelligence, setIsFetchingIntelligence] = useState(false)
  const { toast } = useToast()

  const fetchIntelligenceData = async (): Promise<CourseIntelligenceReport | undefined> => {
    if (intelligenceReport) {
      return intelligenceReport
    }

    try {
      setIsFetchingIntelligence(true)
      const response = await fetch("/api/intelligence/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          syllabusData: data.syllabusData,
          resultId: data.id 
        }),
      })

      if (response.ok) {
        const reportData = await response.json()
        return reportData as CourseIntelligenceReport
      } else {
        console.error("Failed to fetch intelligence data")
        return undefined
      }
    } catch (error) {
      console.error("Error fetching intelligence data:", error)
      return undefined
    } finally {
      setIsFetchingIntelligence(false)
    }
  }

  const handleExport = async (format: 'pdf' | 'excel' | 'csv' | 'json' | 'word', includeIntelligence: boolean = true) => {
    setIsExporting(true)
    try {
      let finalIntelligenceReport: CourseIntelligenceReport | undefined = undefined
      
      if (includeIntelligence) {
        finalIntelligenceReport = await fetchIntelligenceData()
        if (!finalIntelligenceReport) {
          toast({
            title: "Intelligence Data Warning",
            description: "Exporting without intelligence analysis due to API issues",
            variant: "default",
          })
        }
      }

      await ExportService.exportData(
        {
          syllabusResult: data,
          intelligenceReport: finalIntelligenceReport,
        },
        { 
          format,
          includeIntelligence: includeIntelligence && !!finalIntelligenceReport,
          includeCharts: true 
        }
      )
      
      toast({
        title: "Export Successful",
        description: `Report exported as ${format.toUpperCase()} ${finalIntelligenceReport ? 'with intelligence analysis' : 'with basic data only'}`,
      })
    } catch (error) {
      console.error('Export error:', error)
      toast({
        title: "Export Failed",
        description: "There was an error exporting the report",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const isLoading = isExporting || isFetchingIntelligence

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button disabled={isLoading} className="min-w-[140px]">
          <Download className="mr-2 h-4 w-4" />
          {isLoading ? (isFetchingIntelligence ? "Analyzing..." : "Exporting...") : "Export Report"}
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <div className="px-2 py-1 text-xs text-gray-500 border-b mb-1">
          Export with Intelligence Analysis
        </div>
        
        <DropdownMenuItem onClick={() => handleExport('pdf', true)}>
          <Brain className="mr-2 h-4 w-4 text-blue-500" />
          <div className="flex-1">
            <div>Complete PDF Report</div>
            <div className="text-xs text-gray-500">Includes intelligence insights</div>
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => handleExport('excel', true)}>
          <Brain className="mr-2 h-4 w-4 text-blue-500" />
          <div className="flex-1">
            <div>Complete Excel Report</div>
            <div className="text-xs text-gray-500">All data with intelligence</div>
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => handleExport('csv', true)}>
          <Brain className="mr-2 h-4 w-4 text-blue-500" />
          <div className="flex-1">
            <div>Complete CSV Data</div>
            <div className="text-xs text-gray-500">Structured data export</div>
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <div className="px-2 py-1 text-xs text-gray-500 border-b mb-1">
          Quick Export (Basic Data)
        </div>
        
        <DropdownMenuItem onClick={() => handleExport('pdf', false)}>
          <FileText className="mr-2 h-4 w-4" />
          Basic PDF/HTML
          <span className="ml-auto text-xs text-gray-500">Fast</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => handleExport('word', true)}>
          <FileText className="mr-2 h-4 w-4" />
          Word Document
          <span className="ml-auto text-xs text-gray-500">.rtf</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => handleExport('json', true)}>
          <FileCode className="mr-2 h-4 w-4" />
          Complete JSON
          <span className="ml-auto text-xs text-gray-500">All data</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
