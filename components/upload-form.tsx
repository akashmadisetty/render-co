"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, FileText, Loader2, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === "application/pdf") {
      const maxSize = 20 * 1024 * 1024 // 20MB limit for Gemini API
      if (selectedFile.size > maxSize) {
        toast({
          title: "File too large",
          description: "Please select a PDF file smaller than 20MB",
          variant: "destructive",
        })
        return
      }
      setFile(selectedFile)
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF file",
        variant: "destructive",
      })
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setIsUploading(true)
    try {
      console.log("[v0] Starting file upload:", file.name)
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload-syllabus", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        const result = await response.json()
        console.log("[v0] Upload successful, result ID:", result.id)
        toast({
          title: "Upload successful",
          description: "Your syllabus has been processed successfully",
        })

        if (typeof window !== "undefined") {
          sessionStorage.setItem(`syllabus_result_${result.id}`, JSON.stringify(result.data))
          console.log("[v0] Stored result in sessionStorage for ID:", result.id)
        }

        router.push(`/results/${result.id}`)
      } else {
        const errorData = await response.json().catch(() => ({ error: "Unknown error occurred" }))
        console.error("[v0] Upload failed:", errorData)
        throw new Error(errorData.error || `Upload failed with status ${response.status}`)
      }
    } catch (error) {
      console.error("[v0] Upload error:", error)
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "There was an error processing your file",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="syllabus">Course Syllabus (PDF, max 20MB)</Label>
        <div className="flex items-center space-x-2">
          <Input id="syllabus" type="file" accept=".pdf" onChange={handleFileChange} className="flex-1" />
        </div>
      </div>

      {file && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium">{file.name}</span>
              <span className="text-sm text-gray-500">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Button onClick={handleUpload} disabled={!file || isUploading} className="w-full" size="lg">
        {isUploading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Upload & Process
          </>
        )}
      </Button>
    </div>
  )
}
