import { fetchNews, fetchStats } from '../api'
import { useEffect, useState, useMemo, useRef } from 'react'

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#6366f1', '#ec4899', '#14b8a6',
]

export default function WordCloud() {
  const [keywords, setKeywords] = useState([])
  const containerRef = useRef(null)

  useEffect(() => {
    fetchStats().then(stats => {
      setKeywords(stats.hotKeywords || [])
    })
  }, [])

  const words = useMemo(() => {
    return keywords.map((word, i) => {
      const size = Math.max(14, 28 - i * 1.5)
      const opacity = Math.max(0.5, 1 - i * 0.06)
      return { text: word, size, color: COLORS[i % COLORS.length], opacity }
    })
  }, [keywords])

  if (words.length === 0) return null

  return (
    <div ref={containerRef} className="flex flex-wrap items-center justify-center gap-3 py-4">
      {words.map((w, i) => (
        <span
          key={w.text}
          className="inline-block font-bold cursor-default transition-transform hover:scale-110 select-none"
          style={{
            fontSize: `${w.size}px`,
            color: w.color,
            opacity: w.opacity,
            animationDelay: `${i * 0.08}s`,
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  )
}
