import type { RecommendationResult } from "@/types/fabric"

type FabricCardProps = {
  result: RecommendationResult
  rank: number
}

const PRICE_LABELS: Record<string, string> = {
  entry: "Entry",
  mid: "Mid-range",
  premium: "Premium",
  luxury: "Luxury",
}

const PRICE_COLORS: Record<string, string> = {
  entry: "bg-stone-100 text-stone-600",
  mid: "bg-amber-50 text-amber-700",
  premium: "bg-yellow-50 text-yellow-700",
  luxury: "bg-amber-100 text-amber-800",
}

const COLOR_FAMILY_DOT: Record<string, string> = {
  neutral: "bg-stone-400",
  warm: "bg-amber-400",
  cool: "bg-sky-400",
  bright: "bg-blue-500",
  pastel: "bg-pink-300",
  dark: "bg-stone-700",
}

function ScoreBar({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 rounded-full bg-stone-100">
        <div
          className="h-1.5 rounded-full bg-stone-600 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-stone-400 tabular-nums w-8 text-right">{pct}%</span>
    </div>
  )
}

export default function FabricCard({ result, rank }: FabricCardProps) {
  const { fabric, matchScore, explanation, styleNote } = result

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-stone-500">
            {rank}
          </span>
          <div>
            <h3 className="font-semibold text-stone-900 leading-tight">{fabric.name}</h3>
            <p className="text-xs text-stone-400 mt-0.5">{fabric.code}</p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${PRICE_COLORS[fabric.priceTier]}`}
        >
          {PRICE_LABELS[fabric.priceTier]}
        </span>
      </div>

      {/* Match score */}
      <div className="mb-4">
        <p className="text-xs text-stone-400 mb-1">Match</p>
        <ScoreBar score={matchScore} />
      </div>

      {/* Fabric specs */}
      <div className="mb-4 grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
        <div>
          <span className="text-xs text-stone-400 block">Composition</span>
          <span className="text-stone-700">{fabric.composition}</span>
        </div>
        <div>
          <span className="text-xs text-stone-400 block">Weight</span>
          <span className="text-stone-700">{fabric.weightGsm} gsm</span>
        </div>
        <div>
          <span className="text-xs text-stone-400 block">Season</span>
          <span className="text-stone-700 capitalize">{fabric.season.join(", ")}</span>
        </div>
        <div>
          <span className="text-xs text-stone-400 block">Pattern</span>
          <span className="text-stone-700 capitalize">{fabric.pattern}</span>
        </div>
        <div>
          <span className="text-xs text-stone-400 block">Colour</span>
          <span className="flex items-center gap-1.5 text-stone-700">
            <span
              className={`inline-block h-3 w-3 rounded-full ${COLOR_FAMILY_DOT[fabric.colorFamily]}`}
            />
            <span className="capitalize">{fabric.color}</span>
          </span>
        </div>
        {fabric.finish && (
          <div>
            <span className="text-xs text-stone-400 block">Finish</span>
            <span className="text-stone-700 capitalize">{fabric.finish}</span>
          </div>
        )}
      </div>

      {/* Tags */}
      {fabric.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {fabric.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-stone-50 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-500 capitalize"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* AI explanation */}
      {explanation && (
        <div className="rounded-xl bg-stone-50 p-3 mb-3">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-1">
            Why it fits
          </p>
          <p className="text-sm text-stone-700 leading-relaxed">{explanation}</p>
        </div>
      )}

      {/* Style note */}
      {styleNote && (
        <div className="rounded-xl bg-amber-50 p-3">
          <p className="text-xs font-medium text-amber-600 uppercase tracking-wide mb-1">
            Style note
          </p>
          <p className="text-sm text-amber-900 leading-relaxed">{styleNote}</p>
        </div>
      )}
    </div>
  )
}
