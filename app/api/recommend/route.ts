import { NextRequest, NextResponse } from "next/server"
import { extractFabricQuery, generateExplanations } from "@/lib/claude"
import { searchCatalog } from "@/lib/catalogSearch"
import type { RecommendationResponse } from "@/types/fabric"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query } = body as { query: string }

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json({ error: "query is required" }, { status: 400 })
    }

    // Step 1: Extract structured attributes from natural language
    const fabricQuery = await extractFabricQuery(query.trim())

    // Step 2: Filter and rank catalog
    const matches = searchCatalog(fabricQuery, 5)

    if (matches.length === 0) {
      return NextResponse.json({
        interpretation: fabricQuery.interpretation ?? query,
        results: [],
      } satisfies RecommendationResponse)
    }

    // Step 3: Generate explanations for top matches
    const topFabrics = matches.map((m) => m.fabric)
    const explanations = await generateExplanations(query.trim(), topFabrics)

    // Step 4: Assemble response
    const results = matches.map(({ fabric, matchScore }) => {
      const exp = explanations.find((e) => e.fabricId === fabric.id)
      return {
        fabric,
        matchScore,
        explanation: exp?.explanation ?? fabric.description,
        styleNote: exp?.styleNote ?? "",
      }
    })

    return NextResponse.json({
      interpretation: fabricQuery.interpretation ?? query,
      results,
    } satisfies RecommendationResponse)
  } catch (error) {
    console.error("Recommendation error:", error)
    return NextResponse.json(
      { error: "Failed to generate recommendations. Please try again." },
      { status: 500 }
    )
  }
}
