import type { RecommendationResponse } from "@/types/fabric"
import FabricCard from "./FabricCard"

type RecommendationListProps = {
  response: RecommendationResponse
}

export default function RecommendationList({ response }: RecommendationListProps) {
  const { interpretation, results } = response

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Interpretation banner */}
      <div className="mb-6 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
        <p className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5">
          Interpreted as
        </p>
        <p className="text-sm text-stone-700">{interpretation}</p>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-stone-400 text-sm">No matching fabrics found for this query.</p>
          <p className="text-stone-300 text-xs mt-1">Try rephrasing or broadening the description.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {results.map((result, i) => (
            <FabricCard key={result.fabric.id} result={result} rank={i + 1} />
          ))}
          <p className="text-center text-xs text-stone-300 pb-2">
            {results.length} fabric{results.length !== 1 ? "s" : ""} matched
          </p>
        </div>
      )}
    </div>
  )
}
