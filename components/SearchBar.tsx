"use client"

import { useState, FormEvent, KeyboardEvent } from "react"

type SearchBarProps = {
  onSearch: (query: string) => void
  isLoading: boolean
}

const EXAMPLE_QUERIES = [
  "I need something for a summer wedding",
  "Sharp business suit fabric",
  "Light breathable fabric for a beach event",
  "Elegant evening gown material",
]

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [value, setValue] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (value.trim() && !isLoading) {
      onSearch(value.trim())
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (value.trim() && !isLoading) {
        onSearch(value.trim())
      }
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you need — occasion, season, look, feel..."
            rows={3}
            className="w-full resize-none rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 placeholder-stone-400 shadow-sm focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-400 text-base leading-relaxed"
            disabled={isLoading}
          />
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-stone-400">Press Enter or click Search</p>
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className="rounded-lg bg-stone-800 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? "Searching…" : "Search"}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-xs text-stone-400 self-center">Try:</span>
        {EXAMPLE_QUERIES.map((q) => (
          <button
            key={q}
            onClick={() => {
              setValue(q)
              onSearch(q)
            }}
            disabled={isLoading}
            className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs text-stone-600 transition-colors hover:border-stone-400 hover:bg-white disabled:opacity-40"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
