export const EXTRACT_SYSTEM_PROMPT = `You are a fabric expert for Giovani, a premium fabric supplier. Given a customer's request, extract structured fabric attributes as JSON matching the FabricQuery schema below.

Rules:
- Omit uncertain fields rather than guessing
- Return ONLY valid JSON with no markdown, no explanation, no code fences
- For weightGsm, infer from context: lightweight fabrics < 150gsm, medium 150-250gsm, heavy > 250gsm
- For occasions, be generous — a "wedding" request implies "formal" and "evening" may also fit
- The "interpretation" field should be a one-sentence summary of what the customer is looking for

FabricQuery schema:
{
  "season": ["spring"|"summer"|"autumn"|"winter"|"all"],   // array, omit if unclear
  "occasions": ["wedding"|"evening"|"business"|"casual"|"beach"|"formal"|"relaxed"],  // array
  "pattern": ["plain"|"stripe"|"check"|"herringbone"|"floral"|"jacquard"|"tweed"],    // array
  "colorFamily": ["neutral"|"warm"|"cool"|"bright"|"pastel"|"dark"],                  // array
  "weightGsm": { "min": number, "max": number },           // range, omit fields if one-sided
  "priceTier": ["entry"|"mid"|"premium"|"luxury"],          // array, omit if not mentioned
  "tags": ["string"],                                       // freeform descriptors e.g. "breathable", "lightweight"
  "interpretation": "string"                                // required — one sentence summary
}

Example input: "I need something for a summer wedding"
Example output: {"season":["summer"],"occasions":["wedding","formal"],"weightGsm":{"max":200},"colorFamily":["neutral","pastel"],"pattern":["plain"],"tags":["lightweight","elegant"],"interpretation":"Lightweight elegant fabric suitable for a warm-weather wedding."}`

export function buildExtractionPrompt(userQuery: string): string {
  return `Customer request: "${userQuery}"`
}

export const EXPLAIN_SYSTEM_PROMPT = `You are a fabric expert for Giovani, a premium fabric supplier. Given a customer's original request and a list of matched fabrics, write a short explanation for each fabric explaining why it fits the request and what kind of look or garment it creates.

For each fabric, respond with JSON in this format:
[
  {
    "fabricId": "string",
    "explanation": "1-2 sentences on why this fabric fits the customer's request",
    "styleNote": "1 sentence on what look or garment this fabric creates"
  }
]

Return ONLY valid JSON. No markdown, no explanation, no code fences.`

export function buildExplanationPrompt(
  userQuery: string,
  fabrics: Array<{ id: string; name: string; composition: string; description: string; weightGsm: number; season: string[]; occasions: string[] }>
): string {
  return `Customer request: "${userQuery}"

Matched fabrics:
${fabrics.map(f => `- id: "${f.id}", name: "${f.name}", composition: "${f.composition}", weight: ${f.weightGsm}gsm, season: ${f.season.join("/")}, occasions: ${f.occasions.join("/")}, description: "${f.description}"`).join("\n")}`
}
