/**
 * Import script: converts a CSV file to data/fabrics.json
 *
 * Usage:
 *   npm run import-catalog -- --input path/to/fabrics.csv
 *
 * Expected CSV columns (case-insensitive, order doesn't matter):
 *   id, code, name, composition, weightGsm, season, occasions, pattern,
 *   color, colorFamily, finish, priceTier, inStock, tags, description
 *
 * Array columns (season, occasions, tags) use pipe | as separator:
 *   e.g.  spring|summer    wedding|formal    breathable|lightweight
 */

import { readFileSync, writeFileSync } from "fs"
import { resolve } from "path"
import type { Fabric, Season, Occasion, Pattern, ColorFamily, PriceTier } from "../types/fabric"

const SEASONS: Season[] = ["spring", "summer", "autumn", "winter", "all"]
const OCCASIONS: Occasion[] = ["wedding", "evening", "business", "casual", "beach", "formal", "relaxed"]
const PATTERNS: Pattern[] = ["plain", "stripe", "check", "herringbone", "floral", "jacquard", "tweed"]
const COLOR_FAMILIES: ColorFamily[] = ["neutral", "warm", "cool", "bright", "pastel", "dark"]
const PRICE_TIERS: PriceTier[] = ["entry", "mid", "premium", "luxury"]

function parseArgs(): { input: string } {
  const args = process.argv.slice(2)
  const inputIdx = args.indexOf("--input")
  if (inputIdx === -1 || !args[inputIdx + 1]) {
    console.error("Usage: npm run import-catalog -- --input path/to/fabrics.csv")
    process.exit(1)
  }
  return { input: args[inputIdx + 1] }
}

function parseCsv(content: string): Record<string, string>[] {
  const lines = content.trim().split(/\r?\n/)
  if (lines.length < 2) throw new Error("CSV must have a header row and at least one data row")

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase())
  return lines.slice(1).map((line) => {
    // Naive CSV parse — handles quoted fields
    const values: string[] = []
    let current = ""
    let inQuotes = false
    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === "," && !inQuotes) {
        values.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }
    values.push(current.trim())

    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ""]))
  })
}

function toArray<T extends string>(raw: string, allowed: T[]): T[] {
  return raw
    .split("|")
    .map((s) => s.trim().toLowerCase() as T)
    .filter((s) => (allowed as string[]).includes(s))
}

function validateAndTransform(row: Record<string, string>, lineNum: number): Fabric {
  const errors: string[] = []

  const id = row["id"] || `AUTO-${lineNum}`
  const code = row["code"] || id
  const name = row["name"]
  if (!name) errors.push("missing name")

  const weightGsm = Number(row["weightgsm"] || row["weight_gsm"] || row["weight"])
  if (isNaN(weightGsm) || weightGsm <= 0) errors.push("invalid weightGsm")

  const season = toArray<Season>(row["season"] || "", SEASONS)
  if (season.length === 0) errors.push("invalid or missing season")

  const occasions = toArray<Occasion>(row["occasions"] || "", OCCASIONS)
  if (occasions.length === 0) errors.push("invalid or missing occasions")

  const pattern = (row["pattern"] || "").toLowerCase() as Pattern
  if (!PATTERNS.includes(pattern)) errors.push(`invalid pattern: ${pattern}`)

  const colorFamily = (row["colorfamily"] || row["color_family"] || "").toLowerCase() as ColorFamily
  if (!COLOR_FAMILIES.includes(colorFamily)) errors.push(`invalid colorFamily: ${colorFamily}`)

  const priceTier = (row["pricetier"] || row["price_tier"] || "mid").toLowerCase() as PriceTier
  if (!PRICE_TIERS.includes(priceTier)) errors.push(`invalid priceTier: ${priceTier}`)

  const inStockRaw = (row["instock"] || row["in_stock"] || "true").toLowerCase()
  const inStock = inStockRaw === "true" || inStockRaw === "1" || inStockRaw === "yes"

  const tags = row["tags"]
    ? row["tags"].split("|").map((t) => t.trim().toLowerCase()).filter(Boolean)
    : []

  if (errors.length > 0) {
    console.warn(`  Row ${lineNum} warnings: ${errors.join("; ")}`)
  }

  return {
    id,
    code,
    name: name || `Fabric ${id}`,
    composition: row["composition"] || "",
    weightGsm,
    season: season.length > 0 ? season : ["all"],
    occasions: occasions.length > 0 ? occasions : ["casual"],
    pattern: PATTERNS.includes(pattern) ? pattern : "plain",
    color: row["color"] || "",
    colorFamily: COLOR_FAMILIES.includes(colorFamily) ? colorFamily : "neutral",
    finish: row["finish"] || undefined,
    priceTier: PRICE_TIERS.includes(priceTier) ? priceTier : "mid",
    inStock,
    tags,
    description: row["description"] || "",
  }
}

function main() {
  const { input } = parseArgs()
  const inputPath = resolve(input)
  const outputPath = resolve(__dirname, "../data/fabrics.json")

  console.log(`Reading CSV from: ${inputPath}`)
  const content = readFileSync(inputPath, "utf-8")

  const rows = parseCsv(content)
  console.log(`Found ${rows.length} rows`)

  const fabrics: Fabric[] = rows.map((row, i) => validateAndTransform(row, i + 2))

  writeFileSync(outputPath, JSON.stringify(fabrics, null, 2), "utf-8")
  console.log(`Written ${fabrics.length} fabrics to: ${outputPath}`)
}

main()
