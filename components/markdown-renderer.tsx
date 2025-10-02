"use client"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

interface MarkdownRendererProps {
  content: string
  className?: string
  truncate?: number
}

export function MarkdownRenderer({ content, className = "", truncate }: MarkdownRendererProps) {
  // Clean and prepare the markdown content
  let cleanContent = content.trim()

  // Remove any leading/trailing whitespace and normalize line breaks
  cleanContent = cleanContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n")

  // If the entire content is wrapped in a single fenced block (``` or ```markdown), unwrap it
  const fenceMatch = cleanContent.match(/^```(?:markdown)?\n([\s\S]*?)\n```$/i)
  if (fenceMatch) {
    cleanContent = fenceMatch[1].trim()
  }

  // Ensure proper spacing around headers
  cleanContent = cleanContent.replace(/^(#{1,6})\s*(.+)$/gm, "$1 $2")

  // Ensure proper list formatting
  cleanContent = cleanContent.replace(/^([•·])\s*/gm, "• ")
  cleanContent = cleanContent.replace(/^(\d+\.)\s*/gm, "$1 ")

  // Fix bold text formatting
  cleanContent = cleanContent.replace(/\*\*([^*]+)\*\*/g, "**$1**")

  // Truncate if specified
  const displayContent =
    truncate && cleanContent.length > truncate ? cleanContent.substring(0, truncate) + "..." : cleanContent

  return (
    <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (props: any) => (
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 mt-6 border-b border-gray-200 dark:border-gray-700 pb-2">
              {props.children}
            </h2>
          ),
          h2: (props: any) => (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 mt-5">{props.children}</h3>
          ),
          h3: (props: any) => (
            <h4 className="text-base font-semibold text-gray-800 dark:text-gray-200 mb-2 mt-4">{props.children}</h4>
          ),
          h4: (props: any) => (
            <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 mt-3">{props.children}</h5>
          ),
          h5: (props: any) => (
            <h6 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 mt-2">{props.children}</h6>
          ),
          h6: (props: any) => (
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 mt-2 block">
              {props.children}
            </span>
          ),
          p: (props: any) => (
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 leading-relaxed text-pretty">
              {props.children}
            </p>
          ),
          ul: (props: any) => (
            <ul className="list-disc list-outside ml-4 text-sm text-gray-700 dark:text-gray-300 mb-4 space-y-1">
              {props.children}
            </ul>
          ),
          ol: (props: any) => (
            <ol className="list-decimal list-outside ml-4 text-sm text-gray-700 dark:text-gray-300 mb-4 space-y-1">
              {props.children}
            </ol>
          ),
          li: (props: any) => <li className="text-sm leading-relaxed mb-1">{props.children}</li>,
          strong: (props: any) => (
            <strong className="font-semibold text-gray-900 dark:text-gray-100">{props.children}</strong>
          ),
          em: (props: any) => <em className="italic text-gray-800 dark:text-gray-200">{props.children}</em>,
          a: (props: any) => (
            <a
              href={props.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline decoration-1 underline-offset-2"
            >
              {props.children}
            </a>
          ),
          blockquote: (props: any) => (
            <blockquote className="border-l-4 border-blue-200 dark:border-blue-700 pl-4 py-2 my-4 bg-blue-50 dark:bg-blue-950/30 italic text-gray-700 dark:text-gray-300 rounded-r">
              {props.children}
            </blockquote>
          ),
          code: (props: any) => (
            <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs font-mono text-gray-800 dark:text-gray-200">
              {props.children}
            </code>
          ),
          pre: (props: any) => (
            <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-xs overflow-x-auto my-4 border border-gray-200 dark:border-gray-700">
              {props.children}
            </pre>
          ),
          table: (props: any) => (
            <div className="overflow-x-auto my-4">
              <table className="min-w-full border border-gray-200 dark:border-gray-700 rounded-lg">
                {props.children}
              </table>
            </div>
          ),
          thead: (props: any) => <thead className="bg-gray-50 dark:bg-gray-800">{props.children}</thead>,
          tbody: (props: any) => (
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">{props.children}</tbody>
          ),
          tr: (props: any) => <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50">{props.children}</tr>,
          th: (props: any) => (
            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700">
              {props.children}
            </th>
          ),
          td: (props: any) => (
            <td className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
              {props.children}
            </td>
          ),
          hr: (props: any) => <hr className="my-6 border-t border-gray-200 dark:border-gray-700" />,
        }}
      >
        {displayContent}
      </ReactMarkdown>
    </div>
  )
}
