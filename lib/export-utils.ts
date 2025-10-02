import type { SyllabusData } from "./pdf-processor"

export interface ExportData {
  filename: string
  syllabusData: SyllabusData
  uploadedAt: string
}

export class ExportService {
  
  static exportToJSON(data: ExportData): void {
    const jsonData = {
      exportedAt: new Date().toISOString(),
      filename: data.filename,
      uploadedAt: data.uploadedAt,
      syllabusData: data.syllabusData
    }

    const blob = new Blob([JSON.stringify(jsonData, null, 2)], { 
      type: 'application/json' 
    })
    
    this.downloadBlob(blob, `${this.getFileBaseName(data.filename)}_analysis.json`)
  }

  static exportToCSV(data: ExportData): void {
    const csvLines: string[] = []
    
    // Course Overview
    csvLines.push('Course Information')
    csvLines.push('Field,Value')
    csvLines.push(`Course Name,${data.syllabusData.courseName}`)
    csvLines.push(`Course Code,${data.syllabusData.courseCode}`)
    csvLines.push(`Credits,${data.syllabusData.credits}`)
    csvLines.push(`Semester,${data.syllabusData.semester}`)
    csvLines.push(`Department,${data.syllabusData.department}`)
    csvLines.push('')
    
    // Prerequisites
    csvLines.push('Prerequisites')
    data.syllabusData.prerequisites.forEach(prereq => {
      csvLines.push(prereq)
    })
    csvLines.push('')
    
    // Course Outcomes
    csvLines.push('Course Outcomes')
    csvLines.push('ID,Title,Description,Skills,Topics')
    data.syllabusData.courseOutcomes.forEach(outcome => {
      const skills = outcome.skills.join('; ')
      const topics = outcome.topics.join('; ')
      csvLines.push(`${outcome.id},"${outcome.title}","${outcome.description}","${skills}","${topics}"`)
    })
    csvLines.push('')
    
    // Units
    csvLines.push('Course Units')
    csvLines.push('Unit Number,Title,Topics,Hours')
    data.syllabusData.units.forEach(unit => {
      const topics = unit.topics.join('; ')
      csvLines.push(`${unit.unitNumber},"${unit.title}","${topics}",${unit.hours}`)
    })
    
    const csvContent = csvLines.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    
    this.downloadBlob(blob, `${this.getFileBaseName(data.filename)}_analysis.csv`)
  }

  static exportToPDF(data: ExportData): void {
    // Create a comprehensive HTML report
    const htmlContent = this.generateHTMLReport(data)
    
    // Create a new window for printing/PDF export
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(htmlContent)
      printWindow.document.close()
      
      // Trigger print dialog
      printWindow.focus()
      setTimeout(() => {
        printWindow.print()
      }, 250)
    }
  }

  static exportToMarkdown(data: ExportData): void {
    const md = this.generateMarkdownReport(data)
    const blob = new Blob([md], { type: 'text/markdown' })
    
    this.downloadBlob(blob, `${this.getFileBaseName(data.filename)}_analysis.md`)
  }

  private static generateHTMLReport(data: ExportData): string {
    const syllabus = data.syllabusData
    const exportDate = new Date().toLocaleDateString()
    
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Syllabus Analysis Report - ${syllabus.courseName}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
        .course-info { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
        .outcome { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
        .skills, .topics { margin-top: 10px; }
        .tag { display: inline-block; background: #f0f0f0; padding: 2px 8px; margin: 2px; border-radius: 3px; font-size: 0.9em; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f5f5f5; }
        @media print { body { margin: 20px; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>Syllabus Analysis Report</h1>
        <p><strong>Course:</strong> ${syllabus.courseName} (${syllabus.courseCode})</p>
        <p><strong>Generated:</strong> ${exportDate} | <strong>Source:</strong> ${data.filename}</p>
    </div>

    <div class="section">
        <h2>Course Overview</h2>
        <div class="course-info">
            <div>
                <p><strong>Course Name:</strong> ${syllabus.courseName}</p>
                <p><strong>Course Code:</strong> ${syllabus.courseCode}</p>
                <p><strong>Credits:</strong> ${syllabus.credits}</p>
            </div>
            <div>
                <p><strong>Semester:</strong> ${syllabus.semester}</p>
                <p><strong>Department:</strong> ${syllabus.department}</p>
            </div>
        </div>
        
        <h3>Prerequisites</h3>
        <ul>
            ${syllabus.prerequisites.map(prereq => `<li>${prereq}</li>`).join('')}
        </ul>
    </div>

    <div class="section">
        <h2>Course Outcomes</h2>
        ${syllabus.courseOutcomes.map(outcome => `
            <div class="outcome">
                <h3>${outcome.id}: ${outcome.title}</h3>
                <p>${outcome.description}</p>
                <div class="skills">
                    <strong>Key Skills:</strong><br>
                    ${outcome.skills.map(skill => `<span class="tag">${skill}</span>`).join('')}
                </div>
                <div class="topics">
                    <strong>Topics Covered:</strong><br>
                    ${outcome.topics.map(topic => `<span class="tag">${topic}</span>`).join('')}
                </div>
            </div>
        `).join('')}
    </div>

    <div class="section">
        <h2>Course Units</h2>
        <table>
            <thead>
                <tr>
                    <th>Unit</th>
                    <th>Title</th>
                    <th>Topics</th>
                    <th>Hours</th>
                </tr>
            </thead>
            <tbody>
                ${syllabus.units.map(unit => `
                    <tr>
                        <td>${unit.unitNumber}</td>
                        <td>${unit.title}</td>
                        <td>${unit.topics.join(', ')}</td>
                        <td>${unit.hours}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Assessment & Resources</h2>
        <h3>Assessment Methods</h3>
        <ul>
            ${syllabus.assessmentMethods.map(method => `<li>${method}</li>`).join('')}
        </ul>
        
        <h3>Textbooks</h3>
        <ul>
            ${syllabus.textbooks.map(book => `<li>${book}</li>`).join('')}
        </ul>
        
        <h3>References</h3>
        <ul>
            ${syllabus.references.map(ref => `<li>${ref}</li>`).join('')}
        </ul>
    </div>
</body>
</html>
    `
  }

  private static generateMarkdownReport(data: ExportData): string {
    const syllabus = data.syllabusData
    const exportDate = new Date().toLocaleDateString()
    
    return `# Syllabus Analysis Report

**Course:** ${syllabus.courseName} (${syllabus.courseCode})  
**Generated:** ${exportDate}  
**Source:** ${data.filename}

## Course Overview

| Field | Value |
|-------|-------|
| Course Name | ${syllabus.courseName} |
| Course Code | ${syllabus.courseCode} |
| Credits | ${syllabus.credits} |
| Semester | ${syllabus.semester} |
| Department | ${syllabus.department} |

### Prerequisites
${syllabus.prerequisites.map(prereq => `- ${prereq}`).join('\n')}

## Course Outcomes

${syllabus.courseOutcomes.map(outcome => `
### ${outcome.id}: ${outcome.title}

${outcome.description}

**Key Skills:**
${outcome.skills.map(skill => `- ${skill}`).join('\n')}

**Topics Covered:**
${outcome.topics.map(topic => `- ${topic}`).join('\n')}
`).join('\n')}

## Course Units

| Unit | Title | Topics | Hours |
|------|-------|--------|-------|
${syllabus.units.map(unit => `| ${unit.unitNumber} | ${unit.title} | ${unit.topics.join(', ')} | ${unit.hours} |`).join('\n')}

## Assessment & Resources

### Assessment Methods
${syllabus.assessmentMethods.map(method => `- ${method}`).join('\n')}

### Textbooks
${syllabus.textbooks.map(book => `- ${book}`).join('\n')}

### References
${syllabus.references.map(ref => `- ${ref}`).join('\n')}

---
*Report generated by Syllabus Intelligence Platform*
`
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

  private static getFileBaseName(filename: string): string {
    return filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, "_")
  }
}
