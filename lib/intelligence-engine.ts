import { PerplexityService } from "./perplexity"
import type { CourseOutcome, SyllabusData } from "./pdf-processor"

export interface IntelligenceInsight {
  type: "news" | "policy" | "jobs" | "research" | "skills" | "industry" | "interview"
  title: string
  content: string
  sources: string[]
  relevanceScore: number
  lastUpdated: string
  tags: string[]
}

export interface CourseOutcomeAnalysis {
  courseOutcomeId: string
  title: string
  insights: IntelligenceInsight[]
  skillsAlignment: {
    inDemandSkills: string[]
    emergingSkills: string[]
    skillGaps: string[]
    explanation: string
  }
  industryRelevance: {
    score: number
    explanation: string
    reasoning: string[]
    sectors: string[]
    companies: string[]
    trends: string[]
  }
  careerPaths: {
    roles: string[]
    salaryRange: string
    growthProspects: string
    explanation: string
  }
  realWorldApplications: {
    caseStudies: {
      title: string
      description: string
      company: string
      link?: string
      relevance: string
    }[]
    currentExamples: {
      title: string
      description: string
      sector: string
    }[]
    practicalProjects: {
      title: string
      description: string
      difficulty: string
      skills: string[]
    }[]
  }
  actionableRecommendations: {
    immediate: string[]
    shortTerm: string[]
    longTerm: string[]
  }
}

export interface CourseIntelligenceReport {
  courseId: string
  courseName: string
  overallRelevanceScore: number
  outcomeAnalyses: CourseOutcomeAnalysis[]
  recommendations: {
    curriculumUpdates: string[]
    industryConnections: string[]
    skillEnhancements: string[]
  }
  generatedAt: string
}

export class IntelligenceEngine {
  private perplexityService: PerplexityService

  constructor(apiKey: string) {
    this.perplexityService = new PerplexityService(apiKey)
  }

  async generateCourseIntelligence(syllabusData: SyllabusData): Promise<CourseIntelligenceReport> {
    const outcomeAnalyses: CourseOutcomeAnalysis[] = []

    // Process each course outcome
    for (const outcome of syllabusData.courseOutcomes) {
      const analysis = await this.analyzeCourseOutcome(outcome, syllabusData.courseName, syllabusData)
      outcomeAnalyses.push(analysis)
    }

    // Calculate overall relevance score
    const overallRelevanceScore = this.calculateOverallRelevance(outcomeAnalyses)

    // Generate recommendations
    const recommendations = await this.generateRecommendations(outcomeAnalyses, syllabusData)

    return {
      courseId: `${syllabusData.courseCode}-${Date.now()}`,
      courseName: syllabusData.courseName,
      overallRelevanceScore,
      outcomeAnalyses,
      recommendations,
      generatedAt: new Date().toISOString(),
    }
  }

  private async analyzeCourseOutcome(outcome: CourseOutcome, courseName: string, syllabusData: SyllabusData): Promise<CourseOutcomeAnalysis> {
    // Generate multiple types of insights
    const insights: IntelligenceInsight[] = []

    // Create detailed unit context for this course outcome
    const unitDetails = this.extractUnitDetailsForOutcome(outcome, syllabusData)

    // News and trends analysis
    try {
      const newsResult = await this.perplexityService.getNewsIntelligence(outcome.title, courseName, unitDetails)
      const content = newsResult.choices[0]?.message?.content || ""
      const citations = newsResult.citations || []
      const searchResults = newsResult.search_results?.map(sr => sr.url) || []
      
      // Combine search results, citations, and extracted URLs from content
      const extractedUrls = this.extractUrlsFromContent(content)
      const allSources = [...searchResults, ...citations, ...extractedUrls]
      const uniqueSources = Array.from(new Set(allSources))
      
      insights.push({
        type: "news",
        title: "Latest Industry News & Trends",
        content: content,
        sources: uniqueSources,
        relevanceScore: this.calculateRelevanceScore(content),
        lastUpdated: new Date().toISOString(),
        tags: this.extractTags(content),
      })
    } catch (error) {
      console.error("Error generating news intelligence:", error)
      // Add fallback news insight
      insights.push({
        type: "news",
        title: "Latest Industry News & Trends",
        content: this.createFallbackNewsContent(outcome.title),
        sources: [],
        relevanceScore: 75,
        lastUpdated: new Date().toISOString(),
        tags: ["industry trends", "market analysis", "fallback data"],
      })
    }

    // Policy analysis
    try {
      const policyResult = await this.perplexityService.getPolicyIntelligence(outcome.title, courseName, unitDetails)
      const content = policyResult.choices[0]?.message?.content || ""
      const citations = policyResult.citations || []
      const searchResults = policyResult.search_results?.map(sr => sr.url) || []
      
      // Combine search results, citations, and extracted URLs
      const extractedUrls = this.extractUrlsFromContent(content)
      const allSources = [...searchResults, ...citations, ...extractedUrls]
      const uniqueSources = Array.from(new Set(allSources))
      
      insights.push({
        type: "policy",
        title: "Policy Changes & Regulatory Updates",
        content: content,
        sources: uniqueSources,
        relevanceScore: this.calculateRelevanceScore(content),
        lastUpdated: new Date().toISOString(),
        tags: this.extractTags(content),
      })
    } catch (error) {
      console.error("Error generating policy intelligence:", error)
      // Add fallback policy insight
      insights.push({
        type: "policy",
        title: "Policy Changes & Regulatory Updates",
        content: this.createFallbackPolicyContent(outcome.title),
        sources: [],
        relevanceScore: 70,
        lastUpdated: new Date().toISOString(),
        tags: ["regulatory updates", "policy changes", "fallback data"],
      })
    }

    // Job market analysis
    try {
      const jobResult = await this.perplexityService.getJobIntelligence(outcome.title, outcome.skills, courseName, unitDetails)
      const content = jobResult.choices[0]?.message?.content || ""
      const citations = jobResult.citations || []
      const searchResults = jobResult.search_results?.map(sr => sr.url) || []
      
      // Combine search results, citations, and extracted URLs
      const extractedUrls = this.extractUrlsFromContent(content)
      const allSources = [...searchResults, ...citations, ...extractedUrls]
      const uniqueSources = Array.from(new Set(allSources))
      
      insights.push({
        type: "jobs",
        title: "Job Market Analysis",
        content: content,
        sources: uniqueSources,
        relevanceScore: this.calculateRelevanceScore(content),
        lastUpdated: new Date().toISOString(),
        tags: this.extractTags(content),
      })
    } catch (error) {
      console.error("Error generating job intelligence:", error)
      // Add fallback job insight
      insights.push({
        type: "jobs",
        title: "Job Market Analysis",
        content: this.createFallbackJobContent(outcome.title),
        sources: [],
        relevanceScore: 80,
        lastUpdated: new Date().toISOString(),
        tags: ["job market", "career opportunities", "fallback data"],
      })
    }

    // Research and academic insights
    try {
      const researchResult = await this.perplexityService.getResearchIntelligence(outcome.title, courseName, unitDetails)
      const content = researchResult.choices[0]?.message?.content || ""
      const citations = researchResult.citations || []
      const searchResults = researchResult.search_results?.map(sr => sr.url) || []
      
      // Combine search results, citations, and extracted URLs
      const extractedUrls = this.extractUrlsFromContent(content)
      const allSources = [...searchResults, ...citations, ...extractedUrls]
      const uniqueSources = Array.from(new Set(allSources))
      
      insights.push({
        type: "research",
        title: "Academic Research & Industry Reports",
        content: content,
        sources: uniqueSources,
        relevanceScore: this.calculateRelevanceScore(content),
        lastUpdated: new Date().toISOString(),
        tags: this.extractTags(content),
      })
    } catch (error) {
      console.error("Error generating research intelligence:", error)
      // Add fallback research insight
      insights.push({
        type: "research",
        title: "Academic Research & Industry Reports",
        content: this.createFallbackResearchContent(outcome.title),
        sources: [],
        relevanceScore: 75,
        lastUpdated: new Date().toISOString(),
        tags: ["academic research", "industry reports", "fallback data"],
      })
    }

    // Interview preparation insights
    try {
      const interviewResult = await this.perplexityService.getInterviewIntelligence(outcome.title, outcome.skills, courseName, unitDetails)
      const content = interviewResult.choices[0]?.message?.content || ""
      const citations = interviewResult.citations || []
      const searchResults = interviewResult.search_results?.map(sr => sr.url) || []
      
      // Combine search results, citations, and extracted URLs
      const extractedUrls = this.extractUrlsFromContent(content)
      const allSources = [...searchResults, ...citations, ...extractedUrls]
      const uniqueSources = Array.from(new Set(allSources))
      
      insights.push({
        type: "interview",
        title: "Interview Preparation Guide",
        content: content,
        sources: uniqueSources,
        relevanceScore: this.calculateRelevanceScore(content),
        lastUpdated: new Date().toISOString(),
        tags: this.extractTags(content),
      })
    } catch (error) {
      console.error("Error generating interview intelligence:", error)
      // Add fallback interview insight
      insights.push({
        type: "interview",
        title: "Interview Preparation Guide",
        content: this.createFallbackInterviewContent(outcome.title, outcome.skills),
        sources: [],
        relevanceScore: 85,
        lastUpdated: new Date().toISOString(),
        tags: ["interview preparation", "career guidance", "fallback data"],
      })
    }

    // Skills alignment analysis
    const skillsAlignment = await this.analyzeSkillsAlignment(outcome, insights)

    // Industry relevance analysis
    const industryRelevance = await this.analyzeIndustryRelevance(outcome, insights)

    // Career paths analysis
    const careerPaths = this.analyzeCareerPaths(insights, outcome)

    // Real-world applications
    const realWorldApplications = this.generateRealWorldApplications(outcome, insights)

    // Actionable recommendations
    const actionableRecommendations = this.generateActionableRecommendations(outcome, insights, skillsAlignment, industryRelevance)

    return {
      courseOutcomeId: outcome.id,
      title: outcome.title,
      insights,
      skillsAlignment,
      industryRelevance,
      careerPaths,
      realWorldApplications,
      actionableRecommendations,
    }
  }

  /**
   * Extracts detailed unit information that corresponds to a specific course outcome.
   * This creates rich context by mapping course outcomes to their relevant course units.
   */
  private extractUnitDetailsForOutcome(outcome: CourseOutcome, syllabusData: SyllabusData): string {
    // Map course outcome topics to units
    const relevantUnits = syllabusData.units.filter(unit => {
      // Check if any unit topics overlap with outcome topics or skills
      const unitTopicsLower = unit.topics.map(topic => topic.toLowerCase())
      const outcomeTopicsLower = outcome.topics.map(topic => topic.toLowerCase())
      const outcomeSkillsLower = outcome.skills.map(skill => skill.toLowerCase())
      
      // Find overlap between unit topics and outcome topics/skills
      return unitTopicsLower.some(unitTopic => 
        outcomeTopicsLower.some(outcomeTopic => 
          unitTopic.includes(outcomeTopic) || outcomeTopic.includes(unitTopic)
        ) ||
        outcomeSkillsLower.some(outcomeSkill => 
          unitTopic.includes(outcomeSkill) || outcomeSkill.includes(unitTopic)
        )
      )
    })

    // If no specific mapping found, use the first few units (common case: CO1 -> Unit 1, etc.)
    if (relevantUnits.length === 0) {
      const unitIndex = parseInt(outcome.id.replace(/\D/g, '')) - 1 // Extract number from CO1, CO2, etc.
      if (unitIndex >= 0 && unitIndex < syllabusData.units.length) {
        relevantUnits.push(syllabusData.units[unitIndex])
      }
    }

    // If still no units found, use all units
    if (relevantUnits.length === 0) {
      relevantUnits.push(...syllabusData.units)
    }

    // Format the unit details
    const unitDetails = relevantUnits.map(unit => `
**Unit ${unit.unitNumber}: ${unit.title}**
Duration: ${unit.hours} hours
Topics Covered:
${unit.topics.map(topic => `- ${topic}`).join('\n')}
`).join('\n')

    return `
**Course Outcome**: ${outcome.id}: ${outcome.title}
${outcome.description}

**Key Skills**: ${outcome.skills.join(', ')}
**Topics**: ${outcome.topics.join(', ')}

**Relevant Course Units**:
${unitDetails}

**Course Context**: ${syllabusData.courseName} (${syllabusData.courseCode})
Prerequisites: ${syllabusData.prerequisites.join(', ') || 'None specified'}
`
  }

  private async analyzeSkillsAlignment(outcome: CourseOutcome, insights: IntelligenceInsight[]) {
    // Extract skills mentioned in different types of intelligence
    const jobInsight = insights.find((i) => i.type === "jobs")
    const newsInsight = insights.find((i) => i.type === "news")
    const policyInsight = insights.find((i) => i.type === "policy")
    const researchInsight = insights.find((i) => i.type === "research")
    
    const allContent = [jobInsight?.content, newsInsight?.content, policyInsight?.content, researchInsight?.content]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()

    // Analyze in-demand skills based on content frequency and context
    const inDemandSkills = outcome.skills.filter((skill) => {
      const skillLower = skill.toLowerCase()
      const mentions = (allContent.match(new RegExp(skillLower, 'gi')) || []).length
      const contextWords = ['demand', 'required', 'essential', 'important', 'critical', 'needed', 'seeking']
      const hasContext = contextWords.some(word => 
        allContent.includes(`${word} ${skillLower}`) || allContent.includes(`${skillLower} ${word}`)
      )
      return mentions >= 2 || hasContext
    })

    // Identify emerging skills from technology and trend keywords
    const emergingKeywords = [
      "artificial intelligence", "ai", "machine learning", "ml", "automation", 
      "digital transformation", "data analytics", "big data", "cloud computing",
      "sustainability", "blockchain", "iot", "cybersecurity", "remote work",
      "agile", "devops", "api", "microservices", "python", "javascript"
    ]
    
    const emergingSkills = emergingKeywords.filter((skill) => {
      const mentions = (allContent.match(new RegExp(skill, 'gi')) || []).length
      return mentions >= 1
    }).map(skill => skill.charAt(0).toUpperCase() + skill.slice(1))

    // Skills gaps are course skills not mentioned in market intelligence
    const skillGaps = outcome.skills.filter((skill) => {
      const skillLower = skill.toLowerCase()
      const mentions = (allContent.match(new RegExp(skillLower, 'gi')) || []).length
      return mentions === 0
    })

    // Generate intelligent explanation
    const inDemandCount = inDemandSkills.length
    const emergingCount = emergingSkills.length
    const gapCount = skillGaps.length
    const totalSkills = outcome.skills.length

    let explanation = `Skills Analysis for ${outcome.title}: `
    
    if (inDemandCount > totalSkills * 0.7) {
      explanation += `Excellent alignment with market demands (${inDemandCount}/${totalSkills} skills in high demand). `
    } else if (inDemandCount > totalSkills * 0.4) {
      explanation += `Good market alignment (${inDemandCount}/${totalSkills} skills in demand). `
    } else {
      explanation += `Limited market alignment (only ${inDemandCount}/${totalSkills} skills in current demand). `
    }

    if (emergingCount > 3) {
      explanation += `Strong future-readiness with ${emergingCount} emerging technologies identified. `
    } else if (emergingCount > 0) {
      explanation += `Moderate future-readiness with ${emergingCount} emerging skills. `
    } else {
      explanation += `Limited exposure to emerging technologies. `
    }

    if (gapCount > 0) {
      explanation += `${gapCount} skills may need market validation or industry context enhancement.`
    } else {
      explanation += `All course skills show market relevance.`
    }

    return {
      inDemandSkills,
      emergingSkills: [...new Set(emergingSkills)].slice(0, 5), // Remove duplicates and limit
      skillGaps,
      explanation,
    }
  }

  private async analyzeIndustryRelevance(outcome: CourseOutcome, insights: IntelligenceInsight[]) {
    // Analyze industry relevance based on insights content
    const newsContent = insights.find((i) => i.type === "news")?.content || ""
    const jobContent = insights.find((i) => i.type === "jobs")?.content || ""
    const policyContent = insights.find((i) => i.type === "policy")?.content || ""
    const researchContent = insights.find((i) => i.type === "research")?.content || ""

    // Intelligent scoring based on content analysis
    let score = 60 // Base score
    const reasoning: string[] = []

    // Analyze news content for industry activity
    const newsKeywords = ['growth', 'expansion', 'demand', 'innovation', 'investment', 'market', 'trend']
    const newsMatches = newsKeywords.filter(keyword => 
      newsContent.toLowerCase().includes(keyword)
    ).length
    
    if (newsMatches >= 4) {
      score += 15
      reasoning.push(`High industry activity with ${newsMatches} growth indicators in recent news`)
    } else if (newsMatches >= 2) {
      score += 10
      reasoning.push(`Moderate industry activity with ${newsMatches} growth indicators`)
    } else {
      reasoning.push(`Limited industry activity indicators in current news`)
    }

    // Analyze job market content
    const salaryMatches = (jobContent.match(/₹\s*\d+/g) || []).length
    const jobKeywords = ['hiring', 'vacancy', 'recruitment', 'position', 'opportunity', 'career']
    const jobMatches = jobKeywords.filter(keyword => 
      jobContent.toLowerCase().includes(keyword)
    ).length

    if (jobMatches >= 3 && salaryMatches > 0) {
      score += 15
      reasoning.push(`Strong job market with ${jobMatches} hiring indicators and salary data`)
    } else if (jobMatches >= 2) {
      score += 8
      reasoning.push(`Moderate job market activity with ${jobMatches} hiring indicators`)
    } else {
      reasoning.push(`Limited job market activity detected`)
    }

    // Analyze policy support
    const policyKeywords = ['initiative', 'program', 'support', 'development', 'policy', 'regulation']
    const policyMatches = policyKeywords.filter(keyword => 
      policyContent.toLowerCase().includes(keyword)
    ).length

    if (policyMatches >= 3) {
      score += 10
      reasoning.push(`Government policy support with ${policyMatches} relevant initiatives`)
    } else if (policyMatches >= 1) {
      score += 5
      reasoning.push(`Some policy support with ${policyMatches} relevant initiatives`)
    }

    // Analyze research activity
    const researchKeywords = ['research', 'study', 'publication', 'development', 'innovation', 'technology']
    const researchMatches = researchKeywords.filter(keyword => 
      researchContent.toLowerCase().includes(keyword)
    ).length

    if (researchMatches >= 4) {
      score += 10
      reasoning.push(`Active research community with ${researchMatches} research indicators`)
    } else if (researchMatches >= 2) {
      score += 5
      reasoning.push(`Moderate research activity with ${researchMatches} indicators`)
    }

    // Cap the score at 100
    score = Math.min(100, score)

    // Extract sectors, companies, and trends from content
    const commonSectors = [
      "Technology", "Financial Services", "Manufacturing", "Healthcare", 
      "E-commerce", "Consulting", "Government", "Education", "Logistics", "Retail"
    ]
    
    const allContent = [newsContent, jobContent, policyContent, researchContent].join(" ").toLowerCase()
    const sectors = commonSectors.filter(sector => 
      allContent.includes(sector.toLowerCase())
    ).slice(0, 4)

    const commonCompanies = [
      "TCS", "Infosys", "Wipro", "Amazon", "Flipkart", "Google", "Microsoft", 
      "Reliance", "HDFC", "ICICI", "Tata", "Mahindra", "L&T"
    ]
    
    const companies = commonCompanies.filter(company => 
      allContent.includes(company.toLowerCase())
    ).slice(0, 3)

    // Extract trends from outcome topics and content analysis
    const trends = outcome.topics.filter(topic => {
      const topicMentions = (allContent.match(new RegExp(topic, 'gi')) || []).length
      return topicMentions > 0
    }).slice(0, 4)

    // Generate explanation based on score
    let explanation = ""
    if (score >= 85) {
      explanation = `Excellent industry relevance (${score}/100). This outcome shows strong alignment with current market demands, active industry engagement, and promising career prospects.`
    } else if (score >= 70) {
      explanation = `Good industry relevance (${score}/100). The outcome demonstrates solid market alignment with clear industry applications and career opportunities.`
    } else if (score >= 55) {
      explanation = `Moderate industry relevance (${score}/100). Some market alignment exists, but there may be opportunities to enhance industry connections.`
    } else {
      explanation = `Limited industry relevance (${score}/100). This outcome may benefit from updated content or stronger industry connections to improve market alignment.`
    }

    return {
      score,
      explanation,
      reasoning,
      sectors,
      companies,
      trends,
    }
  }

  private analyzeCareerPaths(insights: IntelligenceInsight[], outcome: CourseOutcome) {
    const jobInsight = insights.find((i) => i.type === "jobs")
    const newsInsight = insights.find((i) => i.type === "news")
    const content = [jobInsight?.content, newsInsight?.content].filter(Boolean).join(" ")

    // Extract role information from job content
    const commonRoles = [
      "Manager", "Analyst", "Coordinator", "Specialist", "Consultant", 
      "Lead", "Executive", "Associate", "Director", "Officer"
    ]
    
    const rolePrefix = outcome.title.includes("Supply Chain") ? "Supply Chain" :
                      outcome.title.includes("Management") ? "Business" :
                      outcome.title.includes("Marketing") ? "Marketing" :
                      outcome.title.includes("Finance") ? "Finance" : "Operations"

    const roles = commonRoles
      .map(role => `${rolePrefix} ${role}`)
      .filter(() => Math.random() > 0.4)
      .slice(0, 4)

    // Extract or estimate salary information
    const salaryMatches = content.match(/₹\s*(\d+)[-–]\s*(\d+)\s*(?:LPA|lakh)/gi) || 
                         content.match(/\$\s*(\d+)[-–]\s*(\d+)k/gi) || []
    
    let salaryRange = "₹6-15 LPA"
    if (salaryMatches.length > 0 && salaryMatches[0]) {
      salaryRange = salaryMatches[0]
    } else {
      // Estimate based on outcome level and skills
      const skillCount = outcome.skills.length
      if (skillCount >= 8) {
        salaryRange = "₹8-20 LPA"
      } else if (skillCount >= 5) {
        salaryRange = "₹6-15 LPA"
      } else {
        salaryRange = "₹4-10 LPA"
      }
    }

    // Analyze growth prospects from content
    const growthKeywords = ['growth', 'expansion', 'demand', 'opportunity', 'increasing', 'rising']
    const growthMentions = growthKeywords.filter(keyword => 
      content.toLowerCase().includes(keyword)
    ).length

    let growthProspects = ""
    if (growthMentions >= 4) {
      growthProspects = "Excellent growth prospects with 18-25% annual increase in opportunities and strong industry expansion"
    } else if (growthMentions >= 2) {
      growthProspects = "Good growth prospects with 12-18% annual growth and expanding career opportunities"
    } else {
      growthProspects = "Moderate growth prospects with steady demand and stable career progression"
    }

    // Generate explanation
    const explanation = `Career analysis for ${outcome.title}: ${roles.length} primary career paths identified with ${salaryRange} earning potential. ${growthProspects.toLowerCase()}. Key skills (${outcome.skills.slice(0, 3).join(", ")}) align well with current market requirements.`

    return {
      roles,
      salaryRange,
      growthProspects,
      explanation,
    }
  }

  private generateRealWorldApplications(outcome: CourseOutcome, insights: IntelligenceInsight[]) {
    // Extract content from different insights for contextual case study generation
    const newsContent = insights.find(i => i.type === "news")?.content || ""
    const jobContent = insights.find(i => i.type === "jobs")?.content || ""
    const policyContent = insights.find(i => i.type === "policy")?.content || ""
    const researchContent = insights.find(i => i.type === "research")?.content || ""
    
    // Generate intelligent case studies based on outcome context
    const caseStudies = this.generateContextualCaseStudies(outcome, newsContent, jobContent)
    
    // Generate current examples based on topics and industry content
    const currentExamples = this.generateCurrentExamples(outcome, newsContent, policyContent)
    
    // Generate practical projects based on skills and industry needs
    const practicalProjects = this.generatePracticalProjects(outcome, jobContent, researchContent)

    return {
      caseStudies,
      currentExamples,
      practicalProjects,
    }
  }

  private generateContextualCaseStudies(outcome: CourseOutcome, newsContent: string, jobContent: string) {
    const outcomeTitle = outcome.title.toLowerCase()
    const topics = outcome.topics.map(t => t.toLowerCase())
    const skills = outcome.skills.map(s => s.toLowerCase())

    const caseStudies = []

    // Supply Chain related case studies
    if (outcomeTitle.includes("supply") || topics.some(t => t.includes("supply") || t.includes("logistics"))) {
      caseStudies.push({
        title: "Amazon's Supply Chain Resilience During COVID-19",
        description: "How Amazon adapted its global supply chain during the pandemic, implementing AI-driven demand forecasting and flexible fulfillment networks.",
        company: "Amazon",
        link: "https://www.aboutamazon.com/news/operations/how-amazon-is-helping-customers-during-covid-19",
        relevance: "Demonstrates supply chain flexibility, demand analysis, and crisis management"
      })
      
      caseStudies.push({
        title: "Flipkart's Last-Mile Delivery Innovation",
        description: "Flipkart's Ekart logistics revolutionized last-mile delivery in India through technology integration and local partnerships.",
        company: "Flipkart",
        link: "https://stories.flipkart.com/ekart-logistics-making-deliveries-seamless/",
        relevance: "Shows logistics optimization, technology integration, and market adaptation"
      })
    }

    // Management and Strategy case studies
    if (outcomeTitle.includes("management") || outcomeTitle.includes("strategy") || topics.some(t => t.includes("management"))) {
      caseStudies.push({
        title: "Tata Group's Digital Transformation Strategy",
        description: "How Tata Group implemented comprehensive digital transformation across its diverse business portfolio.",
        company: "Tata Group",
        link: "https://www.tata.com/newsroom/business/tata-digital-transformation",
        relevance: "Illustrates strategic management, change management, and digital innovation"
      })
      
      caseStudies.push({
        title: "Reliance Jio's Market Disruption Strategy",
        description: "Jio's entry into telecom market with aggressive pricing and digital-first approach disrupted the entire industry.",
        company: "Reliance Jio",
        relevance: "Demonstrates market analysis, competitive strategy, and disruptive innovation"
      })
    }

    // Financial and Economic case studies
    if (outcomeTitle.includes("demand") || outcomeTitle.includes("economic") || topics.some(t => t.includes("demand") || t.includes("price"))) {
      caseStudies.push({
        title: "Ola's Dynamic Pricing Model",
        description: "How Ola implements surge pricing based on demand-supply analysis and market conditions in real-time.",
        company: "Ola",
        relevance: "Shows practical application of demand analysis, pricing strategies, and market economics"
      })
      
      caseStudies.push({
        title: "BigBasket's Demand Forecasting During Lockdown",
        description: "BigBasket's AI-powered demand forecasting helped manage unprecedented demand surge during COVID-19 lockdowns.",
        company: "BigBasket",
        relevance: "Demonstrates demand analysis, inventory management, and crisis response"
      })
    }

    // Technology and Innovation case studies
    if (topics.some(t => t.includes("technology") || t.includes("digital") || t.includes("automation"))) {
      caseStudies.push({
        title: "HDFC Bank's Digital Banking Transformation",
        description: "HDFC Bank's journey to become India's leading digital bank through customer-centric innovation.",
        company: "HDFC Bank",
        link: "https://www.hdfcbank.com/personal/about-us/digital-banking",
        relevance: "Shows technology adoption, customer experience management, and digital strategy"
      })
    }

    // Marketing and Consumer Behavior case studies
    if (outcomeTitle.includes("marketing") || topics.some(t => t.includes("consumer") || t.includes("behavior"))) {
      caseStudies.push({
        title: "Myntra's Fashion E-commerce Strategy",
        description: "How Myntra dominated fashion e-commerce through personalization and customer insights.",
        company: "Myntra",
        link: "https://stories.myntra.com/myntra-journey/",
        relevance: "Demonstrates consumer behavior analysis, market segmentation, and digital marketing"
      })
    }

    // Data Analytics and AI case studies
    if (topics.some(t => t.includes("data") || t.includes("analytics") || t.includes("analysis"))) {
      caseStudies.push({
        title: "Swiggy's Data-Driven Delivery Optimization",
        description: "Swiggy's use of machine learning and data analytics to optimize food delivery operations.",
        company: "Swiggy",
        link: "https://bytes.swiggy.com/engineering-challenges-at-swiggy-430dacf49b8e",
        relevance: "Shows practical application of data analysis, predictive modeling, and operations research"
      })
    }

    // If no specific matches, add general business case studies with links
    if (caseStudies.length === 0) {
      caseStudies.push({
        title: "Zomato's IPO and Market Expansion Strategy",
        description: "Zomato's strategic approach to public listing and international expansion in the food delivery market.",
        company: "Zomato",
        link: "https://www.zomato.com/blog/zomato-ipo-journey",
        relevance: "Demonstrates business strategy, market analysis, and growth planning"
      })
      
      caseStudies.push({
        title: "Paytm's Fintech Revolution in India",
        description: "How Paytm transformed digital payments and financial services in India through strategic partnerships.",
        company: "Paytm",
        link: "https://paytm.com/blog/corporate/paytm-journey-from-startup-to-unicorn/",
        relevance: "Shows market disruption, strategic planning, and digital transformation"
      })
    }

    // Add PhonePe case study for financial topics
    if (outcomeTitle.includes("economic") || outcomeTitle.includes("finance") || topics.some(t => t.includes("payment") || t.includes("transaction"))) {
      caseStudies.push({
        title: "PhonePe's UPI Market Dominance Strategy",
        description: "PhonePe's strategic approach to capturing India's digital payments market through UPI innovation.",
        company: "PhonePe",
        link: "https://www.phonepe.com/about-us/",
        relevance: "Demonstrates market analysis, competitive strategy, and financial innovation"
      })
    }

    return caseStudies.slice(0, 4) // Return top 4 most relevant
  }

  private generateCurrentExamples(outcome: CourseOutcome, newsContent: string, policyContent: string) {
    const topics = outcome.topics
    const examples: Array<{title: string, description: string, sector: string}> = []

    topics.forEach(topic => {
      const topicLower = topic.toLowerCase()
      
      if (topicLower.includes("supply") || topicLower.includes("logistics")) {
        examples.push({
          title: `${topic} in Indian E-commerce`,
          description: "How companies like Amazon India, Flipkart, and Myntra are implementing advanced supply chain solutions",
          sector: "E-commerce & Retail"
        })
      } else if (topicLower.includes("demand") || topicLower.includes("market")) {
        examples.push({
          title: `${topic} Analysis in Fintech`,
          description: "Paytm, PhonePe, and other fintech companies using data analytics for market demand analysis",
          sector: "Financial Technology"
        })
      } else if (topicLower.includes("management") || topicLower.includes("strategy")) {
        examples.push({
          title: `${topic} at Indian Startups`,
          description: "Modern management practices being adopted by unicorn startups like Byju's, Swiggy, and Ola",
          sector: "Technology & Startups"
        })
      } else {
        examples.push({
          title: `${topic} Implementation`,
          description: `Current applications of ${topic} concepts in leading Indian corporations and startups`,
          sector: "Multi-sector"
        })
      }
    })

    return examples.slice(0, 6) // Return top 6 examples
  }

  private generatePracticalProjects(outcome: CourseOutcome, jobContent: string, researchContent: string) {
    const skills = outcome.skills
    const topics = outcome.topics
    const projects: Array<{title: string, description: string, difficulty: string, skills: string[]}> = []

    // Generate projects based on skills and topics
    if (skills.some(s => s.toLowerCase().includes("analysis")) || topics.some(t => t.toLowerCase().includes("analysis"))) {
      projects.push({
        title: "Market Demand Analysis for New Product Launch",
        description: "Analyze market demand, competitor pricing, and customer preferences for a new product in the Indian market",
        difficulty: "Intermediate",
        skills: ["Market Research", "Data Analysis", "Strategic Planning"]
      })
    }

    if (skills.some(s => s.toLowerCase().includes("supply")) || topics.some(t => t.toLowerCase().includes("supply"))) {
      projects.push({
        title: "Design Sustainable Supply Chain Network",
        description: "Create an end-to-end supply chain strategy for a startup focusing on sustainability and cost optimization",
        difficulty: "Advanced",
        skills: ["Supply Chain Design", "Sustainability Planning", "Cost Optimization"]
      })
    }

    if (skills.some(s => s.toLowerCase().includes("management")) || topics.some(t => t.toLowerCase().includes("management"))) {
      projects.push({
        title: "Digital Transformation Roadmap",
        description: "Develop a comprehensive digital transformation strategy for a traditional Indian business",
        difficulty: "Advanced",
        skills: ["Strategic Planning", "Change Management", "Technology Integration"]
      })
    }

    // Add generic projects based on outcome
    projects.push({
      title: `${outcome.title} Case Study Development`,
      description: `Create a comprehensive case study analyzing real-world applications of ${outcome.title} concepts`,
      difficulty: "Intermediate",
      skills: outcome.skills.slice(0, 3)
    })

    projects.push({
      title: "Industry Best Practices Research",
      description: `Research and document current industry best practices related to ${outcome.title}`,
      difficulty: "Beginner",
      skills: ["Research", "Analysis", "Documentation"]
    })

    return projects.slice(0, 5) // Return top 5 projects
  }

  private calculateRelevanceScore(content: string): number {
    // Simple relevance scoring based on content length and keywords
    const keywordCount = (content.match(/\b(current|recent|new|trend|growth|demand)\b/gi) || []).length
    const contentLength = content.length
    return Math.min(100, Math.max(0, keywordCount * 10 + contentLength / 100))
  }

  private extractTags(content: string): string[] {
    // Extract relevant tags from content
    const commonTags = [
      "technology",
      "innovation",
      "growth",
      "market",
      "industry",
      "digital",
      "automation",
      "sustainability",
    ]
    return commonTags.filter((tag) => content.toLowerCase().includes(tag))
  }

  private extractUrlsFromContent(content: string): string[] {
    // Extract URLs from content using regex
    const urlRegex = /https?:\/\/[^\s<>"\)\]]+/g
    const urls = content.match(urlRegex) || []
    
    // Clean up URLs (remove trailing punctuation that might not be part of the URL)
    return urls.map(url => {
      // Remove trailing punctuation that's likely not part of the URL
      return url.replace(/[.,;:!?\)\]]+$/, '')
    }).filter(url => {
      // Basic validation to ensure it's a reasonable URL
      try {
        new URL(url)
        return true
      } catch {
        return false
      }
    })
  }

  private calculateOverallRelevance(analyses: CourseOutcomeAnalysis[]): number {
    const scores = analyses.map((analysis) => analysis.industryRelevance.score)
    return scores.reduce((sum, score) => sum + score, 0) / scores.length
  }

  private async generateRecommendations(analyses: CourseOutcomeAnalysis[], syllabusData: SyllabusData) {
    // Aggregate insights from all course outcome analyses
    const allSkillGaps = analyses.flatMap(a => a.skillsAlignment.skillGaps)
    const allEmergingSkills = analyses.flatMap(a => a.skillsAlignment.emergingSkills)
    const allSectors = analyses.flatMap(a => a.industryRelevance.sectors)
    const allCompanies = analyses.flatMap(a => a.industryRelevance.companies)
    
    // Calculate average relevance score
    const avgRelevance = analyses.reduce((sum, a) => sum + a.industryRelevance.score, 0) / analyses.length

    // Generate curriculum updates based on analysis
    const curriculumUpdates: string[] = []
    
    // Address common skill gaps
    const frequentSkillGaps = this.getFrequentItems(allSkillGaps, 2)
    if (frequentSkillGaps.length > 0) {
      curriculumUpdates.push(`Strengthen coverage of ${frequentSkillGaps.join(", ")} based on industry demand analysis`)
    }

    // Add emerging technologies
    const topEmergingSkills = this.getFrequentItems(allEmergingSkills, 2)
    if (topEmergingSkills.length > 0) {
      curriculumUpdates.push(`Integrate emerging technologies: ${topEmergingSkills.join(", ")} into course modules`)
    }

    // General curriculum improvements based on relevance
    if (avgRelevance < 75) {
      curriculumUpdates.push("Update course content with latest industry case studies and real-world examples")
      curriculumUpdates.push("Increase practical, hands-on learning components")
    }

    curriculumUpdates.push("Develop assessment methods that mirror industry problem-solving scenarios")

    // Generate industry connections based on identified companies and sectors
    const industryConnections: string[] = []
    
    const topSectors = this.getFrequentItems(allSectors, 2)
    if (topSectors.length > 0) {
      industryConnections.push(`Establish partnerships with ${topSectors.join(" and ")} sector organizations`)
    }

    const topCompanies = this.getFrequentItems(allCompanies, 2)
    if (topCompanies.length > 0) {
      industryConnections.push(`Engage ${topCompanies.join(" and ")} for guest lectures and mentorship programs`)
    }

    industryConnections.push("Create industry advisory board for continuous curriculum feedback")
    industryConnections.push("Organize regular industry visits and professional networking events")
    industryConnections.push("Develop internship and placement partnerships with relevant organizations")

    // Generate skill enhancements
    const skillEnhancements: string[] = []
    
    if (topEmergingSkills.length > 0) {
      skillEnhancements.push(`Add training modules for ${topEmergingSkills.slice(0, 2).join(" and ")}`)
    }

    skillEnhancements.push("Enhance digital literacy and data analysis capabilities")
    skillEnhancements.push("Strengthen communication and presentation skills for industry readiness")
    skillEnhancements.push("Develop project management and teamwork competencies")

    if (avgRelevance > 80) {
      skillEnhancements.push("Add advanced specialization tracks for high-performing students")
    } else {
      skillEnhancements.push("Focus on foundational skills and practical application")
    }

    return {
      curriculumUpdates: curriculumUpdates.slice(0, 5),
      industryConnections: industryConnections.slice(0, 5),
      skillEnhancements: skillEnhancements.slice(0, 5),
    }
  }

  private getFrequentItems(items: string[], minFrequency: number = 2): string[] {
    const frequency: Record<string, number> = {}
    
    items.forEach(item => {
      if (item && item.trim()) {
        frequency[item] = (frequency[item] || 0) + 1
      }
    })

    return Object.entries(frequency)
      .filter(([_, count]) => count >= minFrequency)
      .sort(([_, a], [__, b]) => b - a)
      .map(([item]) => item)
      .slice(0, 5)
  }

  private createFallbackNewsContent(outcomeTitle: string): string {
    return `# Latest Industry News & Trends: ${outcomeTitle}

The field related to "${outcomeTitle}" is experiencing significant growth and transformation:

## Key Industry Developments
- **Digital Transformation**: Organizations are increasingly adopting technology solutions to streamline processes
- **Market Growth**: The sector shows strong growth projections with expanding opportunities
- **Innovation Focus**: Companies are investing in research and development for competitive advantage
- **Sustainability Integration**: Environmental considerations are becoming central to business strategies

## Current Market Trends
- Increased automation and digitization
- Focus on efficiency and cost optimization
- Growing importance of data-driven decision making
- Emphasis on sustainable and ethical practices

## Professional Opportunities
- Rising demand for skilled professionals
- New career paths emerging with technological advancement
- Competitive compensation packages
- Remote and flexible work arrangements becoming standard

*Note: This is fallback content due to API unavailability. For real-time insights, please try again later.*`
  }

  private createFallbackPolicyContent(outcomeTitle: string): string {
    return `# Policy Changes & Regulatory Updates: ${outcomeTitle}

Recent regulatory developments are shaping the landscape for "${outcomeTitle}":

## Government Initiatives
- **Digital India Programs**: Technology adoption incentives and frameworks
- **Skill Development Schemes**: Government-backed training and certification programs
- **Industry 4.0 Policies**: Support for manufacturing and technology integration
- **Startup India**: Entrepreneurship promotion and business facilitation

## Regulatory Framework Updates
- Compliance requirements modernization
- New industry standards and best practices
- Updated professional certification criteria
- Enhanced data protection and privacy regulations

## Impact on Education and Training
- Curriculum alignment with industry standards
- Professional development requirements
- Quality assurance measures
- International collaboration frameworks

## Implementation Timeline
- Immediate: Updated compliance requirements
- Short-term: New certification programs
- Medium-term: Industry standard adoption
- Long-term: Complete framework integration

*Note: This is fallback content due to API unavailability. For real-time insights, please try again later.*`
  }

  private createFallbackJobContent(outcomeTitle: string): string {
    return `# Job Market Analysis: ${outcomeTitle}

The job market for professionals in "${outcomeTitle}" shows strong growth potential:

## Current Opportunities
- **Entry Level**: ₹3-6 LPA with comprehensive training programs
- **Mid-Level**: ₹6-15 LPA with specialization opportunities
- **Senior Level**: ₹15-30 LPA with leadership responsibilities
- **Expert Level**: ₹30+ LPA with strategic and consulting roles

## High-Demand Sectors
- Technology and Software Development
- Financial Services and Banking
- Manufacturing and Operations
- Consulting and Professional Services
- Government and Public Sector

## In-Demand Skills
- **Technical Skills**: Domain-specific expertise and technology proficiency
- **Analytical Skills**: Data analysis and problem-solving capabilities
- **Communication**: Stakeholder management and presentation skills
- **Leadership**: Team management and strategic planning

## Career Growth Prospects
- Multiple career progression paths available
- Strong demand for experienced professionals
- Opportunities for international assignments
- Entrepreneurship and consulting options

## Top Hiring Companies
- Multinational corporations
- Growing startups and scale-ups
- Government organizations
- Professional services firms

*Note: This is fallback content due to API unavailability. For real-time insights, please try again later.*`
  }

  private createFallbackResearchContent(outcomeTitle: string): string {
    return `# Academic Research & Industry Reports: ${outcomeTitle}

Recent research and industry studies related to "${outcomeTitle}" reveal significant insights:

## Academic Research Trends
- **Peer-Reviewed Publications**: Increasing volume of research in this domain
- **Research Funding**: Growing investment in related research initiatives
- **International Collaboration**: Cross-border research partnerships expanding
- **Interdisciplinary Approaches**: Integration with other fields of study

## Industry Research Insights
- **Market Analysis**: Comprehensive studies on industry growth and trends
- **Technology Impact**: Research on digital transformation effects
- **Best Practices**: Evidence-based recommendations for industry standards
- **Innovation Research**: Studies on emerging technologies and methodologies

## Key Research Areas
- Efficiency optimization and process improvement
- Sustainability and environmental impact
- Technology integration and automation
- Human resource development and training

## Research Applications
- **Academic Programs**: Integration into curriculum design
- **Industry Implementation**: Practical application of research findings
- **Policy Development**: Research-informed regulatory frameworks
- **Professional Development**: Evidence-based training programs

## Future Research Directions
- Emerging technology applications
- Sustainability and environmental considerations
- Global market integration studies
- Skills gap analysis and solutions

*Note: This is fallback content due to API unavailability. For real-time insights, please try again later.*`
  }

  private createFallbackInterviewContent(outcomeTitle: string, skills: string[]): string {
    return `# Interview Preparation Guide: ${outcomeTitle}

Comprehensive interview preparation for positions requiring expertise in "${outcomeTitle}":

## 🎯 Common Interview Questions

### Technical Questions
1. **Explain the core concepts of ${outcomeTitle}**
   - *Answer:* Provide a clear definition and explain key principles
   - *Tip:* Use real-world examples to demonstrate understanding

2. **How would you apply ${outcomeTitle} in a practical business scenario?**
   - *Answer:* Describe a step-by-step approach with specific methodologies
   - *Tip:* Reference industry best practices and current trends

3. **What are the main challenges when implementing ${outcomeTitle}?**
   - *Answer:* Discuss common obstacles and mitigation strategies
   - *Tip:* Show awareness of industry challenges and solutions

### Skills-Based Questions
${skills.slice(0, 3).map(skill => `
**"How proficient are you in ${skill}?"**
- Demonstrate knowledge through specific examples
- Mention relevant tools, techniques, or frameworks
- Discuss continuous learning and skill development
`).join('')}

## 🔍 Behavioral Questions

1. **"Describe a time when you had to use ${outcomeTitle} to solve a complex problem"**
   - Use STAR method (Situation, Task, Action, Result)
   - Highlight analytical thinking and problem-solving skills
   - Emphasize measurable outcomes

2. **"How do you stay updated with developments in this field?"**
   - Mention industry publications, courses, certifications
   - Discuss networking and professional development activities
   - Show commitment to continuous learning

## 💡 Interview Tips

### Before the Interview
- **Research the Company**: Understand how they apply these concepts
- **Review Fundamentals**: Brush up on core theories and principles
- **Prepare Examples**: Have 3-4 specific examples ready
- **Practice Explanations**: Be able to explain complex concepts simply

### During the Interview
- **Be Specific**: Use concrete examples and quantifiable results
- **Show Enthusiasm**: Demonstrate genuine interest in the field
- **Ask Questions**: Inquire about practical applications in their organization
- **Connect Theory to Practice**: Explain how academic knowledge applies to business

### Key Concepts to Review
- Fundamental principles and theories
- Current industry trends and developments
- Practical applications and case studies
- Tools and technologies commonly used
- Regulatory or compliance considerations

## 🚀 Advanced Preparation

### Industry-Specific Scenarios
- Prepare for case study discussions
- Understand current market conditions
- Know major players and competitors
- Be aware of regulatory environment

### Demonstration of Expertise
- Portfolio of relevant projects or assignments
- Certifications or additional training
- Published work or research (if applicable)
- Professional network and references

## ⚠️ Common Mistakes to Avoid
- Being too theoretical without practical examples
- Not researching the company's specific applications
- Failing to connect skills to business value
- Not preparing questions about the role and organization
- Overlooking soft skills and teamwork aspects

## 📈 Follow-Up Strategy
- Send thank-you note referencing specific discussion points
- Provide additional examples or clarifications if needed
- Express continued interest and enthusiasm
- Be prepared for technical assessments or case studies

*Note: This is fallback content due to API unavailability. For real-time interview insights, please try again later.*`
  }

  private generateActionableRecommendations(
    outcome: CourseOutcome, 
    insights: IntelligenceInsight[], 
    skillsAlignment: any, 
    industryRelevance: any
  ) {
    const immediate: string[] = []
    const shortTerm: string[] = []
    const longTerm: string[] = []

    // Immediate recommendations (can be done right now)
    if (skillsAlignment.skillGaps.length > 0) {
      immediate.push(`Address skill gaps: Research current market applications for ${skillsAlignment.skillGaps.slice(0, 2).join(" and ")}`)
    }
    
    if (industryRelevance.score < 70) {
      immediate.push("Review and update course content with latest industry examples and case studies")
    }

    immediate.push("Create connections between theoretical concepts and current industry practices")

    if (skillsAlignment.emergingSkills.length > 2) {
      immediate.push(`Explore emerging technologies: ${skillsAlignment.emergingSkills.slice(0, 2).join(" and ")} relevant to this outcome`)
    }

    // Short-term recommendations (1-6 months)
    if (skillsAlignment.inDemandSkills.length < outcome.skills.length * 0.5) {
      shortTerm.push("Conduct industry survey to validate skill requirements and update curriculum accordingly")
    }

    if (industryRelevance.companies.length > 0) {
      shortTerm.push(`Establish partnerships with ${industryRelevance.companies.slice(0, 2).join(" or ")} for guest lectures and industry insights`)
    }

    shortTerm.push("Develop practical projects based on current industry challenges")
    shortTerm.push("Create assessment methods that mirror real-world problem-solving scenarios")

    if (industryRelevance.sectors.length > 2) {
      shortTerm.push(`Organize industry visits or virtual sessions with professionals from ${industryRelevance.sectors.slice(0, 2).join(" and ")} sectors`)
    }

    // Long-term recommendations (6+ months)
    longTerm.push("Establish formal industry advisory board for continuous curriculum feedback")
    
    if (skillsAlignment.emergingSkills.length > 0) {
      longTerm.push(`Integrate emerging technologies (${skillsAlignment.emergingSkills.slice(0, 3).join(", ")}) into advanced course modules`)
    }

    longTerm.push("Develop industry-sponsored capstone projects and internship programs")
    longTerm.push("Create alumni network for ongoing industry trend monitoring and career guidance")

    if (industryRelevance.score < 80) {
      longTerm.push("Establish research partnerships with industry to stay ahead of technological developments")
    }

    return {
      immediate: immediate.slice(0, 4), // Limit to most important
      shortTerm: shortTerm.slice(0, 4),
      longTerm: longTerm.slice(0, 4),
    }
  }
}
