import { useEffect, useState, type ReactElement } from 'react'
import ReactMarkdown from 'react-markdown'
import { Typography } from '@mui/material'

/**
 * Fetches a Markdown document (e.g. a legal page) and renders it.
 * `${origin}` placeholders are replaced with the current origin.
 */
const RemoteMarkdown = ({ url, name }: { url: string; name: string }): ReactElement => {
  const [content, setContent] = useState<string>('')
  const [error, setError] = useState(false)

  useEffect(() => {
    let isCurrent = true

    const fetchContent = async () => {
      try {
        const response = await fetch(url)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const text = await response.text()
        if (isCurrent) setContent(text.replace(/\${origin}/g, window.location.origin))
      } catch (e) {
        console.error(`Error fetching ${name}:`, e)
        if (isCurrent) setError(true)
      }
    }

    fetchContent()

    return () => {
      isCurrent = false
    }
  }, [url, name])

  if (content) return <ReactMarkdown>{content}</ReactMarkdown>

  return <Typography>{error ? `Could not load the ${name}.` : `Loading ${name}...`}</Typography>
}

export default RemoteMarkdown
