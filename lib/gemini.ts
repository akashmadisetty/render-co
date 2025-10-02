import { GoogleGenerativeAI } from "@google/generative-ai"
import type { SyllabusData } from "./pdf-processor"

export class GeminiService {
  private ai: GoogleGenerativeAI

  constructor(apiKey: string) {
    this.ai = new GoogleGenerativeAI(apiKey)
  }

  async extractSyllabusFromPDF(pdfBuffer: Buffer, fileName: string): Promise<SyllabusData> {
    try {
      const prompt = `
Please analyze this PDF syllabus document and extract the information in the following exact JSON format. Make sure to return ONLY valid JSON without any additional text or formatting:

{
  "courseName": "string",
  "courseCode": "string", 
  "credits": number,
  "semester": "string",
  "department": "string",
  "prerequisites": ["string array"],
  "courseOutcomes": [
    {
      "id": "string (like CO1, CO2, etc)",
      "title": "string",
      "description": "string",
      "skills": ["string array of skills"],
      "topics": ["string array of topics"]
    }
  ],
  "units": [
    {
      "unitNumber": number,
      "title": "string", 
      "topics": ["string array"],
      "hours": number
    }
  ],
  "assessmentMethods": ["string array"],
  "textbooks": ["string array"],
  "references": ["string array"]
}

Instructions:
- Extract course outcomes and identify the skills and topics for each
- If specific information is not available, make reasonable inferences based on the content
- For course outcomes, create meaningful IDs like CO1, CO2, etc.
- For units, extract the main topics covered in each unit
- Include assessment methods, textbooks, and references if mentioned
- Ensure all arrays contain relevant strings even if you need to infer some information
- Return only the JSON object, no additional text
`

      const model = this.ai.getGenerativeModel({ model: "gemini-2.5-flash" })

      const pdfSizeMB = pdfBuffer.length / (1024 * 1024)

      if (pdfSizeMB < 20) {
        const result = await model.generateContent([
          prompt,
          {
            inlineData: {
              mimeType: "application/pdf",
              data: pdfBuffer.toString("base64"),
            },
          },
        ])

        const responseText = result.response.text()
        if (!responseText) {
          throw new Error("No response text from Gemini API")
        }
        return this.parseResponseToSyllabusData(responseText)
      } else {
        const result = await model.generateContent([
          prompt,
          {
            inlineData: {
              mimeType: "application/pdf",
              data: pdfBuffer.toString("base64"),
            },
          },
        ])

        const responseText = result.response.text()
        if (!responseText) {
          throw new Error("No response text from Gemini API")
        }
        return this.parseResponseToSyllabusData(responseText)
      }
    } catch (error) {
      console.error("Error in Gemini PDF extraction:", error)
      throw error
    }
  }

  private parseResponseToSyllabusData(responseText: string): SyllabusData {
    try {
      let jsonText = responseText.trim()

      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/^```json\s*/, "").replace(/\s*```$/, "")
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/^```\s*/, "").replace(/\s*```$/, "")
      }

      const syllabusData = JSON.parse(jsonText)
      return syllabusData as SyllabusData
    } catch (parseError) {
      console.error("Failed to parse Gemini response as JSON:", responseText)
      throw new Error("Invalid JSON response from Gemini API")
    }
  }

  async extractTextFromPDF(pdfBuffer: Buffer): Promise<string> {
    try {
      const model = this.ai.getGenerativeModel({ model: "gemini-2.5-flash" })

      const result = await model.generateContent([
        "Please extract all the text content from this PDF document. Return only the extracted text without any additional formatting or comments.",
        {
          inlineData: {
            mimeType: "application/pdf",
            data: pdfBuffer.toString("base64"),
          },
        },
      ])

      return result.response.text() || ""
    } catch (error) {
      console.error("Error extracting text from PDF:", error)
      throw error
    }
  }
}
