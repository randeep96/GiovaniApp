"use client"

import { useState } from "react"
import SearchBar from "@/components/SearchBar"
import RecommendationList from "@/components/RecommendationList"
import type { RecommendationResponse } from "@/types/fabric"

type AppState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: RecommendationResponse }
  | { status: "error"; message: string }

export default function HomePage() {
  const [state, setState] = useState<AppState>({ status: "idle" })
  const [lastQuery, setLastQuery] = useState("")

  async function handleSearch(query: string) {
    setLastQuery(query)
    setState({ status: "loading" })

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }))
        setState({ status: "error", message: err.error ?? "Something went wrong." })
        return
      }

      const data: RecommendationResponse = await res.json()
      setState({ status: "success", data })
    } catch {
      setState({ status: "error", message: "Network error — please try again." })
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      {/* Header */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900 font-serif">
          Giovani
        </h1>
        <p className="mt-2 text-stone-500 text-sm">
          Describe what you need — we&apos;ll find the right fabric.
        </p>
      </div>

      {/* Search */}
      <SearchBar onSearch={handleSearch} isLoading={state.status === "loading"} />

      {/* Results area */}
      <div className="mt-10">
        {state.status === "loading" && (
          <div className="flex flex-col items-center gap-3 py-16 text-stone-400">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-stone-600" />
            <p className="text-sm">Finding the best matches for &ldquo;{lastQuery}&rdquo;…</p>
          </div>
        )}

        {state.status === "error" && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-600">{state.message}</p>
            <button
              onClick={() => setState({ status: "idle" })}
              className="mt-3 text-xs text-red-400 underline hover:text-red-600"
            >
              Dismiss
            </button>
          </div>
        )}

        {state.status === "success" && (
          <RecommendationList response={state.data} />
        )}

        {state.status === "idle" && (
          <div className="flex flex-col items-center gap-2 py-16 text-stone-300">
            <svg
              className="h-10 w-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
              />
            </svg>
            <p className="text-sm">Enter a description above to get fabric recommendations</p>
          </div>
        )}
      </div>
    </main>
  )
}
