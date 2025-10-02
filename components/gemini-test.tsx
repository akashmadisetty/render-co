"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle, XCircle, TestTube } from "lucide-react"

export function GeminiTestComponent() {
  const [configStatus, setConfigStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [configResult, setConfigResult] = useState<any>(null)
  const [testResult, setTestResult] = useState<any>(null)
  const [file, setFile] = useState<File | null>(null)

  const checkConfiguration = async () => {
    setConfigStatus('loading')
    try {
      const response = await fetch('/api/test-gemini')
      const data = await response.json()
      setConfigResult(data)
      setConfigStatus(response.ok ? 'success' : 'error')
    } catch (error) {
      setConfigResult({ error: 'Network error' })
      setConfigStatus('error')
    }
  }

  const testPDFExtraction = async () => {
    if (!file) return
    
    setTestStatus('loading')
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await fetch('/api/test-gemini', {
        method: 'POST',
        body: formData
      })
      const data = await response.json()
      setTestResult(data)
      setTestStatus(response.ok ? 'success' : 'error')
    } catch (error) {
      setTestResult({ error: 'Network error' })
      setTestStatus('error')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
    } else {
      setFile(null)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TestTube className="mr-2 h-5 w-5" />
            Gemini Integration Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* Configuration Test */}
          <div className="space-y-2">
            <Label>Step 1: Check Gemini API Configuration</Label>
            <Button 
              onClick={checkConfiguration} 
              disabled={configStatus === 'loading'}
              variant="outline"
              className="w-full"
            >
              {configStatus === 'loading' ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  {configStatus === 'success' ? (
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                  ) : configStatus === 'error' ? (
                    <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  ) : null}
                  Check Configuration
                </>
              )}
            </Button>
            
            {configResult && (
              <Alert variant={configStatus === 'success' ? 'default' : 'destructive'}>
                <AlertDescription>
                  <pre className="text-xs overflow-auto">
                    {JSON.stringify(configResult, null, 2)}
                  </pre>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* PDF Test */}
          <div className="space-y-2">
            <Label>Step 2: Test PDF Extraction</Label>
            <Input 
              type="file" 
              accept=".pdf" 
              onChange={handleFileChange}
              className="mb-2"
            />
            <Button 
              onClick={testPDFExtraction} 
              disabled={!file || testStatus === 'loading' || configStatus !== 'success'}
              className="w-full"
            >
              {testStatus === 'loading' ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testing PDF Extraction...
                </>
              ) : (
                <>
                  {testStatus === 'success' ? (
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                  ) : testStatus === 'error' ? (
                    <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  ) : null}
                  Test PDF Extraction
                </>
              )}
            </Button>
            
            {testResult && (
              <Alert variant={testStatus === 'success' ? 'default' : 'destructive'}>
                <AlertDescription>
                  <pre className="text-xs overflow-auto max-h-64">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
