import type { SyllabusData } from './pdf-processor'
import type { ProcessedSyllabusResult } from './results-storage'
import type { CourseIntelligenceReport } from './intelligence-engine'

export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv' | 'json' | 'word'
  includeIntelligence?: boolean
  includeCharts?: boolean
}

export interface EnhancedExportData {
  syllabusResult: ProcessedSyllabusResult
  intelligenceReport?: CourseIntelligenceReport
}

export class ExportService {
  static async exportData(data: EnhancedExportData, options: ExportOptions): Promise<void> {
    switch (options.format) {
      case 'json':
        await this.exportJSON(data)
        break
      case 'csv':
        await this.exportCSV(data, options)
        break
      case 'excel':
        await this.exportExcel(data, options)
        break
      case 'pdf':
        await this.exportPDF(data, options)
        break
      case 'word':
        await this.exportWord(data, options)
        break
      default:
        throw new Error(`Unsupported export format: ${options.format}`)
    }
  }

  private static async exportJSON(data: EnhancedExportData): Promise<void> {
    const exportData = {
      syllabus: data.syllabusResult,
      intelligence: data.intelligenceReport || null,
      exportedAt: new Date().toISOString()
    }
    const jsonData = JSON.stringify(exportData, null, 2)
    const blob = new Blob([jsonData], { type: 'application/json' })
    this.downloadBlob(blob, `${data.syllabusResult.filename}_complete_analysis.json`)
  }

  private static async exportCSV(data: EnhancedExportData, options: ExportOptions): Promise<void> {
    const syllabusData = data.syllabusResult.syllabusData
    const intelligenceReport = data.intelligenceReport
    
    let csv = 'Category,Field,Value\n'
    
    // Course Overview
    csv += `Course,Name,"${syllabusData.courseName}"\n`
    csv += `Course,Code,"${syllabusData.courseCode}"\n`
    csv += `Course,Credits,${syllabusData.credits}\n`
    csv += `Course,Semester,"${syllabusData.semester}"\n`
    csv += `Course,Department,"${syllabusData.department}"\n`
    
    // Prerequisites
    syllabusData.prerequisites.forEach((prereq, index) => {
      csv += `Prerequisites,${index + 1},"${prereq}"\n`
    })
    
    // Course Outcomes with Intelligence Details
    syllabusData.courseOutcomes.forEach((outcome) => {
      csv += `Course Outcome,${outcome.id},"${outcome.title}"\n`
      csv += `Course Outcome Description,${outcome.id},"${outcome.description}"\n`
      outcome.skills.forEach((skill, index) => {
        csv += `Skills,${outcome.id}_${index + 1},"${skill}"\n`
      })
      outcome.topics.forEach((topic, index) => {
        csv += `Topics,${outcome.id}_${index + 1},"${topic}"\n`
      })
      
      // Add intelligence data if available
      if (options.includeIntelligence && intelligenceReport) {
        const outcomeAnalysis = intelligenceReport.outcomeAnalyses.find(
          analysis => analysis.courseOutcomeId === outcome.id
        )
        
        if (outcomeAnalysis) {
          // Add insights
          outcomeAnalysis.insights.forEach((insight, index) => {
            const cleanContent = this.cleanMarkdownContent(insight.content)
            csv += `Intelligence ${insight.type.toUpperCase()},${outcome.id}_${index + 1},"${insight.title}: ${cleanContent.replace(/"/g, '""')}"\n`
            csv += `Intelligence Relevance,${outcome.id}_${index + 1},${insight.relevanceScore}%\n`
            insight.sources.forEach((source, sourceIndex) => {
              csv += `Intelligence Source,${outcome.id}_${index + 1}_${sourceIndex + 1},"${source}"\n`
            })
          })
          
          // Add skills alignment
          outcomeAnalysis.skillsAlignment.inDemandSkills.forEach((skill, index) => {
            csv += `In-Demand Skills,${outcome.id}_${index + 1},"${skill}"\n`
          })
          outcomeAnalysis.skillsAlignment.emergingSkills.forEach((skill, index) => {
            csv += `Emerging Skills,${outcome.id}_${index + 1},"${skill}"\n`
          })
          outcomeAnalysis.skillsAlignment.skillGaps.forEach((skill, index) => {
            csv += `Skill Gaps,${outcome.id}_${index + 1},"${skill}"\n`
          })
          
          // Add industry relevance
          csv += `Industry Relevance Score,${outcome.id},${outcomeAnalysis.industryRelevance.score}%\n`
          outcomeAnalysis.industryRelevance.sectors.forEach((sector, index) => {
            csv += `Relevant Sector,${outcome.id}_${index + 1},"${sector}"\n`
          })
          outcomeAnalysis.industryRelevance.companies.forEach((company, index) => {
            csv += `Relevant Company,${outcome.id}_${index + 1},"${company}"\n`
          })
          
          // Add career paths
          outcomeAnalysis.careerPaths.roles.forEach((role, index) => {
            csv += `Career Role,${outcome.id}_${index + 1},"${role}"\n`
          })
          csv += `Salary Range,${outcome.id},"${outcomeAnalysis.careerPaths.salaryRange}"\n`
          csv += `Growth Prospects,${outcome.id},"${outcomeAnalysis.careerPaths.growthProspects}"\n`
          
          // Add real-world applications
          outcomeAnalysis.realWorldApplications.caseStudies.forEach((study, index) => {
            csv += `Case Study,${outcome.id}_${index + 1},"${study}"\n`
          })
          outcomeAnalysis.realWorldApplications.currentExamples.forEach((example, index) => {
            csv += `Current Example,${outcome.id}_${index + 1},"${example}"\n`
          })
          outcomeAnalysis.realWorldApplications.practicalProjects.forEach((project, index) => {
            csv += `Practical Project,${outcome.id}_${index + 1},"${project}"\n`
          })
        }
      }
    })
    
    // Units
    syllabusData.units.forEach((unit) => {
      csv += `Unit,${unit.unitNumber},"${unit.title}"\n`
      csv += `Unit Hours,${unit.unitNumber},${unit.hours}\n`
      unit.topics.forEach((topic, index) => {
        csv += `Unit Topics,${unit.unitNumber}_${index + 1},"${topic}"\n`
      })
    })
    
    // Assessment Methods
    syllabusData.assessmentMethods.forEach((method, index) => {
      csv += `Assessment,${index + 1},"${method}"\n`
    })
    
    // Textbooks
    syllabusData.textbooks.forEach((book, index) => {
      csv += `Textbook,${index + 1},"${book}"\n`
    })
    
    // References
    syllabusData.references.forEach((ref, index) => {
      csv += `Reference,${index + 1},"${ref}"\n`
    })
    
    // Intelligence Report Summary (if available)
    if (options.includeIntelligence && intelligenceReport) {
      csv += `Intelligence Overall Score,,${intelligenceReport.overallRelevanceScore}%\n`
      intelligenceReport.recommendations.curriculumUpdates.forEach((update, index) => {
        csv += `Curriculum Update,${index + 1},"${update}"\n`
      })
      intelligenceReport.recommendations.industryConnections.forEach((connection, index) => {
        csv += `Industry Connection,${index + 1},"${connection}"\n`
      })
      intelligenceReport.recommendations.skillEnhancements.forEach((enhancement, index) => {
        csv += `Skill Enhancement,${index + 1},"${enhancement}"\n`
      })
    }

    const blob = new Blob([csv], { type: 'text/csv' })
    this.downloadBlob(blob, `${data.syllabusResult.filename}_complete_analysis.csv`)
  }

  private static async exportExcel(data: EnhancedExportData, options: ExportOptions): Promise<void> {
    const syllabusData = data.syllabusResult.syllabusData
    const intelligenceReport = data.intelligenceReport
    
    // For now, we'll create a structured text format that can be imported into Excel
    // In a production environment, you'd use a library like xlsx
    let content = 'COMPREHENSIVE SYLLABUS ANALYSIS REPORT\n\n'
    
    content += 'COURSE OVERVIEW\n'
    content += `Course Name:\t${syllabusData.courseName}\n`
    content += `Course Code:\t${syllabusData.courseCode}\n`
    content += `Credits:\t${syllabusData.credits}\n`
    content += `Semester:\t${syllabusData.semester}\n`
    content += `Department:\t${syllabusData.department}\n\n`
    
    content += 'PREREQUISITES\n'
    syllabusData.prerequisites.forEach((prereq, index) => {
      content += `${index + 1}.\t${prereq}\n`
    })
    content += '\n'
    
    content += 'COURSE OUTCOMES WITH INTELLIGENCE ANALYSIS\n'
    syllabusData.courseOutcomes.forEach((outcome) => {
      content += `\n${outcome.id}:\t${outcome.title}\n`
      content += `Description:\t${outcome.description}\n`
      content += `Skills:\t${outcome.skills.join(', ')}\n`
      content += `Topics:\t${outcome.topics.join(', ')}\n`
      
      // Add intelligence data if available
      if (options.includeIntelligence && intelligenceReport) {
        const outcomeAnalysis = intelligenceReport.outcomeAnalyses.find(
          analysis => analysis.courseOutcomeId === outcome.id
        )
        
        if (outcomeAnalysis) {
          content += '\nINTELLIGENCE INSIGHTS:\n'
          outcomeAnalysis.insights.forEach((insight, index) => {
            const cleanContent = this.cleanMarkdownContent(insight.content)
            content += `\t${insight.type.toUpperCase()}: ${insight.title}\n`
            content += `\t\tRelevance: ${insight.relevanceScore}%\n`
            content += `\t\tContent: ${cleanContent.substring(0, 200)}...\n`
            if (insight.sources.length > 0) {
              content += `\t\tSources: ${insight.sources.slice(0, 2).join(', ')}\n`
            }
          })
          
          content += '\nSKILLS ANALYSIS:\n'
          content += `\tIn-Demand Skills:\t${outcomeAnalysis.skillsAlignment.inDemandSkills.join(', ')}\n`
          content += `\tEmerging Skills:\t${outcomeAnalysis.skillsAlignment.emergingSkills.join(', ')}\n`
          content += `\tSkill Gaps:\t${outcomeAnalysis.skillsAlignment.skillGaps.join(', ')}\n`
          
          content += '\nINDUSTRY RELEVANCE:\n'
          content += `\tRelevance Score:\t${outcomeAnalysis.industryRelevance.score}%\n`
          content += `\tRelevant Sectors:\t${outcomeAnalysis.industryRelevance.sectors.join(', ')}\n`
          content += `\tRelevant Companies:\t${outcomeAnalysis.industryRelevance.companies.join(', ')}\n`
          
          content += '\nCAREER OPPORTUNITIES:\n'
          content += `\tRoles:\t${outcomeAnalysis.careerPaths.roles.join(', ')}\n`
          content += `\tSalary Range:\t${outcomeAnalysis.careerPaths.salaryRange}\n`
          content += `\tGrowth Prospects:\t${outcomeAnalysis.careerPaths.growthProspects}\n`
          
          content += '\nREAL-WORLD APPLICATIONS:\n'
          content += `\tCase Studies:\t${outcomeAnalysis.realWorldApplications.caseStudies.join('; ')}\n`
          content += `\tCurrent Examples:\t${outcomeAnalysis.realWorldApplications.currentExamples.join('; ')}\n`
          content += `\tPractical Projects:\t${outcomeAnalysis.realWorldApplications.practicalProjects.join('; ')}\n`
        }
      }
      content += '\n' + '='.repeat(80) + '\n'
    })
    
    content += '\nCOURSE UNITS\n'
    syllabusData.units.forEach((unit) => {
      content += `Unit ${unit.unitNumber}:\t${unit.title} (${unit.hours} hours)\n`
      content += `Topics:\t${unit.topics.join(', ')}\n\n`
    })
    
    content += 'ASSESSMENT METHODS\n'
    syllabusData.assessmentMethods.forEach((method, index) => {
      content += `${index + 1}.\t${method}\n`
    })
    content += '\n'
    
    content += 'TEXTBOOKS\n'
    syllabusData.textbooks.forEach((book, index) => {
      content += `${index + 1}.\t${book}\n`
    })
    content += '\n'
    
    content += 'REFERENCES\n'
    syllabusData.references.forEach((ref, index) => {
      content += `${index + 1}.\t${ref}\n`
    })
    
    // Intelligence Report Summary
    if (options.includeIntelligence && intelligenceReport) {
      content += '\n' + '='.repeat(80) + '\n'
      content += 'INTELLIGENCE REPORT SUMMARY\n\n'
      content += `Overall Relevance Score:\t${intelligenceReport.overallRelevanceScore}%\n\n`
      
      content += 'CURRICULUM RECOMMENDATIONS:\n'
      intelligenceReport.recommendations.curriculumUpdates.forEach((update, index) => {
        content += `${index + 1}.\t${update}\n`
      })
      content += '\n'
      
      content += 'INDUSTRY CONNECTION RECOMMENDATIONS:\n'
      intelligenceReport.recommendations.industryConnections.forEach((connection, index) => {
        content += `${index + 1}.\t${connection}\n`
      })
      content += '\n'
      
      content += 'SKILL ENHANCEMENT RECOMMENDATIONS:\n'
      intelligenceReport.recommendations.skillEnhancements.forEach((enhancement, index) => {
        content += `${index + 1}.\t${enhancement}\n`
      })
      content += '\n'
    }

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' })
    this.downloadBlob(blob, `${data.syllabusResult.filename}_complete_analysis.xls`)
  }

  private static async exportPDF(data: EnhancedExportData, options: ExportOptions): Promise<void> {
    // Create HTML content for PDF generation
    const htmlContent = this.generateHTMLReport(data, options)
    
    // For client-side PDF generation, we'd normally use a library like jsPDF or html2pdf
    // For now, we'll create an HTML file that can be printed as PDF
    const blob = new Blob([htmlContent], { type: 'text/html' })
    this.downloadBlob(blob, `${data.syllabusResult.filename}_complete_report.html`)
  }

  private static async exportWord(data: EnhancedExportData, options: ExportOptions): Promise<void> {
    const syllabusData = data.syllabusResult.syllabusData
    const intelligenceReport = data.intelligenceReport
    
    // Create a Word-compatible format (RTF)
    let content = '{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}}\n'
    content += '\\f0\\fs24\n'
    content += `\\b COMPREHENSIVE SYLLABUS ANALYSIS REPORT\\b0\\par\n`
    content += `\\par\n`
    content += `\\b Course Name:\\b0 ${syllabusData.courseName}\\par\n`
    content += `\\b Course Code:\\b0 ${syllabusData.courseCode}\\par\n`
    content += `\\b Credits:\\b0 ${syllabusData.credits}\\par\n`
    content += `\\b Semester:\\b0 ${syllabusData.semester}\\par\n`
    content += `\\b Department:\\b0 ${syllabusData.department}\\par\n`
    content += `\\par\n`
    
    content += `\\b COURSE OUTCOMES WITH INTELLIGENCE ANALYSIS\\b0\\par\n`
    syllabusData.courseOutcomes.forEach((outcome) => {
      content += `\\b ${outcome.id}: ${outcome.title}\\b0\\par\n`
      content += `${outcome.description}\\par\n`
      content += `\\b Skills:\\b0 ${outcome.skills.join(', ')}\\par\n`
      content += `\\b Topics:\\b0 ${outcome.topics.join(', ')}\\par\n`
      
      // Add intelligence data if available
      if (options.includeIntelligence && intelligenceReport) {
        const outcomeAnalysis = intelligenceReport.outcomeAnalyses.find(
          analysis => analysis.courseOutcomeId === outcome.id
        )
        
        if (outcomeAnalysis) {
          content += `\\par\n`
          content += `\\b INTELLIGENCE INSIGHTS:\\b0\\par\n`
          outcomeAnalysis.insights.forEach((insight) => {
            const cleanContent = this.cleanMarkdownContent(insight.content)
            content += `\\b ${insight.type.toUpperCase()}:\\b0 ${insight.title} (${insight.relevanceScore}% relevant)\\par\n`
            content += `${cleanContent.substring(0, 200).replace(/[{}\\]/g, '')}...\\par\n`
          })
          
          content += `\\par\n`
          content += `\\b SKILLS ANALYSIS:\\b0\\par\n`
          content += `\\b In-Demand Skills:\\b0 ${outcomeAnalysis.skillsAlignment.inDemandSkills.join(', ')}\\par\n`
          content += `\\b Emerging Skills:\\b0 ${outcomeAnalysis.skillsAlignment.emergingSkills.join(', ')}\\par\n`
          content += `\\b Skill Gaps:\\b0 ${outcomeAnalysis.skillsAlignment.skillGaps.join(', ')}\\par\n`
          
          content += `\\par\n`
          content += `\\b INDUSTRY RELEVANCE:\\b0\\par\n`
          content += `\\b Score:\\b0 ${outcomeAnalysis.industryRelevance.score}%\\par\n`
          content += `\\b Sectors:\\b0 ${outcomeAnalysis.industryRelevance.sectors.join(', ')}\\par\n`
          content += `\\b Companies:\\b0 ${outcomeAnalysis.industryRelevance.companies.join(', ')}\\par\n`
          
          content += `\\par\n`
          content += `\\b CAREER OPPORTUNITIES:\\b0\\par\n`
          content += `\\b Roles:\\b0 ${outcomeAnalysis.careerPaths.roles.join(', ')}\\par\n`
          content += `\\b Salary Range:\\b0 ${outcomeAnalysis.careerPaths.salaryRange}\\par\n`
          content += `\\b Growth Prospects:\\b0 ${outcomeAnalysis.careerPaths.growthProspects}\\par\n`
        }
      }
      content += `\\par\n`
    })
    
    // Intelligence Report Summary
    if (options.includeIntelligence && intelligenceReport) {
      content += `\\b INTELLIGENCE REPORT SUMMARY\\b0\\par\n`
      content += `\\b Overall Relevance Score:\\b0 ${intelligenceReport.overallRelevanceScore}%\\par\n`
      content += `\\par\n`
      
      content += `\\b Curriculum Recommendations:\\b0\\par\n`
      intelligenceReport.recommendations.curriculumUpdates.forEach((update, index) => {
        content += `${index + 1}. ${update}\\par\n`
      })
      content += `\\par\n`
    }
    
    content += '}'

    const blob = new Blob([content], { type: 'application/rtf' })
    this.downloadBlob(blob, `${data.syllabusResult.filename}_complete_report.rtf`)
  }

  private static generateHTMLReport(data: EnhancedExportData, options: ExportOptions): string {
    const syllabusData = data.syllabusResult.syllabusData
    const intelligenceReport = data.intelligenceReport
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Comprehensive Syllabus Analysis Report - ${syllabusData.courseName}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1000px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .course-info {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        .section {
            margin-bottom: 25px;
        }
        .section h2 {
            color: #333;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
        }
        .outcome {
            background: #f9f9f9;
            padding: 15px;
            margin-bottom: 15px;
            border-left: 4px solid #007bff;
        }
        .intelligence-section {
            background: #e8f4f8;
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid #17a2b8;
        }
        .insight {
            background: #fff;
            padding: 10px;
            margin: 5px 0;
            border-radius: 3px;
            border-left: 3px solid #28a745;
        }
        .unit {
            background: #f0f8ff;
            padding: 15px;
            margin-bottom: 15px;
            border-left: 4px solid #28a745;
        }
        .intelligence-summary {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            border: 2px solid #dee2e6;
            margin: 20px 0;
        }
        .score-badge {
            display: inline-block;
            background: #28a745;
            color: white;
            padding: 3px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
        }
        .skill-tag {
            display: inline-block;
            background: #007bff;
            color: white;
            padding: 2px 6px;
            border-radius: 8px;
            font-size: 11px;
            margin: 2px;
        }
        ul {
            margin: 10px 0;
            padding-left: 20px;
        }
        .generated-date {
            text-align: center;
            color: #666;
            font-size: 12px;
            margin-top: 30px;
            border-top: 1px solid #ccc;
            padding-top: 10px;
        }
        .two-column {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        @media print {
            body { margin: 0; padding: 15px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Comprehensive Syllabus Analysis Report</h1>
        <h2>${syllabusData.courseName}</h2>
        <p>Generated from: ${data.syllabusResult.filename}</p>
        ${options.includeIntelligence && intelligenceReport ? 
          `<p><strong>Intelligence Report Included</strong> - Overall Relevance Score: <span class="score-badge">${intelligenceReport.overallRelevanceScore}%</span></p>` 
          : ''
        }
    </div>

    <div class="course-info">
        <h2>Course Overview</h2>
        <table style="width: 100%;">
            <tr><td><strong>Course Code:</strong></td><td>${syllabusData.courseCode}</td></tr>
            <tr><td><strong>Credits:</strong></td><td>${syllabusData.credits}</td></tr>
            <tr><td><strong>Semester:</strong></td><td>${syllabusData.semester}</td></tr>
            <tr><td><strong>Department:</strong></td><td>${syllabusData.department}</td></tr>
        </table>
    </div>

    <div class="section">
        <h2>Prerequisites</h2>
        <ul>
            ${syllabusData.prerequisites.map(prereq => `<li>${prereq}</li>`).join('')}
        </ul>
    </div>

    <div class="section">
        <h2>Course Outcomes${options.includeIntelligence ? ' with Intelligence Analysis' : ''}</h2>
        ${syllabusData.courseOutcomes.map(outcome => {
          const outcomeAnalysis = options.includeIntelligence && intelligenceReport ? 
            intelligenceReport.outcomeAnalyses.find(analysis => analysis.courseOutcomeId === outcome.id) : null
          
          return `
            <div class="outcome">
                <h3>${outcome.id}: ${outcome.title}</h3>
                <p>${outcome.description}</p>
                <p><strong>Skills:</strong> ${outcome.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join(' ')}</p>
                <p><strong>Topics:</strong> ${outcome.topics.join(', ')}</p>
                
                ${outcomeAnalysis ? `
                <div class="intelligence-section">
                    <h4>🔍 Intelligence Analysis</h4>
                    
                    <div class="two-column">
                        <div>
                            <h5>Industry Relevance: <span class="score-badge">${outcomeAnalysis.industryRelevance.score}%</span></h5>
                            <p><strong>Relevant Sectors:</strong> ${outcomeAnalysis.industryRelevance.sectors.join(', ')}</p>
                            <p><strong>Key Companies:</strong> ${outcomeAnalysis.industryRelevance.companies.join(', ')}</p>
                        </div>
                        <div>
                            <h5>Career Opportunities</h5>
                            <p><strong>Roles:</strong> ${outcomeAnalysis.careerPaths.roles.join(', ')}</p>
                            <p><strong>Salary Range:</strong> ${outcomeAnalysis.careerPaths.salaryRange}</p>
                            <p><strong>Growth:</strong> ${outcomeAnalysis.careerPaths.growthProspects}</p>
                        </div>
                    </div>
                    
                    <h5>Skills Analysis</h5>
                    <p><strong>In-Demand:</strong> ${outcomeAnalysis.skillsAlignment.inDemandSkills.map(skill => `<span class="skill-tag">${skill}</span>`).join(' ')}</p>
                    <p><strong>Emerging:</strong> ${outcomeAnalysis.skillsAlignment.emergingSkills.map(skill => `<span class="skill-tag">${skill}</span>`).join(' ')}</p>
                    ${outcomeAnalysis.skillsAlignment.skillGaps.length > 0 ? 
                      `<p><strong>Skill Gaps:</strong> ${outcomeAnalysis.skillsAlignment.skillGaps.join(', ')}</p>` : ''
                    }
                    
                    <h5>Intelligence Insights</h5>
                    ${outcomeAnalysis.insights.map(insight => {
                      const cleanContent = this.cleanMarkdownContent(insight.content)
                      return `
                        <div class="insight">
                            <strong>${insight.type.toUpperCase()}: ${insight.title}</strong> 
                            <span class="score-badge">${Math.round(insight.relevanceScore)}%</span>
                            <p>${cleanContent.substring(0, 400)}...</p>
                            ${insight.sources.length > 0 ? 
                              `<small>Sources: ${insight.sources.slice(0, 2).join(', ')}</small>` : ''
                            }
                        </div>
                    `}).join('')}
                    
                    <h5>Real-World Applications</h5>
                    <div class="two-column">
                        <div>
                            <strong>Case Studies:</strong>
                            <ul>${outcomeAnalysis.realWorldApplications.caseStudies.map(study => `<li>${study}</li>`).join('')}</ul>
                        </div>
                        <div>
                            <strong>Project Ideas:</strong>
                            <ul>${outcomeAnalysis.realWorldApplications.practicalProjects.map(project => `<li>${project}</li>`).join('')}</ul>
                        </div>
                    </div>
                </div>
                ` : ''}
            </div>
        `}).join('')}
    </div>

    <div class="section">
        <h2>Course Units</h2>
        ${syllabusData.units.map(unit => `
            <div class="unit">
                <h3>Unit ${unit.unitNumber}: ${unit.title}</h3>
                <p><strong>Hours:</strong> ${unit.hours}</p>
                <p><strong>Topics:</strong> ${unit.topics.join(', ')}</p>
            </div>
        `).join('')}
    </div>

    <div class="section">
        <h2>Assessment Methods</h2>
        <ul>
            ${syllabusData.assessmentMethods.map(method => `<li>${method}</li>`).join('')}
        </ul>
    </div>

    <div class="section">
        <h2>Textbooks</h2>
        <ul>
            ${syllabusData.textbooks.map(book => `<li>${book}</li>`).join('')}
        </ul>
    </div>

    <div class="section">
        <h2>References</h2>
        <ul>
            ${syllabusData.references.map(ref => `<li>${ref}</li>`).join('')}
        </ul>
    </div>

    ${options.includeIntelligence && intelligenceReport ? `
    <div class="intelligence-summary">
        <h2>🎯 Intelligence Report Summary</h2>
        <p><strong>Overall Relevance Score:</strong> <span class="score-badge">${intelligenceReport.overallRelevanceScore}%</span></p>
        
        <div class="two-column">
            <div>
                <h3>Curriculum Recommendations</h3>
                <ul>
                    ${intelligenceReport.recommendations.curriculumUpdates.map(update => `<li>${update}</li>`).join('')}
                </ul>
                
                <h3>Industry Connections</h3>
                <ul>
                    ${intelligenceReport.recommendations.industryConnections.map(connection => `<li>${connection}</li>`).join('')}
                </ul>
            </div>
            <div>
                <h3>Skill Enhancements</h3>
                <ul>
                    ${intelligenceReport.recommendations.skillEnhancements.map(enhancement => `<li>${enhancement}</li>`).join('')}
                </ul>
            </div>
        </div>
    </div>
    ` : ''}

    <div class="generated-date">
        Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
        ${options.includeIntelligence ? ' | Intelligence analysis included' : ' | Basic syllabus analysis only'}
    </div>
</body>
</html>
    `
  }

  private static cleanMarkdownContent(content: string): string {
    return content
      .replace(/#+\s*/g, '') // Remove markdown headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
      .replace(/\[(.*?)\]\((.*?)\)/g, '$1 ($2)') // Convert links to readable format
      .replace(/`(.*?)`/g, '$1') // Remove code markdown
      .replace(/^\s*[-*+]\s*/gm, '• ') // Convert bullet points
      .replace(/^\s*\d+\.\s*/gm, '• ') // Convert numbered lists
      .trim()
  }

  private static downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}
