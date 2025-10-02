"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { CourseIntelligenceReport } from "@/lib/intelligence-engine"

interface IntelligenceResult {
  courseOutcome: string
  intelligenceType: string
  result: string
  sources: string[]
  generatedAt: string
}

interface IntelligenceContextType {
  // AI Intelligence state
  intelligenceResults: Record<string, Record<string, IntelligenceResult>>
  intelligenceLoading: Record<string, string | null>
  intelligenceErrors: Record<string, Record<string, string>>
  setIntelligenceResult: (outcomeId: string, type: string, result: IntelligenceResult) => void
  setIntelligenceLoading: (outcomeId: string, type: string | null) => void
  setIntelligenceError: (outcomeId: string, type: string, error: string) => void
  clearIntelligenceError: (outcomeId: string, type: string) => void

  // Intelligence Report state
  report: CourseIntelligenceReport | null
  reportLoading: boolean
  reportError: string | null
  setReport: (report: CourseIntelligenceReport | null) => void
  setReportLoading: (loading: boolean) => void
  setReportError: (error: string | null) => void
}

const IntelligenceContext = createContext<IntelligenceContextType | undefined>(undefined)

export function IntelligenceProvider({ children }: { children: ReactNode }) {
  // AI Intelligence state
  const [intelligenceResults, setIntelligenceResults] = useState<Record<string, Record<string, IntelligenceResult>>>({})
  const [intelligenceLoading, setIntelligenceLoadingState] = useState<Record<string, string | null>>({})
  const [intelligenceErrors, setIntelligenceErrors] = useState<Record<string, Record<string, string>>>({})

  // Intelligence Report state
  const [report, setReport] = useState<CourseIntelligenceReport | null>(null)
  const [reportLoading, setReportLoading] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)

  const setIntelligenceResult = (outcomeId: string, type: string, result: IntelligenceResult) => {
    setIntelligenceResults((prev) => ({
      ...prev,
      [outcomeId]: {
        ...prev[outcomeId],
        [type]: result,
      },
    }))
  }

  const setIntelligenceLoading = (outcomeId: string, type: string | null) => {
    setIntelligenceLoadingState((prev) => ({
      ...prev,
      [outcomeId]: type,
    }))
  }

  const setIntelligenceError = (outcomeId: string, type: string, error: string) => {
    setIntelligenceErrors((prev) => ({
      ...prev,
      [outcomeId]: {
        ...prev[outcomeId],
        [type]: error,
      },
    }))
  }

  const clearIntelligenceError = (outcomeId: string, type: string) => {
    setIntelligenceErrors((prev) => {
      const newErrors = { ...prev }
      if (newErrors[outcomeId]) {
        const outcomeErrors = { ...newErrors[outcomeId] }
        delete outcomeErrors[type]
        newErrors[outcomeId] = outcomeErrors
      }
      return newErrors
    })
  }

  return (
    <IntelligenceContext.Provider
      value={{
        intelligenceResults,
        intelligenceLoading,
        intelligenceErrors,
        setIntelligenceResult,
        setIntelligenceLoading,
        setIntelligenceError,
        clearIntelligenceError,
        report,
        reportLoading,
        reportError,
        setReport,
        setReportLoading,
        setReportError,
      }}
    >
      {children}
    </IntelligenceContext.Provider>
  )
}

export function useIntelligence() {
  const context = useContext(IntelligenceContext)
  if (context === undefined) {
    throw new Error("useIntelligence must be used within an IntelligenceProvider")
  }
  return context
}
