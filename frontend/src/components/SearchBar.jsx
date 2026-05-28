import { useState } from 'react'

export default function SearchBar({ value, onSearch }) {
  const [input, setInput] = useState(value)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(input.trim())
  }

  const handleClear = () => {
    setInput('')
    onSearch('')
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center w-full sm:w-72 shrink-0">
      <input
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="搜索新闻标题、内容..."
        className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 bg-white text-sm
                   focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent
                   placeholder:text-slate-400 transition"
      />
      <svg className="absolute left-2.5 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      {input && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2 w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded"
        >
          ✕
        </button>
      )}
    </form>
  )
}
