import { GeminiTestComponent } from "@/components/gemini-test"

export default function TestPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Gemini Integration Test
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Test the Gemini API integration for PDF processing
          </p>
        </div>
        <GeminiTestComponent />
      </div>
    </div>
  )
}
