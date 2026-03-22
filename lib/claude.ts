import Anthropic from "@anthropic-ai/sdk"
import type { FabricQuery, Fabric } from "@/types/fabric"
import {
  EXTRACT_SYSTEM_PROMPT,
  EXPLAIN_SYSTEM_PROMPT,
  buildExtractionPrompt,
  buildExplanationPrompt,
} from "@/prompts/extractAttributes"

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function extractFabricQuery(userQuery: string): Promise<FabricQuery> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: EXTRACT_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: buildExtractionPrompt(userQuery),
      },
    ],
  })

  const text = message.content[0].type === "text" ? message.content[0].text : ""

  try {
    const parsed = JSON.parse(text)
    return parsed as FabricQuery
  } catch {
    throw new Error(`Failed to parse FabricQuery from Claude response: ${text}`)
  }
}

type ExplanationResult = {
  fabricId: string
  explanation: string
  styleNote: string
}

export async function generateExplanations(
  userQuery: string,
  fabrics: Fabric[]
): Promise<ExplanationResult[]> {
  const fabricSummaries = fabrics.map((f) => ({
    id: f.id,
    name: f.name,
    composition: f.composition,
    description: f.description,
    weightGsm: f.weightGsm,
    season: f.season,
    occasions: f.occasions,
  }))

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    system: EXPLAIN_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: buildExplanationPrompt(userQuery, fabricSummaries),
      },
    ],
  })

  const text = message.content[0].type === "text" ? message.content[0].text : ""

  try {
    const parsed = JSON.parse(text)
    return parsed as ExplanationResult[]
  } catch {
    // Fallback: return empty explanations so the app still works
    return fabrics.map((f) => ({
      fabricId: f.id,
      explanation: f.description,
      styleNote: "",
    }))
  }
}
