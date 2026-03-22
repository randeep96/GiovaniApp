import type { Fabric, FabricQuery } from "@/types/fabric"
import fabricsData from "@/data/fabrics.json"

const fabrics = fabricsData as Fabric[]

// Scoring weights per attribute
const WEIGHTS = {
  occasion: 3,
  season: 3,
  pattern: 2,
  colorFamily: 1,
  weightGsm: 2,
  tag: 1,
}

function scoreFabric(fabric: Fabric, query: FabricQuery): number {
  let score = 0

  // Occasion match
  if (query.occasions && query.occasions.length > 0) {
    const matchedOccasions = query.occasions.filter((o) => fabric.occasions.includes(o))
    score += matchedOccasions.length * WEIGHTS.occasion
  }

  // Season match
  if (query.season && query.season.length > 0) {
    const fabricSeasons = fabric.season
    // "all" season fabrics match any query season
    if (fabricSeasons.includes("all")) {
      score += WEIGHTS.season
    } else {
      const matchedSeasons = query.season.filter((s) => fabricSeasons.includes(s))
      if (matchedSeasons.length > 0) score += WEIGHTS.season
    }
  }

  // Pattern match
  if (query.pattern && query.pattern.length > 0) {
    if (query.pattern.includes(fabric.pattern)) {
      score += WEIGHTS.pattern
    }
  }

  // Color family match
  if (query.colorFamily && query.colorFamily.length > 0) {
    if (query.colorFamily.includes(fabric.colorFamily)) {
      score += WEIGHTS.colorFamily
    }
  }

  // Weight GSM range match
  if (query.weightGsm) {
    const { min, max } = query.weightGsm
    const inRange =
      (min === undefined || fabric.weightGsm >= min) &&
      (max === undefined || fabric.weightGsm <= max)
    if (inRange) score += WEIGHTS.weightGsm
  }

  // Tag matches
  if (query.tags && query.tags.length > 0) {
    const queryTagsLower = query.tags.map((t) => t.toLowerCase())
    const fabricTagsLower = fabric.tags.map((t) => t.toLowerCase())
    const matchedTags = queryTagsLower.filter((t) => fabricTagsLower.includes(t))
    score += matchedTags.length * WEIGHTS.tag
  }

  // Price tier match (soft — don't penalise, just reward)
  if (query.priceTier && query.priceTier.length > 0) {
    if (query.priceTier.includes(fabric.priceTier)) {
      score += 1
    }
  }

  return score
}

function normaliseScore(score: number, maxPossible: number): number {
  if (maxPossible === 0) return 0
  return Math.round((score / maxPossible) * 100) / 100
}

function maxPossibleScore(query: FabricQuery): number {
  let max = 0
  if (query.occasions?.length) max += query.occasions.length * WEIGHTS.occasion
  if (query.season?.length) max += WEIGHTS.season
  if (query.pattern?.length) max += WEIGHTS.pattern
  if (query.colorFamily?.length) max += WEIGHTS.colorFamily
  if (query.weightGsm) max += WEIGHTS.weightGsm
  if (query.tags?.length) max += query.tags.length * WEIGHTS.tag
  if (query.priceTier?.length) max += 1
  return max || 1
}

export function searchCatalog(
  query: FabricQuery,
  topN = 5
): Array<{ fabric: Fabric; matchScore: number }> {
  const maxScore = maxPossibleScore(query)

  const scored = fabrics
    .filter((f) => f.inStock)
    .map((fabric) => ({
      fabric,
      rawScore: scoreFabric(fabric, query),
    }))
    .filter(({ rawScore }) => rawScore > 0)
    .sort((a, b) => b.rawScore - a.rawScore)
    .slice(0, topN)
    .map(({ fabric, rawScore }) => ({
      fabric,
      matchScore: normaliseScore(rawScore, maxScore),
    }))

  return scored
}
