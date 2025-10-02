import { SyllabusResults } from "@/components/syllabus-results"
import { ExportButton } from "@/components/export-button"
import { ResultsStorage } from "@/lib/results-storage"
import { Button } from "@/components/ui/button"
import { ArrowLeft, AlertCircle } from "lucide-react"
import Link from "next/link"
import { Alert, AlertDescription } from "@/components/ui/alert"

function getClientSideData(id: string) {
  if (typeof window !== "undefined") {
    const storedData = sessionStorage.getItem(`syllabus_result_${id}`)
    if (storedData) {
      try {
        console.log(`[v0] Retrieved data from sessionStorage for ID: ${id}`)
        return JSON.parse(storedData)
      } catch (error) {
        console.error(`[v0] Error parsing sessionStorage data for ID: ${id}:`, error)
      }
    }
  }
  return null
}

// Fetch actual processed data from storage
async function getSyllabusData(id: string) {
  try {
    console.log(`[v0] Fetching syllabus data for ID: ${id}`)
    const result = await ResultsStorage.getResult(id)

    if (result) {
      console.log(`[v0] Successfully retrieved data for ID: ${id}`)
      return { data: result, isFromStorage: true }
    }

    const clientData = getClientSideData(id)
    if (clientData) {
      console.log(`[v0] Using client-side stored data for ID: ${id}`)
      return { data: clientData, isFromStorage: true }
    }

    // If no result found, return fallback mock data
    console.warn(`[v0] No processed result found for ID: ${id}, using fallback data`)
    return { data: getFallbackData(id), isFromStorage: false }
  } catch (error) {
    console.error(`[v0] Error fetching syllabus data for ID: ${id}:`, error)

    const clientData = getClientSideData(id)
    if (clientData) {
      console.log(`[v0] Using client-side stored data after error for ID: ${id}`)
      return { data: clientData, isFromStorage: true }
    }

    return { data: getFallbackData(id), isFromStorage: false }
  }
}

// Fallback mock data for when real data is not available
function getFallbackData(id: string) {
  return {
    id,
    filename: "Supply_Chain_Management_Syllabus.pdf",
    uploadedAt: new Date().toISOString(),
    syllabusData: {
      courseName: "Supply Chain Management",
      courseCode: "MBA-SCM-301",
      credits: 3,
      semester: "Semester 3",
      department: "Management Studies",
      prerequisites: ["Operations Management", "Business Statistics"],
      courseOutcomes: [
        {
          id: "CO1",
          title: "Understanding Supply Chain Fundamentals",
          description:
            "Students will understand the basic concepts of supply chain management and its strategic importance in modern business operations",
          skills: ["Strategic Thinking", "Systems Analysis", "Process Mapping", "Vendor Management"],
          topics: ["Supply Chain Strategy", "Network Design", "Vendor Management", "Risk Assessment"],
        },
        {
          id: "CO2",
          title: "Logistics and Distribution Management",
          description: "Students will analyze logistics operations and distribution strategies for optimal efficiency",
          skills: ["Logistics Planning", "Cost Analysis", "Technology Integration", "Route Optimization"],
          topics: ["Transportation Management", "Warehousing", "Last Mile Delivery", "Inventory Control"],
        },
        {
          id: "CO3",
          title: "Supply Chain Technology and Innovation",
          description: "Students will evaluate emerging technologies and their impact on supply chain operations",
          skills: ["Technology Assessment", "Digital Transformation", "Data Analytics", "Innovation Management"],
          topics: ["IoT in Supply Chain", "Blockchain Applications", "AI and Machine Learning", "Automation"],
        },
      ],
      units: [
        {
          unitNumber: 1,
          title: "Introduction to Supply Chain Management",
          topics: ["Supply Chain Concepts", "Strategic Importance", "Global Supply Chains", "Stakeholder Management"],
          hours: 12,
        },
        {
          unitNumber: 2,
          title: "Logistics and Transportation",
          topics: ["Transportation Modes", "Route Optimization", "Cost Management", "Sustainability"],
          hours: 15,
        },
        {
          unitNumber: 3,
          title: "Technology and Innovation",
          topics: ["Digital Supply Chains", "Emerging Technologies", "Data Analytics", "Future Trends"],
          hours: 13,
        },
      ],
      assessmentMethods: ["Written Examination (60%)", "Case Study Analysis (25%)", "Project Work (15%)"],
      textbooks: ["Supply Chain Management by Sunil Chopra", "Logistics Management by Donald Bowersox"],
      references: ["Harvard Business Review Articles", "Industry Reports", "Academic Journals"],
    },
  }
}

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  console.log(`[v0] Results page loading for ID: ${id}`)
  const { data, isFromStorage } = await getSyllabusData(id)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/upload">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Upload
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Syllabus Analysis Results</h1>
            <p className="text-gray-600 dark:text-gray-300">File: {data.filename}</p>
          </div>
        </div>
        <ExportButton data={data} />
      </div>

      {!isFromStorage && (
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Your processed data could not be found. This may happen if the session expired or there was a deployment
            issue. Showing sample data instead. Please try uploading your PDF again for accurate results.
          </AlertDescription>
        </Alert>
      )}

      <SyllabusResults data={data.syllabusData} processedResult={data} />
    </div>
  )
}
