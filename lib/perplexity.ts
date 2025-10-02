interface PerplexityMessage {
  content: Array<{
    type: "text" | "file_url"
    text?: string
    file_url?: {
      url: string
    }
  }>
  role: "user" | "assistant"
}

interface PerplexityPayload {
  messages: PerplexityMessage[]
  model: string
  web_search_options?: {
    search_type: "pro" | "standard"
  }
  search_recency_filter?: "hour" | "day" | "week" | "month" | "year"
}

interface PerplexityResponse {
  choices: Array<{
    message: {
      content: string
      role: string
    }
  }>
  citations?: string[]
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export class PerplexityService {
  private apiKey: string
  private baseUrl = "https://api.perplexity.ai/chat/completions"

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async searchCourseOutcome(query: string, context?: string): Promise<PerplexityResponse> {
    const payload: PerplexityPayload = {
      messages: [
        {
          content: [
            {
              type: "text",
              text: query,
            },
          ],
          role: "user",
        },
      ],
      model: "sonar",
      web_search_options: { search_type: "pro" },
      search_recency_filter: "year",
    }

    // Retry mechanism with exponential backoff
    const maxRetries = 3
    let retryCount = 0
    
    while (retryCount < maxRetries) {
      try {
        console.log(`🔍 DEBUG: Making Perplexity API request (attempt ${retryCount + 1}/${maxRetries})...`)
        console.log("🔍 DEBUG: API Key:", this.apiKey ? this.apiKey.substring(0, 10) + "..." : "MISSING")
        console.log("🔍 DEBUG: URL:", this.baseUrl)
        if (retryCount === 0) {
          console.log("🔍 DEBUG: Payload:", JSON.stringify(payload, null, 2))
        }
        
        // Increase timeout with each retry: 60s, 75s, 90s
        const timeoutDuration = 60000 + (retryCount * 15000)
        console.log(`⏱️ Using timeout: ${timeoutDuration}ms`)
        
        const response = await fetch(this.baseUrl, {
          method: "POST",
          headers: {
            "accept": "application/json",
            "content-type": "application/json",
            "Authorization": `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(timeoutDuration),
        })

        console.log("🔍 DEBUG: Response status:", response.status)
        console.log("🔍 DEBUG: Response statusText:", response.statusText)
        console.log("🔍 DEBUG: Response headers:", Object.fromEntries(response.headers.entries()))

        if (!response.ok) {
          const errorBody = await response.text()
          console.log("🔍 DEBUG: Error response body:", errorBody)
          
          // If it's a server error (5xx) or timeout, retry. Otherwise, return fallback immediately.
          if (response.status >= 500 && retryCount < maxRetries - 1) {
            throw new Error(`Server error: ${response.status} - will retry`)
          }
          
          console.warn(`Perplexity API error: ${response.status} ${response.statusText} - using fallback`)
          return this.createFallbackResponse(query)
        }

        const jsonResponse = await response.json()
        console.log("🔍 DEBUG: Success response:", JSON.stringify(jsonResponse, null, 2))
        return jsonResponse
        
      } catch (error) {
        console.error(`🚨 Error on attempt ${retryCount + 1}:`, error)
        
        retryCount++
        
        if (retryCount >= maxRetries) {
          console.error("🚨 Max retries exceeded, using fallback response")
          return this.createFallbackResponse(query)
        }
        
        // Exponential backoff: wait 2^retryCount seconds
        const waitTime = Math.pow(2, retryCount) * 1000
        console.log(`⏳ Waiting ${waitTime}ms before retry...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }
    
    // This should never be reached, but TypeScript requires it
    return this.createFallbackResponse(query)
  }

  async searchWithPDF(pdfUrl: string, query: string): Promise<PerplexityResponse> {
    const payload: PerplexityPayload = {
      messages: [
        {
          content: [
            {
              type: "text",
              text: query,
            },
            {
              type: "file_url",
              file_url: {
                url: pdfUrl,
              },
            },
          ],
          role: "user",
        },
      ],
      model: "sonar",
      web_search_options: { search_type: "pro" },
      search_recency_filter: "year",
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: "POST",
        headers: {
          "accept": "application/json",
          "content-type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30000), // 30 second timeout
      })

      if (!response.ok) {
        console.warn(`Perplexity API error: ${response.status} ${response.statusText}`)
        // Return a fallback response instead of throwing
        return this.createFallbackResponse(query)
      }

      return await response.json()
    } catch (error) {
      console.error("Error calling Perplexity API:", error)
      // Return fallback instead of throwing
      return this.createFallbackResponse(query)
    }
  }

  async getNewsIntelligence(courseOutcome: string, context?: string, unitDetails?: string): Promise<PerplexityResponse> {
    const baseQuery = `Find the latest news, industry trends, and market developments related to "${courseOutcome}" in the context of ${context || "business and commerce"}. Focus on recent developments from the last 6 months that would be relevant for students and educators.`
    
    const enhancedQuery = unitDetails 
      ? `${baseQuery}

**Course Unit Context:**
${unitDetails}

Based on this detailed curriculum content, provide news and trends that directly relate to these specific topics and concepts.`
      : baseQuery
      
    return this.searchCourseOutcome(enhancedQuery, context)
  }

  async getPolicyIntelligence(courseOutcome: string, context?: string, unitDetails?: string): Promise<PerplexityResponse> {
    const baseQuery = `Find recent policy changes, regulatory updates, and government notifications related to "${courseOutcome}" in India and globally. Include RBI circulars, SEBI updates, GST changes, trade policies, and other relevant regulatory developments that impact this field.`
    
    const enhancedQuery = unitDetails 
      ? `${baseQuery}

**Course Unit Context:**
${unitDetails}

Focus on policy changes and regulatory updates that specifically affect these curriculum areas and topics.`
      : baseQuery
      
    return this.searchCourseOutcome(enhancedQuery, context)
  }

  async getJobIntelligence(courseOutcome: string, skills: string[], context?: string, unitDetails?: string): Promise<PerplexityResponse> {
    const baseQuery = `Analyze the current job market for roles related to "${courseOutcome}" with skills including ${skills.join(", ")}. Provide information about job opportunities, salary trends, hiring companies, required qualifications, and career growth prospects in ${context || "business and commerce"}. Give job market for both India and US and give all the details for both the markets.`
    
    const enhancedQuery = unitDetails 
      ? `${baseQuery}

**Course Unit Context:**
${unitDetails}

Based on this detailed curriculum, identify job roles and career opportunities that specifically require knowledge of these topics and concepts.`
      : baseQuery
      
    return this.searchCourseOutcome(enhancedQuery, context)
  }

  async getResearchIntelligence(courseOutcome: string, context?: string, unitDetails?: string): Promise<PerplexityResponse> {
    const baseQuery = `Find recent academic research, working papers, industry reports, and scholarly publications related to "${courseOutcome}" in ${context || "business and commerce"}. Focus on peer-reviewed research and authoritative industry studies from the last 2 years.`
    
    const enhancedQuery = unitDetails 
      ? `${baseQuery}

**Course Unit Context:**
${unitDetails}

Look for research papers and academic studies that specifically address these curriculum topics and concepts.`
      : baseQuery
      
    return this.searchCourseOutcome(enhancedQuery, context)
  }

  async getInterviewIntelligence(courseOutcome: string, skills: string[], context?: string, unitDetails?: string): Promise<PerplexityResponse> {
    const baseQuery = `Generate comprehensive interview preparation content for "${courseOutcome}" with skills including ${skills.join(", ")}. Provide:

1. **Common Interview Questions** (10-15 questions covering basic to advanced concepts)
2. **Sample Answers** with detailed explanations
3. **Technical Questions** specific to the domain
4. **Behavioral Questions** related to applying these skills
5. **Interview Tips** and best practices
6. **Key Concepts** to review before interviews
7. **Real-world Scenarios** that might be discussed

Focus on ${context || "business and commerce"} industry context.`
    
    const enhancedQuery = unitDetails 
      ? `${baseQuery}

**Course Unit Context:**
${unitDetails}

Based on this detailed curriculum content, create interview questions that test knowledge of these specific topics and concepts. Include questions that assess both theoretical understanding and practical application of the course material.

**Additional Requirements:**
- Questions should cover all major topics from the curriculum
- Include scenario-based questions using the concepts taught
- Provide industry-relevant examples and case studies
- Suggest how to demonstrate practical knowledge during interviews
- Include common mistakes to avoid when answering`
      : baseQuery
      
    return this.searchCourseOutcome(enhancedQuery, context)
  }

  private createFallbackResponse(query: string): PerplexityResponse {
    return {
      choices: [
        {
          message: {
            role: "assistant",
            content: this.generateFallbackContent(query),
          },
        },
      ],
      citations: [],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0,
      },
    }
  }

  private generateFallbackContent(query: string): string {
    if (query.toLowerCase().includes("job") || query.toLowerCase().includes("career")) {
      return `# Job Market Analysis

The field shows strong growth potential with increasing demand for skilled professionals. Key opportunities include:

## Current Opportunities
- Entry-level positions: ₹3-6 LPA
- Mid-level roles: ₹6-12 LPA  
- Senior positions: ₹12-25 LPA

## Growth Sectors
- Technology and digital transformation
- Financial services
- Consulting and advisory services
- Government and public sector

## Skills in Demand
- Analytical thinking
- Data analysis
- Communication skills
- Domain expertise

*Note: This is fallback data due to API unavailability. For real-time insights, please try again later.*`
    } else if (query.toLowerCase().includes("policy") || query.toLowerCase().includes("regulation")) {
      return `# Policy and Regulatory Updates

Recent developments in the regulatory landscape are shaping the industry:

## Key Changes
- Digital transformation initiatives
- Compliance requirements updates
- New industry standards
- Government policy reforms

## Impact Areas
- Professional certification requirements
- Industry best practices
- Technological adoption mandates
- Environmental and sustainability regulations

## Compliance Considerations
- Updated training requirements
- New reporting standards
- Enhanced governance protocols

*Note: This is fallback data due to API unavailability. For real-time insights, please try again later.*`
    } else {
      return `# Industry Analysis

Current trends and developments in the field show:

## Key Trends
- Growing industry demand
- Technological advancement integration
- Increased focus on sustainability
- Digital transformation acceleration

## Market Insights
- Strong growth projections
- Emerging opportunities
- Skill development requirements
- Industry modernization

## Professional Development
- Continuous learning importance
- Industry certification value
- Networking and collaboration
- Innovation and adaptation

*Note: This is fallback data due to API unavailability. For real-time insights, please try again later.*`
    }
  }
}
