export type Season = "spring" | "summer" | "autumn" | "winter" | "all"
export type Occasion = "wedding" | "evening" | "business" | "casual" | "beach" | "formal" | "relaxed"
export type Pattern = "plain" | "stripe" | "check" | "herringbone" | "floral" | "jacquard" | "tweed"
export type ColorFamily = "neutral" | "warm" | "cool" | "bright" | "pastel" | "dark"
export type PriceTier = "entry" | "mid" | "premium" | "luxury"

export type Fabric = {
  id: string
  code: string
  name: string
  composition: string
  weightGsm: number
  season: Season[]
  occasions: Occasion[]
  pattern: Pattern
  color: string
  colorFamily: ColorFamily
  finish?: string
  priceTier: PriceTier
  inStock: boolean
  tags: string[]
  description: string
}

export type WeightRange = {
  min?: number
  max?: number
}

export type FabricQuery = {
  season?: Season[]
  occasions?: Occasion[]
  pattern?: Pattern[]
  colorFamily?: ColorFamily[]
  weightGsm?: WeightRange
  priceTier?: PriceTier[]
  tags?: string[]
  interpretation?: string
}

export type RecommendationResult = {
  fabric: Fabric
  matchScore: number
  explanation: string
  styleNote: string
}

export type RecommendationResponse = {
  interpretation: string
  results: RecommendationResult[]
}
